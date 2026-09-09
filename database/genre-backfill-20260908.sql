-- Verified against TMDB movie 1766322 on 2026-09-08.
-- Run only in the Rewatch project (ohgudqjjbloagcztxviz).
-- Preserve any genres added since this check.
update public.titles
set genres = array['Drama']::text[]
where id = 'movie-1766322'
  and coalesce(cardinality(genres), 0) = 0
returning id, title, genres;
