-- Apply to Rewatch only, after schema.sql and rewatch-moments.sql.
-- Starts CLOSED: set the owner's confirmed Gmail in private.app_settings after deployment.
begin;
create schema if not exists private;
revoke all on schema private from public;
create table private.app_settings (
 id boolean primary key default true check(id),
 admin_email text check(admin_email=lower(admin_email) and admin_email like '%@gmail.com'),
 subscriber_enrollment boolean not null default false
);
insert into private.app_settings(id) values(true);
create table private.subscribers(user_id uuid primary key references auth.users(id) on delete cascade, admitted_at timestamptz not null default now());
create table private.enrollment_audit(id bigint generated always as identity primary key,changed_by uuid references auth.users(id),enabled boolean not null,created_at timestamptz not null default now());
alter table private.app_settings enable row level security;
alter table private.subscribers enable row level security;
alter table private.enrollment_audit enable row level security;

-- These narrowly scoped functions access canonical auth records. Client-editable
-- user_metadata and claimed roles are never used to authorize users.
create function private.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select (select auth.uid()) is not null and exists(
 select 1 from auth.users u join private.app_settings s on s.admin_email=lower(u.email)
 where u.id=(select auth.uid()) and u.email_confirmed_at is not null
 and exists(select 1 from auth.identities i where i.user_id=u.id and i.provider='google'));
$$;
create function private.is_member() returns boolean language sql stable security definer set search_path='' as $$
 select (select auth.uid()) is not null and (private.is_admin() or exists(
 select 1 from private.subscribers s join auth.users u on u.id=s.user_id
 where u.id=(select auth.uid()) and u.email_confirmed_at is not null
 and exists(select 1 from auth.identities i where i.user_id=u.id and i.provider='google')));
$$;
create function private.app_access() returns jsonb language plpgsql security definer set search_path='' as $$
declare is_owner boolean; enrollment boolean;
begin
 if auth.uid() is null then raise exception 'Sign in with Google first'; end if;
 is_owner:=private.is_admin();
 select subscriber_enrollment into enrollment from private.app_settings where id=true;
 if not is_owner and coalesce(enrollment,false) and exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null and exists(select 1 from auth.identities i where i.user_id=u.id and i.provider='google')) then
 insert into private.subscribers(user_id) values(auth.uid()) on conflict do nothing;
 end if;
 return jsonb_build_object('allowed',private.is_member(),'role',case when is_owner then 'admin' when private.is_member() then 'subscriber' else 'none' end,'subscriber_enrollment',case when is_owner then coalesce(enrollment,false) else null end);
end;$$;
create function private.set_enrollment(enabled boolean) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not private.is_admin() then raise exception 'Admin access required'; end if;
 if enabled is null then raise exception 'A boolean is required';end if;
 update private.app_settings set subscriber_enrollment=enabled where id=true;
 insert into private.enrollment_audit(changed_by,enabled) values(auth.uid(),enabled);
 return enabled;
end;$$;
revoke all on function private.is_admin(),private.is_member(),private.app_access(),private.set_enrollment(boolean) from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin(),private.is_member(),private.app_access(),private.set_enrollment(boolean) to authenticated;
create function public.get_app_access() returns jsonb language sql security invoker set search_path='' as $$select private.app_access();$$;
create function public.set_subscriber_enrollment(enabled boolean) returns boolean language sql security invoker set search_path='' as $$select private.set_enrollment(enabled);$$;
revoke all on function public.get_app_access(),public.set_subscriber_enrollment(boolean) from public;
grant execute on function public.get_app_access(),public.set_subscriber_enrollment(boolean) to authenticated;

-- Configure this function as the Supabase Before User Created hook.
create function private.before_user_created(event jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare owner_email text; enrollment boolean;
begin
 select admin_email,subscriber_enrollment into owner_email,enrollment from private.app_settings where id=true;
 if event->'user'->'app_metadata'->>'provider'='google'
 and owner_email is not null and (lower(event->'user'->>'email')=owner_email or enrollment) then return '{}'::jsonb;end if;
 return jsonb_build_object('error',jsonb_build_object('http_code',403,'message','Rewatch registration is currently closed to this account.'));
end;$$;
revoke all on function private.before_user_created(jsonb) from public,anon,authenticated;
grant usage on schema private to supabase_auth_admin;
grant select on private.app_settings to supabase_auth_admin;
grant execute on function private.before_user_created(jsonb) to supabase_auth_admin;
create policy "Auth hook reads enrollment" on private.app_settings for select to supabase_auth_admin using(true);

revoke select on public.titles from anon;
drop policy "Public catalog" on public.titles;
create policy "Members read catalog" on public.titles for select to authenticated using((select private.is_member()));
drop policy "Admins maintain catalog" on public.titles;
create policy "Owner maintains catalog" on public.titles for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy "Membership required" on public.library as restrictive for all to authenticated using((select private.is_member())) with check((select private.is_member()));
create policy "Membership required" on public.events as restrictive for all to authenticated using((select private.is_member())) with check((select private.is_member()));
drop policy "Admins insert posters" on storage.objects;
drop policy "Admins update posters" on storage.objects;
drop policy "Admins delete posters" on storage.objects;
create policy "Owner inserts posters" on storage.objects for insert to authenticated with check(bucket_id='posters' and (select private.is_admin()));
create policy "Owner updates posters" on storage.objects for update to authenticated using(bucket_id='posters' and (select private.is_admin())) with check(bucket_id='posters' and (select private.is_admin()));
create policy "Owner deletes posters" on storage.objects for delete to authenticated using(bucket_id='posters' and (select private.is_admin()));
commit;
