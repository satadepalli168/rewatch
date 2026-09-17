-- Keep 24h stories in the Home strip only; never return them as permanent feed posts.
create or replace function private.community_feed(target_username text default null,page_number integer default 0) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Subscriber access required' using errcode='42501';end if;
 if page_number is null or page_number<0 or page_number>10000 then raise exception 'Invalid page';end if;
 return (select coalesce(jsonb_agg(to_jsonb(r) order by (case when target_username is not null then pinned_at end) desc nulls last,updated_at desc,post_id),'[]') from (
 select cp.id post_id,cp.content_format,cp.headline,cp.media_paths,cp.expires_at,cp.pinned_at,cp.title_id id,cp.kind post_kind,cp.music_id,cp.body,cp.visibility,cp.comments_enabled,
 coalesce((select jsonb_agg(jsonb_build_object('id',vt.id,'title',vt.title,'poster',vt.poster) order by a.position)
 from unnest(cp.mentioned_titles) with ordinality a(title_id,position) join public.titles vt on vt.id=a.title_id
 where vt.deleted_at is null and vt.visibility='public' and private.language_allowed(vt.audio_languages,vt.original_language,vt.language,vt.edition_type)),'[]'::jsonb) mentioned_titles,
 cp.user_id=auth.uid() own,p.username,p.display_name,cp.updated_at,
 coalesce(m.title,t.title,'Cinema update') title,coalesce(nullif(m.poster,''),t.poster) poster,
 t.year,coalesce(m.language,t.language) language,t.original_language,t.audio_languages,t.edition_type,t.genres,t.kind,t.providers,
 case when cp.kind='review' then l.review else cp.body end review,
 case when cp.kind='review' and (cp.user_id=auth.uid() or p.share_ratings) and l.rating>0 then l.rating end rating,
 (select count(*) from private.post_comments c where c.post_id=cp.id) comment_count
 from private.community_posts cp join public.member_profiles p on p.user_id=cp.user_id
 left join public.titles t on t.id=cp.title_id left join public.music_catalog m on m.id=cp.music_id
 left join public.library l on l.user_id=cp.user_id and l.title_id=cp.title_id
 where cp.content_format<>'story' and private.can_view_post(cp) and (target_username is null or p.username=lower(target_username))
 order by (case when target_username is not null then cp.pinned_at end) desc nulls last,cp.updated_at desc,cp.id limit 20 offset page_number*20
 ) r);
end;$$;
