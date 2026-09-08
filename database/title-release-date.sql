-- Add exact source dates without changing existing years or editorial metadata.
alter table public.titles add column if not exists release_date date;
comment on column public.titles.release_date is 'Movie release date or series first air date reported by source; null when unknown.';
