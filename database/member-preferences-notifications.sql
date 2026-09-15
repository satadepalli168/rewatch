create table public.member_preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 languages text[] not null default '{}',
 language_setup_done boolean not null default false,
 notifications_cleared_at timestamptz not null default (now()-interval '30 days')
);
alter table public.member_preferences enable row level security;
revoke all on public.member_preferences from public,anon,authenticated;
grant select,insert,update on public.member_preferences to authenticated;
create policy "Own preferences read" on public.member_preferences for select to authenticated using(user_id=(select auth.uid()));
create policy "Own preferences insert" on public.member_preferences for insert to authenticated with check(user_id=(select auth.uid()) and (select private.is_member()));
create policy "Own preferences update" on public.member_preferences for update to authenticated using(user_id=(select auth.uid()) and (select private.is_member())) with check(user_id=(select auth.uid()) and (select private.is_member()));
create function private.member_notifications() returns jsonb language plpgsql security definer set search_path='' as $$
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
 ) events order by happened_at desc limit 50
 ) n),'[]'::jsonb);
end;$$;
revoke all on function private.member_notifications() from public,anon;
grant execute on function private.member_notifications() to authenticated;
create function public.member_notifications() returns jsonb language sql security invoker set search_path='' as $$select private.member_notifications();$$;
revoke all on function public.member_notifications() from public,anon;
grant execute on function public.member_notifications() to authenticated;
