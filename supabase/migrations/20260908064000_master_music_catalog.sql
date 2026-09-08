create table public.music_catalog (
 id text primary key default gen_random_uuid()::text,
 kind text not null check(kind in ('album','song')),
 title text not null check(length(btrim(title)) between 1 and 160),
 creator text not null default '' check(length(creator)<=160),
 language text not null default 'Unknown' check(length(language)<=160),
 url text not null default '' check(url='' or url like 'https://%'),
 poster text not null default '' check(poster='' or poster like 'https://%'),
 album_id text references public.music_catalog(id) on delete set null,
 deleted_at timestamptz,
 created_at timestamptz not null default now(),
 canonical_key text generated always as (md5(kind||'|'||lower(btrim(title))||'|'||lower(btrim(creator))||'|'||lower(btrim(language))||'|'||url)) stored unique,
 check(kind='song' or album_id is null),check(album_id is null or album_id<>id)
);
create index music_catalog_album on public.music_catalog(album_id);
alter table public.music_catalog enable row level security;
grant select on public.music_catalog to anon,authenticated;
grant insert,update on public.music_catalog to authenticated;
create policy "Read active music" on public.music_catalog for select to anon,authenticated using(deleted_at is null);
create policy "Admins manage music" on public.music_catalog for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create function public.register_music(payload jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare result public.music_catalog;
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Member access required' using errcode='42501'; end if;
 insert into public.music_catalog(kind,title,creator,language,url)
 values(payload->>'kind',btrim(payload->>'title'),coalesce(payload->>'creator',''),coalesce(nullif(payload->>'language',''),'Unknown'),coalesce(payload->>'url',''))
 on conflict(canonical_key) do nothing;
 select * into result from public.music_catalog where canonical_key=md5((payload->>'kind')||'|'||lower(btrim(payload->>'title'))||'|'||lower(btrim(coalesce(payload->>'creator','')))||'|'||lower(btrim(coalesce(nullif(payload->>'language',''),'Unknown')))||'|'||coalesce(payload->>'url',''));
 if result.deleted_at is not null then raise exception 'This music has been deleted by Admin'; end if;
 return to_jsonb(result);
end;$$;
revoke all on function public.register_music(jsonb) from public,anon;
grant execute on function public.register_music(jsonb) to authenticated;
create function public.admin_delete_music(target_id text) returns text language plpgsql security definer set search_path='' as $$
declare deleted_id text;
begin
 if auth.uid() is null or not coalesce(private.is_admin(),false) then raise exception 'Admin access required' using errcode='42501'; end if;
 delete from public.music_catalog where id=target_id and deleted_at is not null returning id into deleted_id;
 if deleted_id is null then raise exception 'Music not found in Deleted'; end if;
 return deleted_id;
end;$$;
revoke all on function public.admin_delete_music(text) from public,anon;
grant execute on function public.admin_delete_music(text) to authenticated;
