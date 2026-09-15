create or replace function private.private_profile_preview(target_username text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.member_profiles;
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then return null;end if;
 select * into p from public.member_profiles where username=lower(target_username);
 if not found then return null;end if;
 return jsonb_build_object('username',p.username,'display_name',p.display_name,'avatar_url',p.avatar_url,'is_verified_creator',p.is_verified_creator,'following',exists(select 1 from public.profile_follows where follower_user_id=auth.uid() and following_user_id=p.user_id),
 'following_people',coalesce((select jsonb_agg(to_jsonb(r)) from (select m.username,m.display_name from public.profile_follows f join public.member_profiles m on m.user_id=f.following_user_id where f.follower_user_id=p.user_id order by f.created_at desc limit 50) r),'[]'::jsonb),
 'stats',jsonb_build_object(
 'watched',case when p.share_collection then (select count(*) from public.library where user_id=p.user_id and status='watched' and not coalesce(journal_removed,false)) end,
 'reviews',case when p.share_reviews then (select count(*) from public.library where user_id=p.user_id and nullif(btrim(review),'') is not null and not coalesce(journal_removed,false)) end,
 'following',(select count(*) from public.profile_follows where follower_user_id=p.user_id),
 'followers',(select count(*) from public.profile_follows where following_user_id=p.user_id)));
end;$$;
