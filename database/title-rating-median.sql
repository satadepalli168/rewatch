create or replace function public.title_rating_median(target_title text) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('median',percentile_cont(0.5) within group(order by l.rating),'count',count(*))
 from public.library l join public.member_profiles p on p.user_id=l.user_id join public.titles t on t.id=l.title_id
 where l.title_id=target_title and l.status='watched' and l.rating between 0.25 and 5 and p.share_ratings and not coalesce(l.journal_removed,false) and t.visibility='public' and t.deleted_at is null;
$$;
revoke all on function public.title_rating_median(text) from public;
grant execute on function public.title_rating_median(text) to anon,authenticated;
