create or replace function public.admin_summary() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required'; end if;
 return jsonb_build_object(
 'Google requests',(select count(*) from private.access_requests),
 'Subscribers',(select count(*) from private.subscribers),
 'Reviews',(select count(*) from (select user_id,title_id from public.library where nullif(trim(review),'') is not null union select user_id,title_id from public.public_reviews where nullif(trim(review),'') is not null) r),
 'Profiles',(select count(*) from public.member_profiles),
 'Verified users',(select count(*) from public.member_profiles where is_verified_creator),
 'Titles',(select count(*) from public.titles where deleted_at is null),
 'Movies',(select count(*) from public.titles where deleted_at is null and kind='movie'),
 'Shows',(select count(*) from public.titles where deleted_at is null and kind='tv'),
 'Albums',(select count(*) from public.music_catalog where deleted_at is null and kind='album'),
 'Anime',(select count(*) from public.titles where deleted_at is null and language='Japanese' and 'Animation'=any(genres)));
end;$$;
revoke all on function public.admin_summary() from public,anon;
grant execute on function public.admin_summary() to authenticated;
