alter table private.community_posts add column pinned_at timestamptz;
alter table private.community_posts add column mentioned_titles text[] not null default '{}' check(cardinality(mentioned_titles)<=10);
create function private.create_vibe(title_ids text[] default '{}',post_body text default '',private_post boolean default false,allow_comments boolean default true)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; ids text[];
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Subscriber access required' using errcode='42501';end if;
 if title_ids is null or cardinality(title_ids)>10 then raise exception 'Choose up to 10 titles';end if;
 select coalesce(array_agg(id order by position),'{}') into ids from (select id,min(position) position from unnest(title_ids) with ordinality a(id,position) group by id) s;
 if exists(select 1 from unnest(ids) a(id) where id is null or not exists(select 1 from public.titles t where t.id=a.id and t.deleted_at is null and t.visibility='public' and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type))) then raise exception 'A selected title is unavailable';end if;
 result=private.manage_post('create',null,'watching',ids[1],null,post_body,private_post,allow_comments);
 update private.community_posts set mentioned_titles=ids where id=result and user_id=auth.uid();
 return result;
end;$$;
revoke all on function private.create_vibe(text[],text,boolean,boolean) from public,anon;
grant execute on function private.create_vibe(text[],text,boolean,boolean) to authenticated;
create function public.create_vibe(title_ids text[] default '{}',post_body text default '',private_post boolean default false,allow_comments boolean default true)
returns uuid language sql security invoker set search_path='' as $$select private.create_vibe(title_ids,post_body,private_post,allow_comments);$$;
revoke all on function public.create_vibe(text[],text,boolean,boolean) from public,anon;
grant execute on function public.create_vibe(text[],text,boolean,boolean) to authenticated;
create or replace function private.community_feed(target_username text default null,page_number integer default 0) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Subscriber access required' using errcode='42501';end if;
 if page_number is null or page_number<0 or page_number>10000 then raise exception 'Invalid page';end if;
 return (select coalesce(jsonb_agg(to_jsonb(r) order by (case when target_username is not null then pinned_at end) desc nulls last,updated_at desc,post_id),'[]') from (
 select cp.id post_id,cp.pinned_at,cp.title_id id,cp.kind post_kind,cp.music_id,cp.body,cp.visibility,cp.comments_enabled,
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
 where private.can_view_post(cp) and (target_username is null or p.username=lower(target_username))
 order by (case when target_username is not null then cp.pinned_at end) desc nulls last,cp.updated_at desc,cp.id limit 20 offset page_number*20
 ) r);
end;$$;


create function private.set_post_pin(target_post uuid,pin boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Subscriber access required' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,3));
 if not exists(select 1 from private.community_posts where id=target_post and user_id=auth.uid() and deleted_at is null) then raise exception 'Post unavailable' using errcode='42501';end if;
 if coalesce(pin,false) and (select count(*) from private.community_posts where user_id=auth.uid() and pinned_at is not null and deleted_at is null and id<>target_post)>=3 then raise exception 'You can pin up to 3 posts. Unpin one first.';end if;
 update private.community_posts set pinned_at=case when pin then coalesce(pinned_at,now()) else null end where id=target_post and user_id=auth.uid();
end;$$;
revoke all on function private.set_post_pin(uuid,boolean) from public,anon;
grant execute on function private.set_post_pin(uuid,boolean) to authenticated;
create function public.set_post_pin(target_post uuid,pin boolean) returns void language sql security invoker set search_path='' as $$select private.set_post_pin(target_post,pin);$$;
revoke all on function public.set_post_pin(uuid,boolean) from public,anon;
grant execute on function public.set_post_pin(uuid,boolean) to authenticated;
