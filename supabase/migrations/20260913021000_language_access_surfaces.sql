-- Security-definer surfaces explicitly enforce the same eligibility (RLS is bypassed here).
CREATE OR REPLACE FUNCTION private.read_member_profile(target_user uuid, page_number integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare p public.member_profiles; own_profile boolean; can_rate boolean; can_review boolean; can_collect boolean; total bigint; rows jsonb;
begin
 if auth.uid() is null or not private.is_member() then raise exception 'Subscriber access required';end if;
 if page_number is null or page_number<0 or page_number>10000 then raise exception 'Invalid page';end if;
 select * into p from public.member_profiles where user_id=target_user;
 own_profile:=target_user=auth.uid();
 if not found or (not own_profile and not p.discoverable) then return null;end if;
 can_rate:=own_profile or p.share_ratings;can_review:=own_profile or p.share_reviews;can_collect:=own_profile or p.share_collection;
 select count(*) into total from public.library l join public.titles t on t.id=l.title_id and t.deleted_at is null and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type)
 where l.user_id=target_user and not coalesce(l.journal_removed,false)
 and ((can_rate and l.rating > 0) or (can_review and nullif(btrim(l.review),'') is not null) or (can_collect and (l.saved or l.status is not null or l.rating > 0 or nullif(btrim(l.review),'') is not null or l.rewatch or l.rewatch_meter is not null or l.storyboard is not null or jsonb_array_length(coalesce(l.director_cuts,'[]'::jsonb))>0)));
 select coalesce(jsonb_agg(to_jsonb(v)),'[]'::jsonb) into rows from (
 select l.title_id,case when can_rate and l.rating > 0 then l.rating else null end as rating,case when can_review then l.review else null end as review,
 can_collect and (coalesce(l.saved,false) or l.status is not null or l.rating > 0 or nullif(btrim(l.review),'') is not null or coalesce(l.rewatch,false) or l.rewatch_meter is not null or l.storyboard is not null or jsonb_array_length(coalesce(l.director_cuts,'[]'::jsonb))>0) as in_collection
 from public.library l join public.titles t on t.id=l.title_id and t.deleted_at is null and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type)
 where l.user_id=target_user and not coalesce(l.journal_removed,false)
 and ((can_rate and l.rating > 0) or (can_review and nullif(btrim(l.review),'') is not null) or (can_collect and (l.saved or l.status is not null or l.rating > 0 or nullif(btrim(l.review),'') is not null or l.rewatch or l.rewatch_meter is not null or l.storyboard is not null or jsonb_array_length(coalesce(l.director_cuts,'[]'::jsonb))>0)))
 order by t.title,l.title_id limit 30 offset page_number*30
 ) v;
 return jsonb_build_object('profile',to_jsonb(p),'own_profile',own_profile,'entries',rows,'total',total);
