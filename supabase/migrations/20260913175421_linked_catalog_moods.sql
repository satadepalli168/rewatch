create function public.catalog_moods() returns text[] language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not private.is_member() then raise exception 'Subscriber access required' using errcode='42501';end if;
 return coalesce((select array_agg(distinct btrim(mood) order by btrim(mood)) from public.titles t cross join lateral unnest(t.moods) mood where t.deleted_at is null and t.visibility='public' and btrim(mood)<>'' and private.language_allowed(t.audio_languages,t.original_language,t.language,t.edition_type)),'{}'::text[]);
end;$$;
revoke all on function public.catalog_moods() from public,anon;
grant execute on function public.catalog_moods() to authenticated;
