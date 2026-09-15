create or replace function public.catalog_languages() returns setof text language sql stable security invoker set search_path='' as $$
 select language from public.titles where deleted_at is null and visibility='public' and nullif(btrim(language),'') is not null
 union
 select language from public.music_catalog where deleted_at is null and nullif(btrim(language),'') is not null
 order by 1;
$$;
revoke all on function public.catalog_languages() from public,anon;
grant execute on function public.catalog_languages() to authenticated;
