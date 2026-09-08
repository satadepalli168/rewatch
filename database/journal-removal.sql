-- Soft removal retains notes and restores through the journal UI.
alter table public.library add column if not exists journal_removed boolean not null default false;
