-- Per-user preferences share the existing library owner and membership policies.
alter table public.library
 add column if not exists saved boolean not null default false,
 add column if not exists feed_hidden boolean not null default false,
 add column if not exists recommend_after timestamptz;
