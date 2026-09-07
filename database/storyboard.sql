-- Per-title notes inherit library ownership and membership RLS.
alter table public.library add column if not exists storyboard jsonb
 check(storyboard is null or (jsonb_typeof(storyboard)='object' and octet_length(storyboard::text)<=500000));
