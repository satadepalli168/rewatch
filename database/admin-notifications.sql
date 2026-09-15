create table if not exists private.review_notification_events (
 user_id uuid not null references auth.users(id) on delete cascade,
 title_id text not null,
 happened_at timestamptz not null default now(),
 primary key(user_id,title_id)
);
alter table private.review_notification_events enable row level security;
revoke all on private.review_notification_events from public,anon,authenticated;
create or replace function private.capture_review_notification() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if nullif(trim(new.review),'') is not null then
  if TG_OP='INSERT' then
   insert into private.review_notification_events(user_id,title_id) values(new.user_id,new.title_id) on conflict(user_id,title_id) do update set happened_at=now();
  elsif new.review is distinct from old.review then
   insert into private.review_notification_events(user_id,title_id) values(new.user_id,new.title_id) on conflict(user_id,title_id) do update set happened_at=now();
  end if;
 end if;
 return new;
end;$$;
revoke all on function private.capture_review_notification() from public,anon,authenticated;
drop trigger if exists review_notification on public.library;
create trigger review_notification after insert or update of review on public.library for each row execute function private.capture_review_notification();
drop trigger if exists review_notification on public.public_reviews;
create trigger review_notification after insert or update of review on public.public_reviews for each row execute function private.capture_review_notification();
create or replace function private.member_notifications() returns jsonb language plpgsql security definer set search_path='' as $$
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
 from public.titles t where t.visibility='public' and t.deleted_at is null and t.release_date between current_date and current_date+7 and (coalesce(cardinality(langs),0)=0 or t.language=any(langs)) and t.release_date::timestamptz-interval '7 days'>coalesce(cleared,now()-interval '30 days')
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
end;$$;
