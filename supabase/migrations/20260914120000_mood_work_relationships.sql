-- One work can have several title editions. Keep the existing shared vote key.
begin;
create table public.catalog_works(work_key text primary key);
alter table public.catalog_works enable row level security;
revoke all on public.catalog_works from public,anon,authenticated;
grant select on public.catalog_works to authenticated;
create policy member_work_read on public.catalog_works for select to authenticated using((select private.is_member()));
insert into public.catalog_works select distinct case when tmdb_id is not null then kind||':'||tmdb_id else id end from public.titles;
-- Retain historical aggregate identities even if their old title was deleted.
insert into public.catalog_works select work_key from public.title_mood_evidence union select work_key from private.title_mood_votes on conflict do nothing;
alter table public.titles add column mood_work_key text references public.catalog_works(work_key);
update public.titles set mood_work_key=case when tmdb_id is not null then kind||':'||tmdb_id else id end;
alter table public.titles alter column mood_work_key set not null;
create index titles_mood_work on public.titles(mood_work_key);
alter table public.title_mood_evidence add constraint mood_evidence_work_fk foreign key(work_key) references public.catalog_works(work_key);
alter table private.title_mood_votes add constraint mood_votes_work_fk foreign key(work_key) references public.catalog_works(work_key);
create function private.link_title_mood_work() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.mood_work_key:=case when new.tmdb_id is not null then new.kind||':'||new.tmdb_id else new.id end;
 insert into public.catalog_works values(new.mood_work_key) on conflict do nothing;
 return new;
end;$$;
revoke all on function private.link_title_mood_work() from public,anon,authenticated;
create trigger link_title_mood_work before insert or update of id,kind,tmdb_id,mood_work_key on public.titles for each row execute function private.link_title_mood_work();
comment on table public.catalog_works is 'Shared identity for original and dubbed editions. Titles and mood evidence join through work_key; historical work identities are retained.';
commit;