end;$function$
;
CREATE OR REPLACE FUNCTION private.profile_entries(target_username text, section text DEFAULT 'watched'::text, page_number integer DEFAULT 0, filters jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare p public.member_profiles; own boolean; collect boolean; reviews boolean; ratings boolean; result jsonb;
begin
 if page_number<0 or page_number>10000 or page_number is null or section is null or section not in ('watched','reviews','watchlist','favorites','interested') then raise exception 'Invalid page';end if;
 select * into p from public.member_profiles where username=lower(target_username);
 if not found or not private.profile_visible(p) then return null;end if;
 own:=p.user_id=auth.uid();collect:=coalesce(own,false) or p.share_collection;reviews:=coalesce(own,false) or p.share_reviews;ratings:=coalesce(own,false) or p.share_ratings;
 if (section='reviews' and not reviews) or (section<>'reviews' and not collect) then return jsonb_build_object('rows','[]'::jsonb,'total',0,'private',true);end if;
 if not ratings and nullif(filters->>'rating','') is not null then return jsonb_build_object('rows','[]'::jsonb,'total',0,'private',true);end if;
 with recent_events as (select title_id,max(created_at) as updated_at from public.events where user_id=p.user_id and type in ('journal_update','rewatch_saved','rewatch_removed') group by title_id), selected as (
 select t.id,t.title,t.poster,t.year,t.release_date,t.language,t.genres,t.kind,
 case when ratings and l.rating>0 then l.rating end as rating,
 case when reviews then nullif(btrim(l.review),'') end as review,
 collect and l.rewatch as rewatch, collect and l.interested as interested,
 case when collect then l.status end as status,
 last_event.updated_at
 from public.library l join public.titles t on t.id=l.title_id left join recent_events last_event on last_event.title_id=l.title_id
 where l.user_id=p.user_id and t.deleted_at is null and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type) and not coalesce(l.journal_removed,false)
 and case section when 'watched' then l.status='watched' when 'reviews' then nullif(btrim(l.review),'') is not null when 'watchlist' then l.status='watchlist' when 'favorites' then l.rewatch when 'interested' then l.interested else false end
 and (coalesce(filters->>'service','')='' or exists (select 1 from jsonb_each(coalesce(t.providers->(case when filters->>'region'='US' then 'US' else 'IN' end),'{}'::jsonb)) offers(kind,items) cross join lateral jsonb_array_elements(case when jsonb_typeof(offers.items)='array' then offers.items else '[]'::jsonb end) provider where offers.kind in ('flatrate','free','ads') and (filters->>'service'<>'YouTube' or offers.kind in ('free','ads')) and (provider->>'provider_name') ~* case filters->>'service' when 'Netflix' then '^netflix( standard with ads)?$' when 'Amazon Prime' then '^amazon prime video( with ads)?$' when 'Hotstar' then '^(hotstar|disney\+ hotstar|jiohotstar)$' when 'Hulu' then '^hulu$' when 'ETV Win' then '^etv win$' when 'aha' then '^aha$' when 'YouTube' then '^youtube( free)?$' else '^$' end))
 and (coalesce(filters->>'genre','')='' or filters->>'genre'=any(t.genres))
 and (coalesce(filters->>'language','')='' or private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type,array[filters->>'language']))
 and (coalesce(filters->>'decade','')='' or t.year between (filters->>'decade')::integer and (filters->>'decade')::integer+9)
 and (coalesce(filters->>'rating','')='' or (ratings and l.rating >= (filters->>'rating')::numeric and l.rating>0))
 ), page as (select * from selected order by
 case when coalesce(filters->>'sort','updated')='updated' then updated_at end desc nulls last,
 case when filters->>'sort'='rating' then rating end desc nulls last,
 case when filters->>'sort'='title' then lower(title) end asc,
 case when coalesce(filters->>'sort','release')='release' then year end desc nulls last,
 title,id limit 24 offset page_number*24)
 select jsonb_build_object('total',(select count(*) from selected),'rows',coalesce((select jsonb_agg(to_jsonb(page)) from page),'[]'::jsonb),'private',false) into result;
 return result;
