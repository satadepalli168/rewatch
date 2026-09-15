create or replace function private.admin_summary_rows(category text) returns setof jsonb language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required'; end if;
 if category='Reviews' then
 return query select jsonb_build_object('user_id',r.user_id,'title_id',r.title_id,'title',t.title,'review',r.review,'rating',r.rating,'source',r.source) from (select distinct on (user_id,title_id) * from (select user_id,title_id,review,rating,'Journal'::text source from public.library where nullif(trim(review),'') is not null union all select user_id,title_id,review,rating,'Published'::text from public.public_reviews where nullif(trim(review),'') is not null) u order by user_id,title_id,source) r left join public.titles t on t.id=r.title_id;
 elsif category='Google requests' then return query select to_jsonb(r) from private.access_requests r;
 elsif category='Subscribers' then return query select to_jsonb(r) from private.subscribers r;
 elsif category in ('Profiles','Verified users') then return query select jsonb_build_object('user_id',p.user_id,'username',p.username,'display_name',p.display_name,'verified',p.is_verified_creator,'public_profile',p.public_profile) from public.member_profiles p where category='Profiles' or p.is_verified_creator;
 elsif category='Albums' then return query select jsonb_build_object('id',m.id,'title',m.title,'language',m.language,'creator',m.creator) from public.music_catalog m where deleted_at is null and kind='album';
 elsif category in ('Titles','Movies','Shows','Anime') then return query select jsonb_build_object('id',t.id,'title',t.title,'language',t.language,'type',t.kind,'year',t.year) from public.titles t where deleted_at is null and (category='Titles' or category='Movies' and kind='movie' or category='Shows' and kind='tv' or category='Anime' and language='Japanese' and 'Animation'=any(genres));
 else raise exception 'Unknown summary category';end if;
end;$$;
revoke all on function private.admin_summary_rows(text) from public,anon,authenticated;
create or replace function public.admin_summary_records(category text,page_number integer default 0) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required';end if;
 return (select jsonb_build_object('total',count(*),'rows',coalesce((select jsonb_agg(row) from (select row from private.admin_summary_rows(category) row order by row->>'title',row->>'user_id',row::text limit 25 offset greatest(0,least(page_number,100000))*25) p),'[]'::jsonb)) from private.admin_summary_rows(category));
end;$$;
revoke all on function public.admin_summary_records(text,integer) from public,anon;
grant execute on function public.admin_summary_records(text,integer) to authenticated;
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
