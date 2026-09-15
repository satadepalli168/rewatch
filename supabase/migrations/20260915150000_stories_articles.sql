-- Stories expire server-side; articles use the existing post privacy controls.
begin;
alter table private.community_posts add column content_format text not null default 'post' check(content_format in ('post','story','article'));
alter table private.community_posts add column headline text not null default '' check(char_length(headline)<=160);
alter table private.community_posts add column media_paths text[] not null default '{}' check(cardinality(media_paths)<=4);
alter table private.community_posts add column expires_at timestamptz;
alter table private.community_posts drop constraint community_posts_body_check;
alter table private.community_posts add constraint community_posts_body_check check(char_length(body)<=case when content_format='article' then 20000 else 2000 end);
create index community_story_expiry on private.community_posts(expires_at) where content_format='story' and deleted_at is null;
create or replace function private.can_view_post(post private.community_posts) returns boolean language sql stable security definer set search_path='' as $$
select auth.uid() is not null and coalesce(private.is_member(),false) and post.deleted_at is null and (post.expires_at is null or post.expires_at>now())
and (post.title_id is null or exists(select 1 from public.titles t where t.id=post.title_id and t.deleted_at is null and t.visibility='public' and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type)))
and (post.music_id is null or exists(select 1 from public.music_catalog m where m.id=post.music_id and m.deleted_at is null))
and exists(select 1 from public.member_profiles p where p.user_id=post.user_id and (p.user_id=auth.uid() or (post.visibility='profile' and private.profile_visible(p) and (post.kind<>'review' or p.share_reviews))))
and (post.kind<>'review' or exists(select 1 from public.library l where l.user_id=post.user_id and l.title_id=post.title_id and nullif(btrim(l.review),'') is not null and not coalesce(l.journal_removed,false)));
$$;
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



create function public.create_content(title_ids text[] default '{}',post_body text default '',private_post boolean default false,allow_comments boolean default true,content_format text default 'story',headline text default '',media_paths text[] default '{}') returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; path text;
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Subscriber access required';end if;
 if content_format is null or content_format not in ('story','article') or post_body is null or headline is null or media_paths is null then raise exception 'Invalid content';end if;
 if char_length(post_body)>(case when content_format='article' then 20000 else 2000 end) or char_length(headline)>160 or (content_format='article' and (btrim(headline)='' or btrim(post_body)='')) then raise exception 'Add an article title and text within the limits';end if;
 if cardinality(media_paths)>4 or (content_format='story' and cardinality(media_paths)>0) then raise exception 'Invalid media';end if;
 foreach path in array media_paths loop
  if path is null or split_part(path,'/',1)<>auth.uid()::text or not exists(select 1 from storage.objects o where o.bucket_id='post-media' and o.name=path) then raise exception 'Media unavailable';end if;
 end loop;
 result=private.create_vibe(title_ids,left(post_body,2000),private_post,allow_comments);
 update private.community_posts cp set content_format=create_content.content_format,headline=create_content.headline,body=post_body,media_paths=create_content.media_paths,expires_at=case when create_content.content_format='story' then now()+interval '24 hours' end where cp.id=result;
 return result;
end;$$;
revoke all on function public.create_content(text[],text,boolean,boolean,text,text,text[]) from public,anon;
grant execute on function public.create_content(text[],text,boolean,boolean,text,text,text[]) to authenticated;
create function public.community_stories() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(s) order by s.updated_at desc),'[]') from (
 select cp.id post_id,cp.body,cp.expires_at,cp.updated_at,cp.user_id=auth.uid() own,p.username,p.display_name,
 coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'title',t.title,'poster',t.poster) order by a.position) from unnest(cp.mentioned_titles) with ordinality a(id,position) join public.titles t on t.id=a.id where t.deleted_at is null and t.visibility='public' and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type)),'[]') mentioned_titles
 from private.community_posts cp join public.member_profiles p on p.user_id=cp.user_id where cp.content_format='story' and private.can_view_post(cp) order by cp.created_at desc limit 100
 ) s;
$$;
revoke all on function public.community_stories() from public,anon;
grant execute on function public.community_stories() to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('post-media','post-media',false,20971520,array['image/jpeg','image/png','image/webp','video/mp4','video/webm']);
create function public.can_read_post_media(path text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from private.community_posts cp where path=any(cp.media_paths) and private.can_view_post(cp));
$$;
revoke all on function public.can_read_post_media(text) from public,anon;
grant execute on function public.can_read_post_media(text) to authenticated;
create policy post_media_upload on storage.objects for insert to authenticated with check(bucket_id='post-media' and (storage.foldername(name))[1]=auth.uid()::text and private.is_member());
create policy post_media_read on storage.objects for select to authenticated using(bucket_id='post-media' and public.can_read_post_media(name));
create policy post_media_delete on storage.objects for delete to authenticated using(bucket_id='post-media' and (storage.foldername(name))[1]=auth.uid()::text);
commit;