end;$function$
;
CREATE OR REPLACE FUNCTION private.social_profile(target_username text, summary_only boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare p public.member_profiles; own boolean; result jsonb; watched jsonb; reviews jsonb; following jsonb; followers jsonb; activity jsonb;
begin
 select * into p from public.member_profiles where username=lower(target_username);
 if not found or not private.profile_visible(p) then return null;end if;
 own:=coalesce(p.user_id=auth.uid(),false);
 watched:=private.profile_entries(p.username,'watched',0,'{}');reviews:=private.profile_entries(p.username,'reviews',0,'{}');
 following:=private.profile_people(p.username,'following',0);followers:=private.profile_people(p.username,'followers',0);
 -- Only safe title summaries, never event context, recommendation feedback or memories.
 select coalesce(jsonb_agg(v),'[]'::jsonb) into activity from (
 select t.id,t.title,e.created_at,case e.type when 'rewatch_saved' then 'Added to rewatch' when 'rewatch_removed' then 'Removed from rewatch' else 'Updated their take' end as action
 from public.events e join public.titles t on t.id=e.title_id join public.library l on l.user_id=e.user_id and l.title_id=e.title_id
 where e.user_id=p.user_id and (own or p.share_collection) and e.type in ('journal_update','rewatch_saved','rewatch_removed') and t.deleted_at is null and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type) and not coalesce(l.journal_removed,false)
 order by e.created_at desc limit 10) v;
 result:=jsonb_build_object('profile',private.profile_identity(p),'own',own,'public_profile',p.public_profile,
 'stats',jsonb_build_object('watched',watched->'total','reviews',reviews->'total','following',following->'total','followers',followers->'total'),
 'following',exists(select 1 from public.profile_follows f where f.follower_user_id=auth.uid() and f.following_user_id=p.user_id),
 'watched',watched,'reviews',reviews,'favorites',private.profile_entries(p.username,'favorites',0,'{}'),'watchlist',private.profile_entries(p.username,'watchlist',0,'{}'),'interested',private.profile_entries(p.username,'interested',0,'{}'),'people',following,'activity',activity);
 if summary_only then result:=result-'watched'-'reviews'-'favorites'-'watchlist'-'interested'-'people'-'activity';
 else
 result:=jsonb_set(result,'{watched,rows}',coalesce((select jsonb_agg(value) from (select value from jsonb_array_elements(result#>'{watched,rows}') limit 4) q),'[]'::jsonb));
 result:=jsonb_set(result,'{reviews,rows}',coalesce((select jsonb_agg(value) from (select value from jsonb_array_elements(result#>'{reviews,rows}') limit 3) q),'[]'::jsonb));
 result:=jsonb_set(result,'{favorites,rows}',coalesce((select jsonb_agg(value) from (select value from jsonb_array_elements(result#>'{favorites,rows}') limit 4) q),'[]'::jsonb));
 result:=jsonb_set(result,'{watchlist,rows}',coalesce((select jsonb_agg(value) from (select value from jsonb_array_elements(result#>'{watchlist,rows}') limit 4) q),'[]'::jsonb));
 result:=jsonb_set(result,'{interested,rows}',coalesce((select jsonb_agg(value) from (select value from jsonb_array_elements(result#>'{interested,rows}') limit 4) q),'[]'::jsonb));
 end if;
 return result;
end;$function$
;
CREATE OR REPLACE FUNCTION private.list_title_member_reviews(target_title text, page_number integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if page_number is null or page_number<0 or page_number>10000 then raise exception 'Invalid page';end if;
 return coalesce((select jsonb_agg(to_jsonb(r)) from (
 select l.user_id::text||':'||l.title_id as id,l.title_id,p.display_name as author_name,
 case when p.public_profile then p.username else null end as author_username,
 l.review,case when p.share_ratings then l.rating else null end as rating,
 l.rewatch_meter,null::timestamptz as published_at
 from public.library l join public.member_profiles p on p.user_id=l.user_id
 join public.titles t on t.id=l.title_id
 where l.title_id=target_title and p.share_reviews and not coalesce(l.journal_removed,false)
 and nullif(btrim(l.review),'') is not null and t.deleted_at is null and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type) and t.visibility='public'
 order by l.user_id limit 20 offset page_number*20
 ) r),'[]'::jsonb);
end;$function$
;
CREATE OR REPLACE FUNCTION private.profile_review_comments(target_username text, target_title text, operation text DEFAULT 'list'::text, comment_body text DEFAULT NULL::text, comment_id uuid DEFAULT NULL::uuid, page_number integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare p public.member_profiles;
begin
 select * into p from public.member_profiles where username=lower(target_username);
 if not found or not private.profile_visible(p) or not coalesce(p.user_id=auth.uid() or p.share_reviews,false)
 or not exists(select 1 from public.library l join public.titles t on t.id=l.title_id where l.user_id=p.user_id and l.title_id=target_title and nullif(btrim(l.review),'') is not null and not coalesce(l.journal_removed,false) and t.deleted_at is null and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type))
 then raise exception 'Review unavailable';end if;
 if page_number is null or page_number<0 or page_number>10000 then raise exception 'Invalid page';end if;
 if operation in ('post','delete') then
  if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Sign in with subscriber access to comment';end if;
  if operation='post' then
   if comment_body is null or char_length(btrim(comment_body)) not between 1 and 2000 then raise exception 'Write a comment between 1 and 2000 characters';end if;
   if not exists(select 1 from public.member_profiles where user_id=auth.uid() and username is not null) then raise exception 'Create your profile before commenting';end if;
   perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
   if exists(select 1 from private.review_comments where author_id=auth.uid() and created_at>now()-interval '5 seconds') then raise exception 'Please wait a few seconds before commenting again';end if;
   insert into private.review_comments(review_owner,title_id,author_id,body) values(p.user_id,target_title,auth.uid(),btrim(comment_body));
  else
   delete from private.review_comments where id=comment_id and review_owner=p.user_id and title_id=target_title and (author_id=auth.uid() or review_owner=auth.uid() or coalesce(private.is_admin(),false));
   if not found then raise exception 'Comment unavailable or deletion not permitted';end if;
  end if;
 elsif operation<>'list' or operation is null then raise exception 'Invalid operation';end if;
 return jsonb_build_object('total',(select count(*) from private.review_comments where review_owner=p.user_id and title_id=target_title),'rows',coalesce((select jsonb_agg(to_jsonb(r)) from (
 select c.id,c.body,c.created_at,a.display_name,case when private.profile_visible(a) then a.username end username,
 coalesce(c.author_id=auth.uid() or c.review_owner=auth.uid() or private.is_admin(),false) can_delete
 from private.review_comments c join public.member_profiles a on a.user_id=c.author_id
 where c.review_owner=p.user_id and c.title_id=target_title order by c.created_at desc,c.id limit 25 offset page_number*25
 ) r),'[]'::jsonb));
end;$function$
;
CREATE OR REPLACE FUNCTION public.title_rating_median(target_title text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select jsonb_build_object('median',percentile_cont(0.5) within group(order by l.rating),'count',count(*))
 from public.library l join public.member_profiles p on p.user_id=l.user_id join public.titles t on t.id=l.title_id
 where l.title_id=target_title and l.status='watched' and l.rating between 0.25 and 5 and p.share_ratings and not coalesce(l.journal_removed,false) and t.visibility='public' and t.deleted_at is null and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type);
$function$
;
CREATE OR REPLACE FUNCTION private.member_notifications()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare cleared timestamptz; langs text[];
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Member access required';end if;
 select notifications_cleared_at,languages into cleared,langs from public.member_preferences where user_id=auth.uid();
 return coalesce((select jsonb_agg(to_jsonb(n)) from (
 select * from (
 select 'follow-'||f.follower_user_id::text as id,p.display_name||' followed you' as message,'/profile/'||p.username as url,f.created_at as happened_at
 from public.profile_follows f join public.member_profiles p on p.user_id=f.follower_user_id where f.following_user_id=auth.uid() and f.created_at>coalesce(cleared,now()-interval '30 days')
 union all
 select 'release-'||t.id,t.title||' releases on '||t.release_date::text,'/film/'||t.id,t.release_date::timestamptz-interval '7 days'
 from public.titles t where t.visibility='public' and t.deleted_at is null and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type) and t.release_date between current_date and current_date+7 and (coalesce(cardinality(langs),0)=0 or private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type,langs)) and t.release_date::timestamptz-interval '7 days'>coalesce(cleared,now()-interval '30 days')
 union all
 select 'access-'||r.user_id::text,coalesce(nullif(p.display_name,''),nullif(u.raw_user_meta_data->>'full_name',''),nullif(u.raw_user_meta_data->>'name',''),'A member')||' · Google access request awaiting approval','/admin/requests',r.requested_at
 from private.access_requests r left join public.member_profiles p on p.user_id=r.user_id left join auth.users u on u.id=r.user_id where coalesce(private.is_admin(),false) and r.status='pending'
 union all
 select 'subscriber-'||s.user_id::text,coalesce(nullif(p.display_name,''),nullif(u.raw_user_meta_data->>'full_name',''),nullif(u.raw_user_meta_data->>'name',''),'A member')||' joined · review access','/admin/subscribers',s.admitted_at
 from private.subscribers s left join public.member_profiles p on p.user_id=s.user_id left join auth.users u on u.id=s.user_id where coalesce(private.is_admin(),false) and s.admitted_at>coalesce(cleared,now()-interval '30 days')
 union all
 select 'review-'||r.user_id::text||'-'||r.title_id,coalesce(p.display_name,'A member')||' added or updated a review · '||coalesce(t.title,'Title'),'/film/'||r.title_id,r.happened_at
 from private.review_notification_events r left join public.member_profiles p on p.user_id=r.user_id left join public.titles t on t.id=r.title_id
 where coalesce(private.is_admin(),false) and r.happened_at>coalesce(cleared,now()-interval '30 days')
 ) events order by (id like 'access-%') desc,happened_at desc limit 50
 ) n),'[]'::jsonb);
end;$function$
;
