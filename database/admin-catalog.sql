begin;
alter table public.titles add column if not exists deleted_at timestamptz;
drop policy "Members read catalog" on public.titles;
create policy "Members read catalog" on public.titles for select to authenticated using ((select private.is_member()) and deleted_at is null);
create policy "Owner reads journals" on public.library for select to authenticated using ((select private.is_admin()));
create policy "Owner reads activity" on public.events for select to authenticated using ((select private.is_admin()));
-- Direct deletes stay blocked; the checked RPC is defined in the incremental migration.
revoke delete on public.titles from authenticated;
commit;
