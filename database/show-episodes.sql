begin;
create table public.show_seasons (
 title_id text not null references public.titles(id) on delete cascade,
 season_number integer not null check(season_number>=0), name text not null,
 episode_count integer not null default 0 check(episode_count>=0),
 primary key(title_id,season_number)
);
create table public.show_episodes (
 title_id text not null,season_number integer not null,episode_number integer not null check(episode_number>=0),
 name text not null,runtime integer check(runtime>0),
 primary key(title_id,season_number,episode_number),
 foreign key(title_id,season_number) references public.show_seasons(title_id,season_number) on delete cascade
);
alter table public.show_seasons enable row level security;
alter table public.show_episodes enable row level security;
grant select on public.show_seasons,public.show_episodes to anon,authenticated;
grant insert,update,delete on public.show_seasons,public.show_episodes to authenticated;
create policy "Read active show seasons" on public.show_seasons for select to anon,authenticated using(exists(select 1 from public.titles t where t.id=title_id and t.kind='tv' and t.deleted_at is null));
create policy "Read active show episodes" on public.show_episodes for select to anon,authenticated using(exists(select 1 from public.titles t where t.id=title_id and t.kind='tv' and t.deleted_at is null));
create policy "Admin maintains seasons" on public.show_seasons for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy "Admin maintains episodes" on public.show_episodes for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
commit;
