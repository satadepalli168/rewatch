begin;
create table private.test_subscribers (
 email text primary key check(email=lower(btrim(email)) and char_length(email)<=254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
 added_at timestamptz not null default now(),
 added_by uuid not null references auth.users(id)
);
alter table private.test_subscribers enable row level security;
revoke all on private.test_subscribers from public,anon,authenticated;
grant select on private.test_subscribers to supabase_auth_admin;
create policy "Auth hook reads testing invitations" on private.test_subscribers for select to supabase_auth_admin using(true);
create function private.list_test_subscribers() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not private.is_admin() then raise exception 'Admin access required'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('email',t.email,'added_at',t.added_at,'joined',exists(select 1 from auth.users u join private.subscribers s on s.user_id=u.id where lower(u.email)=t.email)) order by t.added_at desc) from private.test_subscribers t),'[]'::jsonb);
end;$$;
create function private.set_test_subscriber(target_email text,allowed boolean) returns void language plpgsql security definer set search_path='' as $$
declare normalized text:=lower(btrim(target_email));
begin
 if auth.uid() is null or not private.is_admin() then raise exception 'Admin access required'; end if;
 if allowed is null or normalized is null or char_length(normalized)>254 or normalized !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then raise exception 'Enter a valid Google email address'; end if;
 if exists(select 1 from private.app_settings where admin_email=normalized) then raise exception 'The owner already has permanent admin access'; end if;
 if allowed then insert into private.test_subscribers(email,added_by) values(normalized,auth.uid()) on conflict(email) do nothing;
 else
  delete from private.test_subscribers where email=normalized;

 end if;
end;$$;
revoke all on function private.list_test_subscribers(),private.set_test_subscriber(text,boolean) from public,anon;
grant execute on function private.list_test_subscribers(),private.set_test_subscriber(text,boolean) to authenticated;
create function public.list_test_subscribers() returns jsonb language sql security invoker set search_path='' as $$select private.list_test_subscribers();$$;
create function public.set_test_subscriber(target_email text,allowed boolean) returns void language sql security invoker set search_path='' as $$select private.set_test_subscriber(target_email,allowed);$$;
revoke all on function public.list_test_subscribers(),public.set_test_subscriber(text,boolean) from public,anon;
grant execute on function public.list_test_subscribers(),public.set_test_subscriber(text,boolean) to authenticated;
create or replace function private.app_access() returns jsonb language plpgsql security definer set search_path='' as $$
declare is_owner boolean; enrollment boolean;
begin
 if auth.uid() is null then raise exception 'Sign in with Google first'; end if;
 is_owner:=private.is_admin();
 select subscriber_enrollment into enrollment from private.app_settings where id=true;
 if not is_owner and exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null and exists(select 1 from auth.identities i where i.user_id=u.id and i.provider='google') and (coalesce(enrollment,false) or exists(select 1 from private.test_subscribers t where t.email=lower(u.email)))) then
  insert into private.subscribers(user_id) values(auth.uid()) on conflict do nothing;
 end if;
 return jsonb_build_object('allowed',private.is_member(),'role',case when is_owner then 'admin' when private.is_member() then 'subscriber' else 'none' end,'subscriber_enrollment',case when is_owner then coalesce(enrollment,false) else null end);
end;$$;
create or replace function private.before_user_created(event jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare owner_email text; enrollment boolean;
begin
 select admin_email,subscriber_enrollment into owner_email,enrollment from private.app_settings where id=true;
 if event->'user'->'app_metadata'->>'provider'='google' and owner_email is not null and (lower(event->'user'->>'email')=owner_email or enrollment or exists(select 1 from private.test_subscribers where email=lower(event->'user'->>'email'))) then return '{}'::jsonb;end if;
 return jsonb_build_object('error',jsonb_build_object('http_code',403,'message','Rewatch registration is currently closed to this account. Ask the owner to add your Google email for testing.'));
end;$$;
commit;
