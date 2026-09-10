-- Public title reviews use the owner's explicit review-sharing preference.
begin;
grant usage on schema private to anon,authenticated;
create or replace function private.list_title_member_reviews(target_title text,page_number integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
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
 and nullif(btrim(l.review),'') is not null and t.deleted_at is null and t.visibility='public'
 order by l.user_id limit 20 offset page_number*20
 ) r),'[]'::jsonb);
end;$$;
revoke all on function private.list_title_member_reviews(text,integer) from public;
grant execute on function private.list_title_member_reviews(text,integer) to anon,authenticated;
create or replace function public.list_title_member_reviews(target_title text,page_number integer default 0)
returns jsonb language sql stable security invoker set search_path='' as $$select private.list_title_member_reviews(target_title,page_number);$$;
revoke all on function public.list_title_member_reviews(text,integer) from public;
grant execute on function public.list_title_member_reviews(text,integer) to anon,authenticated;
commit;
