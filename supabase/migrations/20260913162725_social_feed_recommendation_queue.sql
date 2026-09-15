-- Additive storage only. Existing reviews, notes and catalog metadata are retained.
create table public.discovery_preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 global_filters jsonb not null default '{}', swipe_filters jsonb not null default '{}',
 check(jsonb_typeof(global_filters)='object' and octet_length(global_filters::text)<8192),
 check(jsonb_typeof(swipe_filters)='object' and octet_length(swipe_filters::text)<8192)
);
create table public.recommendation_buffers (
 user_id uuid primary key references auth.users(id) on delete cascade,
 fingerprint text not null check(length(fingerprint)<16000),
 title_ids text[] not null check(cardinality(title_ids)<=60),
 updated_at timestamptz not null default now()
);
alter table public.discovery_preferences enable row level security;
alter table public.recommendation_buffers enable row level security;
create policy own_preferences on public.discovery_preferences to authenticated using(user_id=(select auth.uid()) and (select private.is_member())) with check(user_id=(select auth.uid()) and (select private.is_member()));
create policy own_buffer on public.recommendation_buffers to authenticated using(user_id=(select auth.uid()) and (select private.is_member())) with check(user_id=(select auth.uid()) and (select private.is_member()));
revoke all on public.discovery_preferences,public.recommendation_buffers from anon;
grant select,insert,update,delete on public.discovery_preferences,public.recommendation_buffers to authenticated;

-- This is candidate retrieval, not another recommendation strategy. The shared JS
-- scorer orders these candidates. Keyset pagination eventually visits every title.
create function public.discovery_candidates(selection jsonb default '{}', after_id text default '') returns setof public.titles
language sql stable security invoker set search_path='' as $$
 select t.* from public.titles t
 where (select private.is_member()) and t.id>coalesce(after_id,'') and t.deleted_at is null and t.visibility='public'
 and t.year>=2000 and coalesce(t.release_date,make_date(t.year,1,1))<=current_date
 and (coalesce(selection->>'kind','all') not in ('movie','tv') or t.kind=selection->>'kind')
 and (selection->>'kind' is distinct from 'anime' or (t.language in ('Japanese','ja') and 'Animation'=any(t.genres)))
 and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type,case when coalesce(selection->>'language','') in ('','Any language') then '{}'::text[] else array[selection->>'language'] end)
 and (coalesce(selection->>'genre','') in ('','Any genre') or selection->>'genre'=any(t.genres))
 and not exists(select 1 from public.library l where l.user_id=(select auth.uid()) and l.title_id=t.id and (l.feed_hidden or l.status='never' or l.recommend_after>now()))
 order by t.id limit 400;
$$;
revoke all on function public.discovery_candidates(jsonb,text) from public,anon;
grant execute on function public.discovery_candidates(jsonb,text) to authenticated;

create function private.following_review_feed(page_number integer default 0) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if not private.is_member() or auth.uid() is null then raise exception 'Subscriber access required' using errcode='42501';end if;
 if page_number is null or page_number<0 or page_number>10000 then raise exception 'Invalid page';end if;
 return (select coalesce(jsonb_agg(to_jsonb(posts)),'[]') from (
 select t.id,t.title,t.poster,t.year,p.username,p.display_name,
 l.review,case when p.share_ratings and l.rating>0 then l.rating end rating,
 case when p.share_collection then l.rewatch end rewatch,
 (select max(e.created_at) from public.events e where e.user_id=l.user_id and e.title_id=l.title_id and e.type='journal_update') updated_at
 from public.profile_follows f join public.member_profiles p on p.user_id=f.following_user_id
 join public.library l on l.user_id=p.user_id join public.titles t on t.id=l.title_id
 where f.follower_user_id=auth.uid() and p.share_reviews and private.profile_visible(p)
 and not coalesce(l.journal_removed,false) and nullif(btrim(l.review),'') is not null
 and t.deleted_at is null and t.visibility='public'
 and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type)
 order by updated_at desc nulls last,p.username,t.id limit 20 offset page_number*20
 ) posts);
end;$$;
create function public.following_review_feed(page_number integer default 0) returns jsonb language sql stable security invoker set search_path='' as $$select private.following_review_feed(page_number);$$;
revoke all on function private.following_review_feed(integer),public.following_review_feed(integer) from public,anon;
grant execute on function private.following_review_feed(integer),public.following_review_feed(integer) to authenticated;

create table private.title_mood_votes (
 user_id uuid references auth.users(id) on delete cascade, work_key text, mood text,
 response smallint not null check(response in (0,1)),updated_at timestamptz not null default now(),
 primary key(user_id,work_key,mood)
);
alter table private.title_mood_votes enable row level security;
create table public.title_mood_evidence (
 work_key text,mood text, responses integer not null,median_response numeric not null,
 updated_at timestamptz not null default now(),primary key(work_key,mood)
);
alter table public.title_mood_evidence enable row level security;
create policy member_mood_evidence on public.title_mood_evidence for select to authenticated using((select private.is_member()) and responses>=5);
revoke all on public.title_mood_evidence from public,anon,authenticated;
grant select on public.title_mood_evidence to authenticated;
create function private.record_title_mood_response() returns trigger language plpgsql security definer set search_path='' as $$
declare mood_name text; work text;
begin
 if new.user_id is distinct from auth.uid() or not private.is_member() or new.type not in ('recommendation_helpful','recommendation_skip') then return new;end if;
 mood_name:=new.context->>'mood';
 if mood_name is null or mood_name<>all(array['Relaxed','Happy','Romantic','Emotional','Need a Laugh','Comfort Watch','High Energy','Tired','Thoughtful','Curious','Adrenaline Rush','Want a Scare','Heartwarming','Escape Reality','Nostalgic','Inspire Me','Me Time','Healing','Stressed','Overwhelmed','Something Intense','Feel-Good','Late Night','Need Motivation']) then return new;end if;
 select case when t.tmdb_id is not null then t.kind||':'||t.tmdb_id else t.id end into work from public.titles t where t.id=new.title_id and t.deleted_at is null and t.visibility='public' and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type);
 if work is null then return new;end if;
 -- Serialize one aggregate key; repeated votes replace, never inflate sample size.
 perform pg_advisory_xact_lock(hashtextextended(work||':'||mood_name,0));
 insert into private.title_mood_votes values(new.user_id,work,mood_name,case when new.type='recommendation_helpful' then 1 else 0 end,now())
 on conflict(user_id,work_key,mood) do update set response=excluded.response,updated_at=excluded.updated_at;
 insert into public.title_mood_evidence
 select work,mood_name,count(*),percentile_cont(0.5) within group(order by response),now() from private.title_mood_votes where work_key=work and mood=mood_name
 on conflict(work_key,mood) do update set responses=excluded.responses,median_response=excluded.median_response,updated_at=excluded.updated_at;
 return new;
end;$$;
revoke all on function private.record_title_mood_response() from public,anon,authenticated;
create trigger title_mood_response after insert on public.events for each row execute function private.record_title_mood_response();
