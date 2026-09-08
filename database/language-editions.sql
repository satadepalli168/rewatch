alter table public.titles
 add column if not exists original_language text,
 add column if not exists edition_type text not null default 'original' check(edition_type in ('original','dubbed')),
 add column if not exists edition_source text,
 add column if not exists audio_languages text[] not null default '{}',
 add column if not exists spoken_languages text[] not null default '{}';
alter table public.titles drop constraint if exists titles_kind_tmdb_id_key;
create unique index if not exists titles_tmdb_language on public.titles(kind,tmdb_id,language);
