-- Deduplicate visible raw audio values before canonicalization. No row/policy rewrite.
-- SECURITY INVOKER retains title/music RLS and existing function EXECUTE grants.
create or replace function public.catalog_languages()
returns setof text language sql stable security invoker set search_path='' as $$
 with raw_audio as materialized (
  select distinct a.value
  from public.titles t
  cross join lateral unnest(case when cardinality(t.audio_languages)>0 then t.audio_languages
   else array[coalesce(nullif(t.original_language,''),case when t.edition_type is distinct from 'dubbed' then t.language end)] end) a(value)
  where t.deleted_at is null
 ), normalized as materialized (
  select private.language_key(value) value from raw_audio
 )
 select value from normalized where value is not null and value not in ('','unknown','xx','und','zxx')
 union
 select language from public.music_catalog where deleted_at is null and nullif(btrim(language),'') is not null
 order by 1;
$$;
