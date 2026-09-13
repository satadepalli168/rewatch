-- Global content eligibility. No title IDs, editions or user records are rewritten.
create table private.language_access (
 id boolean primary key default true check(id),
 allow_all boolean not null default true,
 languages text[] not null default '{}',
 revision bigint not null default 0,
 updated_at timestamptz not null default now()
);
insert into private.language_access(id) values(true);
revoke all on private.language_access from public,anon,authenticated;
alter table public.titles add column audio_language_source text;
comment on column public.titles.audio_language_source is 'HTTPS evidence for verified additional audio releases; array order is editorial release order, not popularity.';
-- Existing RRR Hindi provenance verified against the existing Netflix audio listing.
update public.titles set audio_language_source='https://www.netflix.com/title/81476453'
where tmdb_id=579974 and kind='movie' and audio_languages=array['Telugu','Hindi'];
create function private.available_audio(audio text[], original text, edition_language text, edition text)
returns text[] language sql immutable set search_path='' as $$
 select coalesce(array_agg(v order by position),'{}'::text[]) from (
 select lower(btrim(value)) v,min(ordinality) position
 from unnest(case when cardinality(audio)>0 then audio else array[coalesce(nullif(original,''),case when edition is distinct from 'dubbed' then edition_language end)] end) with ordinality as a(value,ordinality)
 where nullif(btrim(value),'') is not null and lower(btrim(value))<>'unknown' group by lower(btrim(value))
 ) x;
$$;
create function public.get_language_access() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('all',allow_all,'languages',languages,'revision',revision) from private.language_access where id;
$$;
create function public.set_language_access(allow_all boolean,allowed_languages text[]) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(private.is_admin(),false) then raise exception 'Admin access required' using errcode='42501';end if;
 if allow_all is null or allowed_languages is null or cardinality(allowed_languages)>200 or exists(select 1 from unnest(allowed_languages) l where l is null or length(btrim(l)) not between 1 and 100 or lower(btrim(l))='unknown') then raise exception 'Choose valid audio languages';end if;
 update private.language_access set allow_all=set_language_access.allow_all,languages=(select coalesce(array_agg(l order by l),'{}') from (select distinct lower(btrim(v)) l from unnest(allowed_languages) v) x),revision=revision+1,updated_at=now() where id;
end;$$;
create function private.language_allowed(audio text[],original text,edition_language text,edition text,personal text[] default '{}') returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select (p.allow_all and coalesce(cardinality(personal),0)=0) or exists(
 select 1 from unnest(private.available_audio(audio,original,edition_language,edition)) l
 where (p.allow_all or l=any(p.languages)) and (coalesce(cardinality(personal),0)=0 or l in(select lower(btrim(v)) from unnest(personal) v))
 ) from private.language_access p where id),false);
$$;
create function private.title_language_allowed(target text) returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type) from public.titles t where t.id=target),false);
$$;
revoke all on function public.get_language_access(),public.set_language_access(boolean,text[]) from public;
grant execute on function public.get_language_access() to anon,authenticated;
grant execute on function public.set_language_access(boolean,text[]) to authenticated;
grant execute on function private.available_audio(text[],text,text,text),private.language_allowed(text[],text,text,text,text[]),private.title_language_allowed(text) to anon,authenticated;
create policy "Global language access" on public.titles as restrictive for select to anon,authenticated
 using ((select private.is_admin()) or private.language_allowed(audio_languages,original_language,language,edition_type));
create policy "Global review language access" on public.public_reviews as restrictive for select to anon,authenticated
 using ((select private.is_admin()) or private.title_language_allowed(title_id));
-- Retain owner read access to private history, but freeze gated title mutations.
create function private.guard_language_writing() returns trigger language plpgsql security definer set search_path='' as $$
declare target text;
begin
 target:=case when tg_op='DELETE' then old.title_id else new.title_id end;
 if auth.uid() is not null and not coalesce(private.is_admin(),false) and (not private.title_language_allowed(target) or (tg_op='UPDATE' and not private.title_language_allowed(old.title_id))) then
 raise exception 'Title unavailable under current language access. Saved data is retained.' using errcode='42501';end if;
 if tg_op='DELETE' then return old;end if;return new;
end;$$;
create trigger language_library_guard before insert or update or delete on public.library for each row execute function private.guard_language_writing();
create trigger language_review_guard before insert or update on public.public_reviews for each row execute function private.guard_language_writing();
create trigger language_swipe_guard before insert or update on public.swipe_queue for each row execute function private.guard_language_writing();
create function private.guard_audio_metadata() returns trigger language plpgsql set search_path='' as $$
begin
 -- Original-only import refreshes must not erase verified/manual additional audio.
 if tg_op='UPDATE' and cardinality(old.audio_languages)>1 and new.audio_languages=array[coalesce(new.original_language,new.language)] and not coalesce(private.is_admin(),false) then
 new.audio_languages:=old.audio_languages;new.audio_language_source:=old.audio_language_source;
 end if;
 if tg_op='UPDATE' and new.audio_languages is not distinct from old.audio_languages and new.audio_language_source is not distinct from old.audio_language_source then return new;end if;
 if exists(select 1 from unnest(new.audio_languages) l where nullif(btrim(l),'') is null) then raise exception 'Audio languages cannot contain empty values';end if;
 if exists(select 1 from unnest(new.audio_languages) l where lower(btrim(l))<>lower(btrim(coalesce(new.original_language,case when new.edition_type='original' then new.language end,'')))) and coalesce(new.audio_language_source,new.edition_source,'') !~ '^https://[^ /]+/' then
 raise exception 'Additional audio languages require an HTTPS verification source';end if;
 return new;
end;$$;
create trigger audio_metadata_guard before insert or update on public.titles for each row execute function private.guard_audio_metadata();
create or replace function public.catalog_languages() returns setof text language sql stable security invoker set search_path='' as $$
 select distinct l from public.titles t cross join lateral unnest(private.available_audio(t.audio_languages,t.original_language,t.language,t.edition_type)) l where t.deleted_at is null union select language from public.music_catalog where deleted_at is null and nullif(btrim(language),'') is not null order by 1;
$$;
