-- Direct DELETE stays blocked. Only the checked Admin RPC can remove titles.
create or replace function public.admin_delete_title(target_title_id text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare deleted_id text;
begin
 if auth.uid() is null or not coalesce(private.is_admin(),false) then
  raise exception 'Admin access required' using errcode = '42501';
 end if;
 delete from public.titles where id = target_title_id and deleted_at is not null returning id into deleted_id;
 if deleted_id is null then
  raise exception 'Title not found in Deleted' using errcode = 'P0002';
 end if;
 return deleted_id;
end;
$$;
revoke all on function public.admin_delete_title(text) from public, anon;
grant execute on function public.admin_delete_title(text) to authenticated;
