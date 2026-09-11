-- Applied to Rewatch via migration verified_imdb_catalog_ratings.
alter table public.titles add column if not exists imdb_id text,
 add column if not exists imdb_rating numeric(3,1),
 add column if not exists imdb_votes integer,
 add column if not exists imdb_checked_at timestamptz;
-- Production constraint: titles_imdb_rating_range (1 through 10, nullable).
-- Ratings: https://datasets.imdbws.com/title.ratings.tsv.gz
-- IDs and missing release dates: TMDB, matched on kind + tmdb_id.
