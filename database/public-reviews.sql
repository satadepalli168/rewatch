-- Public discovery reads catalog metadata and explicitly published reviews only.
begin;
grant select on public.titles to anon;
create policy "Anyone reads active titles" on public.titles for select to anon, authenticated using (deleted_at is null);
create table public.public_reviews (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title_id text not null references public.titles(id) on delete cascade,
 author_name text not null default 'Rewatch member' check(char_length(author_name) between 1 and 60),
 review text not null check(char_length(btrim(review)) between 1 and 5000),
 rewatch_meter smallint not null check(rewatch_meter between 1 and 5),
 rating numeric check(rating between 0.25 and 5 and mod(rating * 4, 1) = 0),
 published_at timestamptz not null default now(),
 unique(user_id,title_id)
);
create index public_reviews_title_date on public.public_reviews(title_id,published_at desc);
alter table public.public_reviews enable row level security;
revoke all on public.public_reviews from anon, authenticated;
grant select(id,title_id,author_name,review,rewatch_meter,rating,published_at) on public.public_reviews to anon;
grant select,insert,update,delete on public.public_reviews to authenticated;
create policy "Anyone reads published reviews" on public.public_reviews for select to anon,authenticated using(exists(select 1 from public.titles t where t.id=title_id and t.deleted_at is null));
create policy "Authors read their publications" on public.public_reviews for select to authenticated using((select auth.uid())=user_id);
create policy "Members publish own reviews" on public.public_reviews for insert to authenticated with check((select auth.uid())=user_id and (select private.is_member()) and exists(select 1 from public.titles t where t.id=title_id and t.deleted_at is null));
create policy "Members update own publications" on public.public_reviews for update to authenticated using((select auth.uid())=user_id and (select private.is_member())) with check((select auth.uid())=user_id and (select private.is_member()) and exists(select 1 from public.titles t where t.id=title_id and t.deleted_at is null));
create policy "Authors unpublish own reviews" on public.public_reviews for delete to authenticated using((select auth.uid())=user_id);
commit;
