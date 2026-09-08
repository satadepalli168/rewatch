begin;
alter table public.member_profiles add column username text,
 add column avatar_url text not null default '',
 add column public_profile boolean not null default false,
 add column is_verified_creator boolean not null default false;
alter table public.member_profiles add constraint profile_username_format check(username is null or (username=lower(username) and username ~ '^[a-z][a-z0-9_]{2,29}$' and username not in ('admin','login','signup','profile','api','settings','support','home','browse','swipe','null','undefined'))),
 add constraint profile_avatar_https check(avatar_url='' or (avatar_url like 'https://%' and length(avatar_url)<=2000)),
 add constraint profile_public_username check(not public_profile or username is not null);
create unique index member_profiles_username on public.member_profiles(lower(username)) where username is not null;
-- Explicit column grants prevent payload manipulation of the verification field.
revoke insert,update on public.member_profiles from authenticated;
grant insert(user_id,display_name,bio,discoverable,share_ratings,share_reviews,share_collection,username,avatar_url,public_profile),update(display_name,bio,discoverable,share_ratings,share_reviews,share_collection,username,avatar_url,public_profile) on public.member_profiles to authenticated;
create function private.lock_profile_username() returns trigger language plpgsql set search_path='' as $$begin
 if old.username is not null and new.username is distinct from old.username then raise exception 'Your profile username is permanent';end if;
 return new;end;$$;
create trigger profile_username_permanent before update on public.member_profiles for each row execute function private.lock_profile_username();

create table public.profile_follows (
 follower_user_id uuid not null references public.member_profiles(user_id) on delete cascade,
 following_user_id uuid not null references public.member_profiles(user_id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(follower_user_id,following_user_id),check(follower_user_id<>following_user_id)
);
create index profile_follows_target on public.profile_follows(following_user_id,follower_user_id);
alter table public.profile_follows enable row level security;
revoke all on public.profile_follows from public,anon,authenticated;

create function private.profile_visible(p public.member_profiles) returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(p.user_id=auth.uid() or p.public_profile or (p.discoverable and private.is_member()),false);$$;
create function private.profile_identity(p public.member_profiles) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('username',p.username,'display_name',p.display_name,'bio',p.bio,'avatar_url',p.avatar_url,'is_verified_creator',p.is_verified_creator);$$;

create function private.social_follow(target_username text,enabled boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare target public.member_profiles;
begin
 if not coalesce(private.is_member(),false) then raise exception 'Subscriber access required';end if;
 if enabled is null then raise exception 'Choose follow or unfollow';end if;
 select * into target from public.member_profiles where username=lower(target_username);
 if not found or (enabled and not private.profile_visible(target)) then raise exception 'Profile unavailable';end if;
 if target.user_id=auth.uid() then raise exception 'You cannot follow yourself';end if;
 if not exists(select 1 from public.member_profiles where user_id=auth.uid() and username is not null) then raise exception 'Choose your profile username first';end if;
 if enabled then insert into public.profile_follows(follower_user_id,following_user_id) values(auth.uid(),target.user_id) on conflict do nothing;
 else delete from public.profile_follows where follower_user_id=auth.uid() and following_user_id=target.user_id;end if;
 return enabled;
end;$$;

create function private.set_creator(target_username text,verified boolean) returns boolean language plpgsql security definer set search_path='' as $$begin
 if not coalesce(private.is_admin(),false) then raise exception 'Admin access required';end if;
 if verified is null then raise exception 'Choose a verification status';end if;
 update public.member_profiles set is_verified_creator=verified where username=lower(target_username);
 if not found then raise exception 'Profile not found';end if;
 return verified;end;$$;

-- Every collection query starts with profile visibility and per-category consent.
create function private.profile_entries(target_username text,section text default 'watched',page_number integer default 0,filters jsonb default '{}') returns jsonb language plpgsql stable security definer set search_path='' as $$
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
 where l.user_id=p.user_id and t.deleted_at is null and not coalesce(l.journal_removed,false)
 and case section when 'watched' then l.status='watched' when 'reviews' then nullif(btrim(l.review),'') is not null when 'watchlist' then l.status='watchlist' when 'favorites' then l.rewatch when 'interested' then l.interested else false end
 and (coalesce(filters->>'service','')='' or exists (select 1 from jsonb_each(coalesce(t.providers->(case when filters->>'region'='US' then 'US' else 'IN' end),'{}'::jsonb)) offers(kind,items) cross join lateral jsonb_array_elements(case when jsonb_typeof(offers.items)='array' then offers.items else '[]'::jsonb end) provider where offers.kind in ('flatrate','free','ads') and (filters->>'service'<>'YouTube' or offers.kind in ('free','ads')) and (provider->>'provider_name') ~* case filters->>'service' when 'Netflix' then '^netflix( standard with ads)?$' when 'Amazon Prime' then '^amazon prime video( with ads)?$' when 'Hotstar' then '^(hotstar|disney\+ hotstar|jiohotstar)$' when 'Hulu' then '^hulu$' when 'ETV Win' then '^etv win$' when 'aha' then '^aha$' when 'YouTube' then '^youtube( free)?$' else '^$' end))
 and (coalesce(filters->>'genre','')='' or filters->>'genre'=any(t.genres))
 and (coalesce(filters->>'language','')='' or t.language=filters->>'language')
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
end;$$;

create function private.profile_people(target_username text,section text default 'following',page_number integer default 0) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.member_profiles; result jsonb;
begin
 if page_number is null or page_number<0 or page_number>10000 or section is null or section not in ('following','followers') then raise exception 'Invalid page';end if;
 select * into p from public.member_profiles where username=lower(target_username);
 if not found or not private.profile_visible(p) then return null;end if;
 with people as (
 select q as profile from public.profile_follows f join public.member_profiles q on q.user_id=case when section='following' then f.following_user_id else f.follower_user_id end
 where case when section='following' then f.follower_user_id=p.user_id else f.following_user_id=p.user_id end
 and q.username is not null and private.profile_visible(q)
 ), page as (select private.profile_identity(profile)||jsonb_build_object('own',(profile).user_id=auth.uid(),'following',exists(select 1 from public.profile_follows f where f.follower_user_id=auth.uid() and f.following_user_id=(profile).user_id)) as value from people order by (profile).display_name,(profile).username limit 20 offset page_number*20)
 select jsonb_build_object('total',(select count(*) from people),'rows',coalesce((select jsonb_agg(value) from page),'[]'::jsonb)) into result;
 return result;
end;$$;

create function private.social_profile(target_username text,summary_only boolean default false) returns jsonb language plpgsql stable security definer set search_path='' as $$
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
 where e.user_id=p.user_id and (own or p.share_collection) and e.type in ('journal_update','rewatch_saved','rewatch_removed') and t.deleted_at is null and not coalesce(l.journal_removed,false)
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
end;$$;

create function private.search_social_profiles(term text,page_number integer default 0,verified_filter text default 'all') returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if page_number is null or page_number<0 or page_number>10000 or length(term)>100 then raise exception 'Invalid search';end if;
 if verified_filter<>'all' and not coalesce(private.is_admin(),false) then raise exception 'Admin access required';end if;
 select coalesce(jsonb_agg(value),'[]'::jsonb) into result from (
 select private.profile_identity(p) as value from public.member_profiles p where p.username is not null and (private.profile_visible(p) or private.is_admin())
 and (position(lower(term) in lower(p.display_name))>0 or position(lower(term) in p.username)>0)
 and (verified_filter='all' or p.is_verified_creator=(verified_filter='verified'))
 order by p.display_name,p.username limit 20 offset page_number*20) v;
 return result;
end;$$;

-- Batch enrichment for already-public reviews, without exposing author UUIDs.
create function private.review_creator_cards(review_ids uuid[]) returns jsonb language plpgsql stable security definer set search_path='' as $$declare result jsonb;begin
 if coalesce(array_length(review_ids,1),0)>30 then raise exception 'Too many reviews';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'username',p.username,'display_name',p.display_name,'is_verified_creator',p.is_verified_creator)),'[]'::jsonb) into result
 from public.public_reviews r join public.member_profiles p on p.user_id=r.user_id where r.id=any(review_ids) and p.username is not null and private.profile_visible(p);
 return result;end;$$;

