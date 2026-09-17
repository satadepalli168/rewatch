-- Posts are independent of journal reviews. Tombstones prevent deleted review posts returning.
create table private.community_posts (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.member_profiles(user_id) on delete cascade,
 title_id text references public.titles(id) on delete cascade,
 music_id text references public.music_catalog(id) on delete cascade,
 kind text not null check(kind in ('review','watching','watched','listening')),
 body text not null default '' check(char_length(body)<=2000),
 visibility text not null default 'profile' check(visibility in ('profile','private')),
 comments_enabled boolean not null default true,
 deleted_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(kind<>'review' or title_id is not null),
 check(kind='listening' or music_id is null)
);
create unique index community_review_post on private.community_posts(user_id,title_id) where kind='review';
create index community_post_feed on private.community_posts(updated_at desc,id) where deleted_at is null;
create index community_post_owner on private.community_posts(user_id,updated_at desc);
create table private.post_comments (
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references private.community_posts(id) on delete cascade,
 user_id uuid not null references public.member_profiles(user_id) on delete cascade,
 body text not null check(char_length(btrim(body)) between 1 and 2000),
 created_at timestamptz not null default now()
);
create index post_comments_thread on private.post_comments(post_id,created_at,id);
create index post_comments_author on private.post_comments(user_id,created_at);
alter table private.community_posts enable row level security;
alter table private.post_comments enable row level security;
revoke all on private.community_posts,private.post_comments from public,anon,authenticated;

create function private.sync_review_post() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if nullif(btrim(new.review),'') is not null and exists(select 1 from public.member_profiles where user_id=new.user_id) then
  insert into private.community_posts(user_id,title_id,kind,created_at,updated_at)
  values(new.user_id,new.title_id,'review',coalesce(new.review_updated_at,now()),coalesce(new.review_updated_at,now()))
  on conflict(user_id,title_id) where kind='review' do update set updated_at=excluded.updated_at;
 else
  -- Clearing the journal review removes the live feed post. Soft-deleted
  -- "Remove post" tombstones stay so they are not resurrected.
  delete from private.community_posts
  where user_id=new.user_id and title_id=new.title_id and kind='review' and deleted_at is null;
 end if;
 return new;
end;$$;
revoke all on function private.sync_review_post() from public,anon,authenticated;
create trigger library_community_post after insert or update of review on public.library for each row execute function private.sync_review_post();
insert into private.community_posts(user_id,title_id,kind,created_at,updated_at)
select l.user_id,l.title_id,'review',coalesce(l.review_updated_at,now()),coalesce(l.review_updated_at,now()) from public.library l join public.member_profiles p on p.user_id=l.user_id
where nullif(btrim(l.review),'') is not null;

create function private.can_view_post(post private.community_posts) returns boolean language sql stable security definer set search_path='' as $$
select auth.uid() is not null and coalesce(private.is_member(),false) and post.deleted_at is null
and (post.title_id is null or exists(select 1 from public.titles t where t.id=post.title_id and t.deleted_at is null and t.visibility='public' and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type)))
and (post.music_id is null or exists(select 1 from public.music_catalog m where m.id=post.music_id and m.deleted_at is null))
and exists(select 1 from public.member_profiles p where p.user_id=post.user_id and (p.user_id=auth.uid() or (post.visibility='profile' and private.profile_visible(p) and (post.kind<>'review' or p.share_reviews))))
and (post.kind<>'review' or exists(select 1 from public.library l where l.user_id=post.user_id and l.title_id=post.title_id and nullif(btrim(l.review),'') is not null and not coalesce(l.journal_removed,false)));
$$;
revoke all on function private.can_view_post(private.community_posts) from public,anon,authenticated;

