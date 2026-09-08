-- Consolidated admin directory. Subscriber data remains keyed by auth.users.id.
begin;
create function private.google_subscriber_directory() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not private.is_admin() then raise exception 'Admin access required'; end if;
 return coalesce((
 with accounts as (
 select u.id as user_id,lower(u.email) as email,
 coalesce(u.raw_user_meta_data->>'full_name',u.raw_user_meta_data->>'name','') as name,
 case when lower(u.email)=settings.admin_email then 'Admin + Subscriber' else 'Subscriber' end as role,
 case when lower(u.email)=settings.admin_email or s.user_id is not null then 'Joined' else 'Awaiting admission' end as status,
 t.email is not null as testing,coalesce(s.admitted_at,u.created_at) as added_at,u.last_sign_in_at
 from auth.users u cross join private.app_settings settings
 left join private.subscribers s on s.user_id=u.id
 left join private.test_subscribers t on t.email=lower(u.email)
 where exists(select 1 from auth.identities i where i.user_id=u.id and i.provider='google')
 and (lower(u.email)=settings.admin_email or s.user_id is not null or t.email is not null)
 union all
 select null::uuid,t.email,''::text,'Subscriber','Pending first login',true,t.added_at,null::timestamptz
 from private.test_subscribers t where not exists(select 1 from auth.users u where lower(u.email)=t.email and exists(select 1 from auth.identities i where i.user_id=u.id and i.provider='google'))
 ) select jsonb_agg(to_jsonb(d) order by d.role,d.email) from (
 select a.*,
 (select count(*) from public.library l where l.user_id=a.user_id) as journal_count,
 (select count(*) from public.library r where r.user_id=a.user_id and nullif(btrim(r.review),'') is not null) as review_count,
 (select count(*) from public.events e where e.user_id=a.user_id) as activity_count
 from accounts a) d
 ),'[]'::jsonb);
end;$$;
revoke all on function private.google_subscriber_directory() from public,anon;
grant execute on function private.google_subscriber_directory() to authenticated;
create function public.google_subscriber_directory() returns jsonb language sql stable security invoker set search_path='' as $$select private.google_subscriber_directory();$$;
revoke all on function public.google_subscriber_directory() from public,anon;
grant execute on function public.google_subscriber_directory() to authenticated;
commit;