-- Wrappers expose only the allowlisted contracts, not tables or private helper APIs.
create function public.social_profile(target_username text,summary_only boolean default false) returns jsonb language sql security invoker set search_path='' as $$select private.social_profile(target_username,summary_only);$$;
revoke all on function private.social_profile(text,boolean),public.social_profile(text,boolean) from public,anon,authenticated;
grant execute on function private.social_profile(text,boolean),public.social_profile(text,boolean) to anon,authenticated;
create function public.profile_entries(target_username text,section text default 'watched',page_number integer default 0,filters jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$select private.profile_entries(target_username,section,page_number,filters);$$;
revoke all on function private.profile_entries(text,text,integer,jsonb),public.profile_entries(text,text,integer,jsonb) from public,anon,authenticated;
grant execute on function private.profile_entries(text,text,integer,jsonb),public.profile_entries(text,text,integer,jsonb) to anon,authenticated;
create function public.profile_people(target_username text,section text default 'following',page_number integer default 0) returns jsonb language sql security invoker set search_path='' as $$select private.profile_people(target_username,section,page_number);$$;
revoke all on function private.profile_people(text,text,integer),public.profile_people(text,text,integer) from public,anon,authenticated;
grant execute on function private.profile_people(text,text,integer),public.profile_people(text,text,integer) to anon,authenticated;
create function public.search_social_profiles(term text,page_number integer default 0,verified_filter text default 'all') returns jsonb language sql security invoker set search_path='' as $$select private.search_social_profiles(term,page_number,verified_filter);$$;
revoke all on function private.search_social_profiles(text,integer,text),public.search_social_profiles(text,integer,text) from public,anon,authenticated;
grant execute on function private.search_social_profiles(text,integer,text),public.search_social_profiles(text,integer,text) to anon,authenticated;
create function public.review_creator_cards(review_ids uuid[]) returns jsonb language sql security invoker set search_path='' as $$select private.review_creator_cards(review_ids);$$;
revoke all on function private.review_creator_cards(uuid[]),public.review_creator_cards(uuid[]) from public,anon,authenticated;
grant execute on function private.review_creator_cards(uuid[]),public.review_creator_cards(uuid[]) to anon,authenticated;
create function public.social_follow(target_username text,enabled boolean) returns boolean language sql security invoker set search_path='' as $$select private.social_follow(target_username,enabled);$$;
revoke all on function private.social_follow(text,boolean),public.social_follow(text,boolean) from public,anon,authenticated;
grant execute on function private.social_follow(text,boolean),public.social_follow(text,boolean) to authenticated;
create function public.set_creator(target_username text,verified boolean) returns boolean language sql security invoker set search_path='' as $$select private.set_creator(target_username,verified);$$;
revoke all on function private.set_creator(text,boolean),public.set_creator(text,boolean) from public,anon,authenticated;
grant execute on function private.set_creator(text,boolean),public.set_creator(text,boolean) to authenticated;
revoke all on function private.profile_visible(public.member_profiles),private.profile_identity(public.member_profiles),private.lock_profile_username() from public,anon,authenticated;
grant usage on schema private to anon;
commit;
