-- Rewatch only. Preserve individual denials when automatic enrollment is enabled.
begin;
create table if not exists private.access_denials (
 user_id uuid primary key references auth.users(id) on delete cascade,
 denied_at timestamptz not null default now(),
 denied_by uuid references auth.users(id)
);
alter table private.access_denials enable row level security;
revoke all on private.access_denials from public,anon,authenticated;
create or replace function private.is_member() returns boolean language sql stable security definer set search_path='' as $$
 select (select auth.uid()) is not null and (private.is_admin() or (
 not exists(select 1 from private.access_denials d where d.user_id=(select auth.uid())) and exists(
 select 1 from private.subscribers s join auth.users u on u.id=s.user_id
 where u.id=(select auth.uid()) and u.email_confirmed_at is not null
 and exists(select 1 from auth.identities i where i.user_id=u.id and i.provider='google'))));
$$;
create or replace function private.list_access_requests() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required';end if;
 return coalesce((select jsonb_agg(to_jsonb(r) order by r.requested_at desc) from (
 select u.id user_id,case when d.user_id is not null then 'declined' when s.user_id is not null then 'approved' else coalesce(a.status,'pending') end status,
 coalesce(s.admitted_at,a.requested_at,u.created_at) requested_at,a.reviewed_at,lower(u.email) email,
 coalesce(u.raw_user_meta_data->>'full_name','Rewatch member') name,
 s.user_id is not null and d.user_id is null joined,
 lower(u.email)=(select admin_email from private.app_settings where id=true) is_admin
 from auth.users u left join private.access_requests a on a.user_id=u.id
 left join private.subscribers s on s.user_id=u.id left join private.access_denials d on d.user_id=u.id
 where a.user_id is not null or s.user_id is not null or d.user_id is not null
 ) r),'[]'::jsonb);
end;$$;
create or replace function private.review_access_request(target_user uuid,approve boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required';end if;
 if approve is null then raise exception 'Choose approve or deny';end if;
 if not exists(select 1 from auth.users u where u.id=target_user and u.email_confirmed_at is not null and exists(select 1 from auth.identities i where i.user_id=u.id and i.provider='google')) then raise exception 'Verified Google account required';end if;
 if exists(select 1 from auth.users u join private.app_settings s on lower(u.email)=s.admin_email where u.id=target_user) then raise exception 'The owner account cannot be changed';end if;
 perform 1 from auth.users where id=target_user for update;
 if approve then
  delete from private.access_denials where user_id=target_user;
  insert into private.subscribers(user_id) values(target_user) on conflict do nothing;
 else
  insert into private.access_denials(user_id,denied_by) values(target_user,auth.uid()) on conflict(user_id) do update set denied_at=now(),denied_by=excluded.denied_by;
 end if;
 insert into private.access_requests(user_id,status,reviewed_at,reviewed_by) values(target_user,case when approve then 'approved' else 'declined' end,now(),auth.uid())
 on conflict(user_id) do update set status=excluded.status,reviewed_at=excluded.reviewed_at,reviewed_by=excluded.reviewed_by;
end;$$;
-- Deleting a request is not account deletion and must not lift a denial.
create or replace function private.delete_access_request(target_user uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required';end if;
 delete from private.access_requests where user_id=target_user;
end;$$;
commit;
