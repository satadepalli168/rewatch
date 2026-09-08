-- Apply to Rewatch before deploying the fractional-rating UI.
begin;
alter table public.library drop constraint if exists library_rating_check;
alter table public.library alter column rating type numeric using rating::numeric;
alter table public.library add constraint library_rating_check
 check (rating between 0.25 and 5 and mod(rating * 4, 1) = 0);
alter table public.public_reviews drop constraint if exists public_reviews_rating_check;
alter table public.public_reviews alter column rating type numeric using rating::numeric;
alter table public.public_reviews add constraint public_reviews_rating_check
 check (rating between 0.25 and 5 and mod(rating * 4, 1) = 0);
commit;