create function private.community_feed(target_username text default null,page_number integer default 0) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Subscriber access required' using errcode='42501';end if;
 if page_number is null or page_number<0 or page_number>10000 then raise exception 'Invalid page';end if;
 return (select coalesce(jsonb_agg(to_jsonb(r) order by updated_at desc,post_id),'[]') from (
 select cp.id post_id,cp.title_id id,cp.kind post_kind,cp.music_id,cp.body,cp.visibility,cp.comments_enabled,
 cp.user_id=auth.uid() own,p.username,p.display_name,cp.updated_at,
 coalesce(m.title,t.title,'Cinema update') title,coalesce(nullif(m.poster,''),t.poster) poster,
 t.year,coalesce(m.language,t.language) language,t.original_language,t.audio_languages,t.edition_type,t.genres,t.kind,t.providers,
 case when cp.kind='review' then l.review else cp.body end review,
 case when cp.kind='review' and (cp.user_id=auth.uid() or p.share_ratings) and l.rating>0 then l.rating end rating,
 (select count(*) from private.post_comments c where c.post_id=cp.id) comment_count
 from private.community_posts cp join public.member_profiles p on p.user_id=cp.user_id
 left join public.titles t on t.id=cp.title_id left join public.music_catalog m on m.id=cp.music_id
 left join public.library l on l.user_id=cp.user_id and l.title_id=cp.title_id
 where private.can_view_post(cp) and (target_username is null or p.username=lower(target_username))
 order by cp.updated_at desc,cp.id limit 20 offset page_number*20
 ) r);
end;$$;

create function private.manage_post(operation text,post_id uuid default null,post_kind text default null,target_title text default null,target_music text default null,post_body text default '',private_post boolean default null,allow_comments boolean default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;linked_title text;
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Subscriber access required' using errcode='42501';end if;
 if not exists(select 1 from public.member_profiles where user_id=auth.uid() and username is not null) then raise exception 'Complete your profile first';end if;
 if operation='create' then
  if post_kind is null or post_kind not in ('watching','watched','listening') or post_body is null or char_length(post_body)>2000 then raise exception 'Invalid post';end if;
  linked_title=target_title;
  if target_music is not null then
   if post_kind<>'listening' then raise exception 'Choose Listening to for music';end if;
   select title_id into linked_title from public.music_catalog where id=target_music and deleted_at is null;
   if not found then raise exception 'Music unavailable';end if;
  end if;
  if linked_title is not null and not exists(select 1 from public.titles t where t.id=linked_title and t.deleted_at is null and t.visibility='public' and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type)) then raise exception 'Title unavailable';end if;
  if linked_title is null and target_music is null and nullif(btrim(post_body),'') is null then raise exception 'Select a title or write an update';end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,1));
  if exists(select 1 from private.community_posts where user_id=auth.uid() and kind<>'review' and created_at>now()-interval '5 seconds') then raise exception 'Please wait a few seconds before posting again';end if;
  insert into private.community_posts(user_id,title_id,music_id,kind,body,visibility,comments_enabled)
  values(auth.uid(),linked_title,target_music,post_kind,btrim(post_body),case when coalesce(private_post,false) then 'private' else 'profile' end,coalesce(allow_comments,true)) returning id into result;
 elsif operation='settings' then
  update private.community_posts set visibility=case when private_post is null then visibility when private_post then 'private' else 'profile' end,comments_enabled=coalesce(allow_comments,comments_enabled)
  where id=post_id and user_id=auth.uid() and deleted_at is null returning id into result;
 elsif operation='delete' then
  update private.community_posts set deleted_at=now() where id=post_id and user_id=auth.uid() and deleted_at is null returning id into result;
 else raise exception 'Invalid operation';end if;
 if result is null then raise exception 'Post unavailable' using errcode='42501';end if;
 return result;
end;$$;

create function private.community_comments(target_post uuid,operation text default 'list',comment_body text default null,comment_id uuid default null,page_number integer default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare post private.community_posts;
begin
 select * into post from private.community_posts where id=target_post;
 if not found or not coalesce(private.can_view_post(post),false) then raise exception 'Post unavailable' using errcode='42501';end if;
 if page_number is null or page_number<0 or page_number>10000 then raise exception 'Invalid page';end if;
 if operation='create' then
  if not post.comments_enabled then raise exception 'Comments are turned off';end if;
  if comment_body is null or char_length(btrim(comment_body)) not between 1 and 2000 then raise exception 'Write a comment of 1–2000 characters';end if;
  if not exists(select 1 from public.member_profiles where user_id=auth.uid() and username is not null) then raise exception 'Complete your profile before commenting';end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,2));
  if exists(select 1 from private.post_comments where user_id=auth.uid() and created_at>now()-interval '5 seconds') then raise exception 'Please wait a few seconds before commenting again';end if;
  insert into private.post_comments(post_id,user_id,body) values(target_post,auth.uid(),btrim(comment_body));
 elsif operation='delete' then
  delete from private.post_comments where id=comment_id and post_id=target_post and (user_id=auth.uid() or post.user_id=auth.uid());
  if not found then raise exception 'Comment unavailable' using errcode='42501';end if;
 elsif operation is distinct from 'list' then raise exception 'Invalid operation';end if;
 return jsonb_build_object('enabled',post.comments_enabled,'total',(select count(*) from private.post_comments where post_id=target_post),'rows',coalesce((select jsonb_agg(to_jsonb(r)) from (
 select c.id,c.body,c.created_at,p.display_name,case when private.profile_visible(p) then p.username end username,(c.user_id=auth.uid() or post.user_id=auth.uid()) can_delete
 from private.post_comments c join public.member_profiles p on p.user_id=c.user_id where c.post_id=target_post order by c.created_at,c.id limit 25 offset page_number*25
 ) r),'[]'::jsonb));
