begin;
create table private.access_requests(
 user_id uuid primary key references auth.users(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','approved','declined')),
 requested_at timestamptz not null default now(),
 reviewed_at timestamptz,
 reviewed_by uuid references auth.users(id)
);
alter table private.access_requests enable row level security;
revoke all on private.access_requests from public,anon,authenticated;
create index access_requests_status_date on private.access_requests(status,requested_at desc);
create or replace function private.request_access() returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null and exists(select 1 from auth.identities i where i.user_id=u.id and i.provider='google')) then raise exception 'Sign in with a verified Google account first';end if;
 if private.is_member() then return jsonb_build_object('status','approved');end if;
 insert into private.access_requests(user_id) values(auth.uid()) on conflict do nothing;
 select jsonb_build_object('status',status,'requested_at',requested_at) into result from private.access_requests where user_id=auth.uid();return result;
end;$$;
create or replace function private.list_access_requests() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required';end if;
 return coalesce((select jsonb_agg(to_jsonb(r) order by r.requested_at desc) from (select a.user_id,a.status,a.requested_at,a.reviewed_at,lower(u.email) as email,coalesce(u.raw_user_meta_data->>'full_name','Rewatch member') as name from private.access_requests a join auth.users u on u.id=a.user_id) r),'[]');
end;$$;
create or replace function private.review_access_request(target_user uuid,approve boolean) returns void language plpgsql security definer set search_path='' as $$
declare current_status text;
begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required';end if;
 if approve is null then raise exception 'Choose approve or decline';end if;
 select status into current_status from private.access_requests where user_id=target_user for update;
 if current_status is null then raise exception 'Request not found';end if;
 if current_status<>'pending' then raise exception 'This request has already been reviewed';end if;
 if approve then
  if not exists(select 1 from auth.users u where u.id=target_user and u.email_confirmed_at is not null and exists(select 1 from auth.identities i where i.user_id=u.id and i.provider='google')) then raise exception 'Verified Google account required';end if;
  insert into private.subscribers(user_id) values(target_user) on conflict do nothing;
 end if;
 update private.access_requests set status=case when approve then 'approved' else 'declined' end,reviewed_at=now(),reviewed_by=auth.uid() where user_id=target_user;
end;$$;
-- Google can establish an identity; membership still requires admin approval.
create or replace function private.before_user_created(event jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
begin
 if event->'user'->'app_metadata'->>'provider'='google' then return '{}'::jsonb;end if;
 return jsonb_build_object('error',jsonb_build_object('http_code',403,'message','Please sign in with Google to request access.'));
end;$$;
revoke all on function private.request_access(),private.list_access_requests(),private.review_access_request(uuid,boolean) from public,anon;
grant execute on function private.request_access(),private.list_access_requests(),private.review_access_request(uuid,boolean) to authenticated;
create function public.request_access() returns jsonb language sql security invoker set search_path='' as $$select private.request_access();$$;
create function public.list_access_requests() returns jsonb language sql security invoker set search_path='' as $$select private.list_access_requests();$$;
create function public.review_access_request(target_user uuid,approve boolean) returns void language sql security invoker set search_path='' as $$select private.review_access_request(target_user,approve);$$;
revoke all on function public.request_access(),public.list_access_requests(),public.review_access_request(uuid,boolean) from public,anon;
grant execute on function public.request_access(),public.list_access_requests(),public.review_access_request(uuid,boolean) to authenticated;
create or replace function private.app_access() returns jsonb language plpgsql security definer set search_path='' as $$
declare is_owner boolean; enrollment boolean;
begin
 if auth.uid() is null then raise exception 'Sign in with Google first';end if;
 is_owner:=private.is_admin();select subscriber_enrollment into enrollment from private.app_settings where id=true;
 if not is_owner and exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null and exists(select 1 from auth.identities i where i.user_id=u.id and i.provider='google') and (coalesce(enrollment,false) or exists(select 1 from private.test_subscribers t where t.email=lower(u.email)))) then
 insert into private.subscribers(user_id) values(auth.uid()) on conflict do nothing;end if;
 return jsonb_build_object('allowed',private.is_member(),'role',case when is_owner then 'admin' when private.is_member() then 'subscriber' else 'none' end,'subscriber_enrollment',case when is_owner then coalesce(enrollment,false) else null end,'request_status',(select status from private.access_requests where user_id=auth.uid()));
end;$$;
-- Preserve enrollment settings, current subscribers, and membership policies.
commit;
