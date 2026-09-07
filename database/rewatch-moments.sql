-- Apply after schema.sql. Reuses the library's per-user RLS policies.
begin;
alter table public.library add column if not exists rewatch_meter smallint check(rewatch_meter between 1 and 5);
alter table public.library add column if not exists director_cuts jsonb not null default '[]'::jsonb
 check(jsonb_typeof(director_cuts)='array' and jsonb_array_length(director_cuts)<=100 and octet_length(director_cuts::text)<=500000);
commit;
