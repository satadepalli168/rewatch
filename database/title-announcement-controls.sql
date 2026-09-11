-- Rewatch only: master-title controls, edited through existing admin-only policies.
begin;
alter table public.titles
 add column if not exists push_to_announcement boolean not null default false,
 add column if not exists weekly_featured boolean default null,
 add column if not exists review_enabled boolean not null default false,
 add column if not exists premiere_date date;
comment on column public.titles.weekly_featured is 'NULL: automatic weekly selection; true: admin pick; false: hide from weekly releases.';
comment on column public.titles.review_enabled is 'Admin may permit reviews before official release; private and deleted titles remain unavailable.';
commit;
