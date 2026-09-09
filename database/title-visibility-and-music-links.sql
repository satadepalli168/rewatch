-- Rewatch only. Keep existing records and user references intact.
begin;
alter table public.titles add column if not exists visibility text not null default 'public' check (visibility in ('public','private'));
alter table public.music_catalog add column if not exists youtube_url text check (youtube_url is null or youtube_url like 'https://music.youtube.com/%');
-- Restrictive SELECT policy also applies when a permissive member policy matches.
drop policy if exists "Title visibility guard" on public.titles;
create policy "Title visibility guard" on public.titles as restrictive for select to authenticated using (visibility='public' or (select private.is_admin()));
drop policy if exists "Anonymous title visibility" on public.titles;
create policy "Anonymous title visibility" on public.titles as restrictive for select to anon using (visibility='public');
commit;