end;$$;

revoke all on function private.community_feed(text,integer),private.manage_post(text,uuid,text,text,text,text,boolean,boolean),private.community_comments(uuid,text,text,uuid,integer) from public,anon;
grant execute on function private.community_feed(text,integer),private.manage_post(text,uuid,text,text,text,text,boolean,boolean),private.community_comments(uuid,text,text,uuid,integer) to authenticated;
create function public.community_feed(target_username text default null,page_number integer default 0) returns jsonb language sql security invoker set search_path='' as $$select private.community_feed(target_username,page_number);$$;
create function public.manage_post(operation text,post_id uuid default null,post_kind text default null,target_title text default null,target_music text default null,post_body text default '',private_post boolean default null,allow_comments boolean default null) returns uuid language sql security invoker set search_path='' as $$select private.manage_post(operation,post_id,post_kind,target_title,target_music,post_body,private_post,allow_comments);$$;
create function public.community_comments(target_post uuid,operation text default 'list',comment_body text default null,comment_id uuid default null,page_number integer default 0) returns jsonb language sql security invoker set search_path='' as $$select private.community_comments(target_post,operation,comment_body,comment_id,page_number);$$;
revoke all on function public.community_feed(text,integer),public.manage_post(text,uuid,text,text,text,text,boolean,boolean),public.community_comments(uuid,text,text,uuid,integer) from public,anon;
grant execute on function public.community_feed(text,integer),public.manage_post(text,uuid,text,text,text,text,boolean,boolean),public.community_comments(uuid,text,text,uuid,integer) to authenticated;
-- Carry existing review conversations into their generated posts.
insert into private.post_comments(id,post_id,user_id,body,created_at)
select c.id,p.id,c.author_id,c.body,c.created_at from private.review_comments c
join private.community_posts p on p.user_id=c.review_owner and p.title_id=c.title_id and p.kind='review'
on conflict(id) do nothing;

create or replace function private.profile_people(target_username text,section text default 'following',page_number integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.member_profiles;result jsonb;
begin
 if page_number is null or page_number<0 or page_number>10000 or section is null or section not in ('following','followers') then raise exception 'Invalid page';end if;
 select * into p from public.member_profiles where username=lower(target_username);
 if not found or not private.profile_visible(p) then return null;end if;
 with people as (
 select q as profile from public.profile_follows f join public.member_profiles q on q.user_id=case when section='following' then f.following_user_id else f.follower_user_id end
 where case when section='following' then f.follower_user_id=p.user_id else f.following_user_id=p.user_id end
 and q.username is not null and (private.profile_visible(q) or (p.user_id=auth.uid() and private.is_member()))
 ), page as (
 select (case when private.profile_visible(profile) then private.profile_identity(profile) else jsonb_build_object('username',(profile).username,'display_name',(profile).display_name,'avatar_url',(profile).avatar_url,'is_verified_creator',(profile).is_verified_creator) end)
 ||jsonb_build_object('own',(profile).user_id=auth.uid(),'following',exists(select 1 from public.profile_follows f where f.follower_user_id=auth.uid() and f.following_user_id=(profile).user_id)) value
 from people order by (profile).display_name,(profile).username limit 20 offset page_number*20)
 select jsonb_build_object('total',(select count(*) from people),'rows',coalesce((select jsonb_agg(value) from page),'[]'::jsonb)) into result;return result;
end;$$;
