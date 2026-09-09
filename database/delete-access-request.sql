-- Apply only to Rewatch (ohgudqjjbloagcztxviz).
begin;
create or replace function private.delete_access_request(target_user uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(private.is_admin(),false) then
  raise exception 'Admin access required';
 end if;
 delete from private.access_requests where user_id=target_user;
 if not found then raise exception 'Request not found'; end if;
end;
$$;
revoke all on function private.delete_access_request(uuid) from public,anon;
grant execute on function private.delete_access_request(uuid) to authenticated;
create or replace function public.delete_access_request(target_user uuid)
returns void language sql security invoker set search_path='' as $$
 select private.delete_access_request(target_user);
$$;
revoke all on function public.delete_access_request(uuid) from public,anon;
grant execute on function public.delete_access_request(uuid) to authenticated;
commit;
