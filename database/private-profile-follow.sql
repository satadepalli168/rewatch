create or replace function private.profile_visible(p public.member_profiles) returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(p.user_id=auth.uid() or p.public_profile or (private.is_member() and (p.discoverable or (exists(select 1 from public.profile_follows where follower_user_id=auth.uid() and following_user_id=p.user_id) and exists(select 1 from public.profile_follows where follower_user_id=p.user_id and following_user_id=auth.uid())))),false);
$$;
create or replace function private.private_profile_preview(target_username text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.member_profiles;
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then return null;end if;
 select * into p from public.member_profiles where username=lower(target_username);
 if not found then return null;end if;
 return jsonb_build_object('username',p.username,'display_name',p.display_name,'following',exists(select 1 from public.profile_follows where follower_user_id=auth.uid() and following_user_id=p.user_id));
end;$$;
revoke all on function private.private_profile_preview(text) from public,anon;
grant execute on function private.private_profile_preview(text) to authenticated;
create or replace function public.private_profile_preview(target_username text) returns jsonb language sql security invoker set search_path='' as $$select private.private_profile_preview(target_username);$$;
revoke all on function public.private_profile_preview(text) from public,anon;
grant execute on function public.private_profile_preview(text) to authenticated;
create or replace function private.social_follow(target_username text,enabled boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare target public.member_profiles;
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Subscriber access required';end if;
 if enabled is null then raise exception 'Choose follow or unfollow';end if;
 select * into target from public.member_profiles where username=lower(target_username);
 if not found then raise exception 'Profile unavailable';end if;
 if target.user_id=auth.uid() then raise exception 'You cannot follow yourself';end if;
 if not exists(select 1 from public.member_profiles where user_id=auth.uid() and username is not null) then raise exception 'Choose your profile username first';end if;
 if enabled then insert into public.profile_follows(follower_user_id,following_user_id) values(auth.uid(),target.user_id) on conflict do nothing;
 else delete from public.profile_follows where follower_user_id=auth.uid() and following_user_id=target.user_id;end if;
 return enabled;
end;$$;
