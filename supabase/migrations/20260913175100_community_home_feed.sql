create or replace function private.following_review_feed(page_number integer default 0) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if not private.is_member() or auth.uid() is null then raise exception 'Subscriber access required' using errcode='42501';end if;
 if page_number is null or page_number<0 or page_number>10000 then raise exception 'Invalid page';end if;
 return (select coalesce(jsonb_agg(to_jsonb(posts) order by updated_at desc nulls last,username,id),'[]') from (
 select t.id,t.title,t.poster,t.year,t.language,t.original_language,t.audio_languages,t.edition_type,t.genres,t.kind,t.providers,p.username,p.display_name,
 l.user_id=auth.uid() as own,
 l.review,case when (p.user_id=auth.uid() or p.share_ratings) and l.rating>0 then l.rating end rating,
 case when p.user_id=auth.uid() or p.share_collection then l.rewatch end rewatch,
 l.review_updated_at updated_at
 from public.library l join public.member_profiles p on p.user_id=l.user_id join public.titles t on t.id=l.title_id
 where (l.user_id=auth.uid() or (p.share_reviews and private.profile_visible(p) and (p.public_profile or p.discoverable or exists(select 1 from public.profile_follows f where f.follower_user_id=auth.uid() and f.following_user_id=p.user_id))))
 and not coalesce(l.journal_removed,false) and nullif(btrim(l.review),'') is not null
 and t.deleted_at is null and t.visibility='public'
 and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type)
 order by updated_at desc nulls last,p.username,t.id limit 20 offset page_number*20
 ) posts);
end;$$;
