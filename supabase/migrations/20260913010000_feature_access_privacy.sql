-- Additive feature controls. No content or sharing preference is changed.
create table private.feature_access (
 feature_key text primary key check (feature_key in ('storyboard','cuts')),
 roles text[] not null default '{}' check (roles <@ array['admin','tester','subscriber']::text[]),
 users uuid[] not null default '{}'
);
alter table private.feature_access enable row level security;
revoke all on private.feature_access from public, anon, authenticated;
insert into private.feature_access(feature_key) values ('storyboard'),('cuts');

create function private.feature_roles() returns text[] language sql stable security definer set search_path='' as $$
 select case when not coalesce(private.is_member(),false) then '{}'::text[]
 when private.is_admin() then array['admin']
 when exists(select 1 from private.test_subscribers t join auth.users u on lower(u.email)=t.email where u.id=auth.uid()) then array['subscriber','tester']
 else array['subscriber'] end;
$$;
create function private.feature_allowed(feature_key text) returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(private.is_member(),false) and exists(select 1 from private.feature_access f where f.feature_key=$1 and (f.roles && private.feature_roles() or auth.uid()=any(f.users)));
$$;
create function public.require_feature_access(feature_key text) returns boolean language plpgsql stable security definer set search_path='' as $$
begin
 if not coalesce(private.feature_allowed(feature_key),false) then raise exception 'Feature access is disabled' using errcode='42501';end if;
 return true;
end;$$;
create function public.admin_feature_access() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required' using errcode='42501';end if;
 return (select jsonb_object_agg(feature_key,jsonb_build_object('roles',roles,'users',users)) from private.feature_access);
end;$$;
create function public.set_feature_access(feature_key text,allowed_roles text[],allowed_users uuid[]) returns void language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required' using errcode='42501';end if;
 if feature_key is null or feature_key not in ('storyboard','cuts') or allowed_roles is null or allowed_users is null or array_position(allowed_roles,null) is not null or array_position(allowed_users,null) is not null or not allowed_roles <@ array['admin','tester','subscriber']::text[] or cardinality(allowed_users)>500 then raise exception 'Invalid feature access';end if;
 if exists(select 1 from unnest(allowed_users) id where not exists(select 1 from private.subscribers s where s.user_id=id) and not exists(select 1 from auth.users u join private.app_settings a on a.admin_email=lower(u.email) where u.id=id)) then raise exception 'Select existing members only';end if;
 update private.feature_access f set roles=allowed_roles,users=allowed_users where f.feature_key=$1;
end;$$;
create or replace function public.get_app_access() returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 result:=private.app_access();
 return result||jsonb_build_object('role',case when private.is_admin() then 'admin' when 'tester'=any(private.feature_roles()) then 'tester' when private.is_member() then 'subscriber' else 'none' end,
 'features',(select jsonb_object_agg(feature_key,private.feature_allowed(feature_key)) from private.feature_access),
 'feature_rules',case when private.is_admin() then (select jsonb_object_agg(feature_key,jsonb_build_object('roles',roles)) from private.feature_access) else null end);
end;$$;

-- Songs/albums share this column with writing and remain ordinary member features.
create function private.writing_moments(value jsonb) returns jsonb language sql immutable set search_path='' as $$
 select coalesce(jsonb_agg(item order by ordinal),'[]'::jsonb) from jsonb_array_elements(coalesce(value,'[]'::jsonb)) with ordinality as items(item,ordinal) where coalesce(item->>'type','') not in ('Song','Album');
$$;
create function private.guard_feature_writing() returns trigger language plpgsql security definer set search_path='' as $$
declare previous public.library; next_story jsonb; next_cuts jsonb;
begin
 if tg_op='INSERT' then
  -- Upsert runs INSERT triggers before conflict resolution. Compare existing owner data.
  select * into previous from public.library where user_id=new.user_id and title_id=new.title_id;
 else previous:=old;
 end if;
 if tg_op='DELETE' then next_story:=null;next_cuts:='[]';else next_story:=new.storyboard;next_cuts:=new.director_cuts;end if;
 if next_story is distinct from previous.storyboard and not private.feature_allowed('storyboard') then raise exception 'Storyboard access is disabled' using errcode='42501';end if;
 if private.writing_moments(next_cuts) is distinct from private.writing_moments(previous.director_cuts) and not private.feature_allowed('cuts') then raise exception 'Director Cut access is disabled' using errcode='42501';end if;
 if tg_op='DELETE' then return old;end if;return new;
end;$$;
create trigger guard_feature_writing before insert or update or delete on public.library for each row execute function private.guard_feature_writing();

-- Preview may show the member identity and follow status, never their social graph.
create or replace function private.private_profile_preview(target_username text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.member_profiles;
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then return null;end if;
 select * into p from public.member_profiles where username=lower(target_username);
 if not found then return null;end if;
 return jsonb_build_object('username',p.username,'display_name',p.display_name,'avatar_url',p.avatar_url,'is_verified_creator',p.is_verified_creator,
 'following',exists(select 1 from public.profile_follows where follower_user_id=auth.uid() and following_user_id=p.user_id),
 'stats',jsonb_build_object('watched',null,'reviews',null,'following',null,'followers',null));
end;$$;
revoke all on function private.feature_roles(),private.feature_allowed(text),private.writing_moments(jsonb),private.guard_feature_writing() from public,anon,authenticated;
revoke all on function public.require_feature_access(text),public.admin_feature_access(),public.set_feature_access(text,text[],uuid[]),public.get_app_access() from public,anon;
grant execute on function public.require_feature_access(text),public.admin_feature_access(),public.set_feature_access(text,text[],uuid[]),public.get_app_access() to authenticated;
