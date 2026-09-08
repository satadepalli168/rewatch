-- Apply once to the NEW Rewatch Supabase project using the SQL editor.
-- No changes belong in the VyKnotEsh database.
begin;
create table public.titles (
 id text primary key, tmdb_id integer, title text not null, year integer, release_date date,
 kind text not null check(kind in ('movie','tv')), language text not null,
 runtime integer check(runtime > 0), genres text[] not null default '{}',
 moods text[] not null default '{}', director text not null default '',
 "cast" text[] not null default '{}', poster text, backdrop text,
 overview text not null default '', tagline text, source_url text not null,
 providers jsonb not null default '{}', videos jsonb not null default '[]',
 imported_at timestamptz not null default now(), unique(kind,tmdb_id)
);
create table public.library (
 user_id uuid not null references auth.users(id) on delete cascade,
 title_id text not null references public.titles(id) on delete cascade,
 status text check(status in ('watchlist','watching','watched','never','unwatched')),
 rewatch boolean not null default false,
 interested boolean not null default false,
 rating numeric check(rating between 0 and 5 and mod(rating * 4, 1) = 0),
 review text check(length(review)<=5000),
 primary key(user_id,title_id)
);
create index library_title on public.library(title_id);
create table public.events (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title_id text references public.titles(id) on delete set null,
 type text not null check(type in ('recommendation','recommendation_helpful','recommendation_skip','music_click','interview_click','watch_started','rewatch_saved','rewatch_removed','journal_update')),
 context jsonb not null default '{}',created_at timestamptz not null default now()
);
create index events_owner_time on public.events(user_id,created_at desc);
create index events_title on public.events(title_id);
alter table public.titles enable row level security;
alter table public.library enable row level security;
alter table public.events enable row level security;
grant select on public.titles to anon,authenticated;
grant select,insert,update,delete on public.library to authenticated;
grant select,insert,delete on public.events to authenticated;
create policy "Public catalog" on public.titles for select to anon,authenticated using(true);
create policy "Read own library" on public.library for select to authenticated using((select auth.uid())=user_id);
create policy "Insert own library" on public.library for insert to authenticated with check((select auth.uid())=user_id);
create policy "Update own library" on public.library for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy "Delete own library" on public.library for delete to authenticated using((select auth.uid())=user_id);
create policy "Read own events" on public.events for select to authenticated using((select auth.uid())=user_id);
create policy "Insert own events" on public.events for insert to authenticated with check((select auth.uid())=user_id);
create policy "Delete own events" on public.events for delete to authenticated using((select auth.uid())=user_id);
-- Administrative roles are assigned only via server-controlled app_metadata.
-- There is deliberately no client-writable role/profile field.
grant insert,update,delete on public.titles to authenticated;
create policy "Admins maintain catalog" on public.titles for all to authenticated
 using((select auth.jwt()->'app_metadata'->>'role')='admin')
 with check((select auth.jwt()->'app_metadata'->>'role')='admin');
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('posters','posters',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy "Public posters" on storage.objects for select to anon,authenticated using(bucket_id='posters');
create policy "Admins insert posters" on storage.objects for insert to authenticated with check(bucket_id='posters' and (select auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Admins update posters" on storage.objects for update to authenticated using(bucket_id='posters' and (select auth.jwt()->'app_metadata'->>'role')='admin') with check(bucket_id='posters' and (select auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Admins delete posters" on storage.objects for delete to authenticated using(bucket_id='posters' and (select auth.jwt()->'app_metadata'->>'role')='admin');
commit;
