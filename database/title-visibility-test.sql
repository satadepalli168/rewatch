-- Each assertion runs against a temporary change, rolled back at the end.
begin;
update public.titles set visibility='private' where id='movie-1494621';
set local role anon;
do $$ begin
 if exists(select 1 from public.titles where id='movie-1494621') then raise exception 'Private title exposed'; end if;
 if not exists(select 1 from public.titles where id='movie-920708') then raise exception 'Public title inaccessible'; end if;
end $$;
reset role;
rollback;
