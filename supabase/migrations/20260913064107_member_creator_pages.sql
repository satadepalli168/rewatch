-- Member-specific creator activity. No tables or saved records are changed.
-- Private implementation + invoker wrapper follow the existing public-profile contract.
create function private.creator_activity(target_username text default null, creator_name text default null, page_number integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.member_profiles; own boolean:=false; ratings boolean; reviews boolean; collect boolean; result jsonb;
begin
 if page_number is null or page_number<0 or page_number>10000
 or (creator_name is not null and (length(btrim(creator_name)) not between 1 and 160))
 or (target_username is not null and target_username !~ '^[a-z][a-z0-9_]{2,29}$') then raise exception 'Invalid creator page';end if;
 if target_username is null then
  if auth.uid() is null or not coalesce(private.is_member(),false) then return null;end if;
  select * into p from public.member_profiles where user_id=auth.uid();
  if not found then p.user_id:=auth.uid();p.display_name:='Your';end if;
  own:=true;
 else
  select * into p from public.member_profiles where username=target_username;
  if not found or not private.profile_visible(p) then return null;end if;
  own:=coalesce(p.user_id=auth.uid(),false);
 end if;
 ratings:=own or coalesce(p.share_ratings,false);reviews:=own or coalesce(p.share_reviews,false);collect:=own or coalesce(p.share_collection,false);
 with eligible as materialized (
  select t.*,l.rating as member_rating,l.review as member_review,l.status as member_status,
   l.saved,l.rewatch,l.interested,case when own then l.director_cuts else '[]'::jsonb end as moments
  from public.library l join public.titles t on t.id=l.title_id
  where l.user_id=p.user_id and not coalesce(l.journal_removed,false)
   and t.deleted_at is null and t.visibility='public'
   and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type)
 ), projected as (
  select e.id,e.title,e.poster,e.year,e.kind,e.language,
   case when e.tmdb_id is not null then e.kind||':'||e.tmdb_id::text else e.id end as work_key,
   credit.name,
   case when ratings and e.member_rating>0 then e.member_rating end as rating,
   case when reviews then nullif(btrim(e.member_review),'') end as review,
   case when collect then e.member_status end as status,
   collect and coalesce(e.rewatch,false) as rewatch,
   collect and coalesce(e.interested,false) as interested,
   collect and (coalesce(e.saved,false) or e.member_status is not null or coalesce(e.member_rating>0,false) or nullif(btrim(e.member_review),'') is not null or coalesce(e.rewatch,false) or coalesce(e.interested,false)) as in_collection,
   coalesce((select jsonb_agg(jsonb_build_object('type',m->>'type','title',m->>'title','creator',m->>'creator'))
    from jsonb_array_elements(coalesce(e.moments,'[]'::jsonb)) m
    where m->>'type' in ('Song','Album') and m->>'starred'='true' and coalesce(m->>'removed','false')<>'true'), '[]'::jsonb) as music
  from eligible e cross join lateral (
   select distinct btrim(n) name from unnest(string_to_array(coalesce(e.director,''),',')||coalesce(e.music_directors,'{}'::text[])) n
   where length(btrim(n)) between 1 and 160 and lower(btrim(n)) not in ('unknown','n/a')
  ) credit
  where creator_name is null or credit.name=btrim(creator_name)
 ), active as materialized (
  select * from projected where rating is not null or review is not null or in_collection or jsonb_array_length(music)>0
 ), works as (
  select name,work_key,bool_or(rating is not null) rated,bool_or(rewatch) rewatch,
   bool_or(review is not null) reviewed,bool_or(in_collection) in_collection,
   jsonb_build_object('id',(array_agg(id order by id))[1],'title',(array_agg(title order by id))[1],
    'poster',(array_agg(poster order by id))[1],'year',(array_agg(year order by id))[1],
    'rated',bool_or(rating is not null),'rewatch',bool_or(rewatch),'in_collection',bool_or(in_collection),
    'editions',jsonb_agg(jsonb_build_object('id',id,'language',language,'rating',rating,'review',review,'status',status,'rewatch',rewatch,'interested',interested,'in_collection',in_collection,'music',music) order by id)) as entry
  from active group by name,work_key
 ), creators as (
  select name,count(*) works,count(*) filter(where rated) rated,count(*) filter(where rewatch) rewatch,
   count(*) filter(where reviewed) reviewed,count(*) filter(where in_collection) in_collection
  from works group by name
 ), page as (
  select entry from works order by lower(entry->>'title'),work_key limit 24 offset page_number*24
 ), creator_page as (
  select * from creators order by lower(name),name limit 24 offset page_number*24
 )
 select jsonb_build_object('profile',jsonb_build_object('username',p.username,'display_name',p.display_name),
  'own',own,'public_profile',coalesce(p.public_profile,false),'creator',creator_name,
  'permissions',jsonb_build_object('ratings',ratings,'reviews',reviews,'collection',collect,'music',own),
  'page',page_number,'page_size',24,
  'total',case when creator_name is null then (select count(*) from creators) else (select count(*) from works) end,
  'creators',case when creator_name is null then coalesce((select jsonb_agg(to_jsonb(c)) from creator_page c),'[]'::jsonb) else '[]'::jsonb end,
  'stats',case when creator_name is not null then (select to_jsonb(c)-'name' from creators c) else null end,
  'works',case when creator_name is not null then coalesce((select jsonb_agg(entry) from page),'[]'::jsonb) else '[]'::jsonb end) into result;
 return result;
end;$$;
revoke all on function private.creator_activity(text,text,integer) from public,anon,authenticated;
grant execute on function private.creator_activity(text,text,integer) to anon,authenticated;
create function public.creator_activity(target_username text default null, creator_name text default null, page_number integer default 0)
returns jsonb language sql stable security invoker set search_path='' as $$select private.creator_activity(target_username,creator_name,page_number);$$;
revoke all on function public.creator_activity(text,text,integer) from public,anon,authenticated;
grant execute on function public.creator_activity(text,text,integer) to anon,authenticated;
