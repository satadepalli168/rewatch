alter table public.library drop constraint if exists library_status_check;
alter table public.library add constraint library_status_check check(status in ('watchlist','watching','watched','never','unwatched'));
