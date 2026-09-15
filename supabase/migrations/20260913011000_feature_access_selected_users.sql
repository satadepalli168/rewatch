create or replace function public.set_feature_access(feature_key text,allowed_roles text[],allowed_users uuid[]) returns void language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required' using errcode='42501';end if;
 if feature_key is null or feature_key not in ('storyboard','cuts') or allowed_roles is null or allowed_users is null or array_position(allowed_roles,null) is not null or array_position(allowed_users,null) is not null or not allowed_roles <@ array['admin','tester','subscriber']::text[] or cardinality(allowed_users)>500 then raise exception 'Invalid feature access';end if;
 if exists(select 1 from unnest(allowed_users) as selected(user_id) where not exists(select 1 from private.subscribers s where s.user_id=selected.user_id) and not exists(select 1 from auth.users u join private.app_settings a on a.admin_email=lower(u.email) where u.id=selected.user_id)) then raise exception 'Select existing members only';end if;
 update private.feature_access f set roles=allowed_roles,users=allowed_users where f.feature_key=$1;
end;$$;
