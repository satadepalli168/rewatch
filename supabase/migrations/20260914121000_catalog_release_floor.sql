-- Archive excluded titles: preserve journals, reviews and foreign keys.
begin;
create function private.legacy_studio_allowed(studio_names text[]) returns boolean language sql immutable set search_path='' as $$
 select exists(select 1 from unnest(studio_names) s where lower(s) ~ '\m(disney|marvel|lucasfilm)\M');
$$;
revoke all on function private.legacy_studio_allowed(text[]) from public,anon,authenticated;
create table private.catalog_floor_archive(title_id text primary key, archived_at timestamptz not null default now());
insert into private.catalog_floor_archive(title_id)
 select id from public.titles where deleted_at is null and coalesce(release_date,make_date(year,1,1)) < date '2000-01-01' and not private.legacy_studio_allowed(studios);
update public.titles set deleted_at=now() where id in(select title_id from private.catalog_floor_archive);
create function private.enforce_catalog_release_floor() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.deleted_at is null and coalesce(new.release_date,make_date(new.year,1,1)) < date '2000-01-01' and not private.legacy_studio_allowed(new.studios) then
  new.deleted_at:=now();
  insert into private.catalog_floor_archive(title_id) values(new.id) on conflict do nothing;
 end if;
 return new;
end;$$;
revoke all on function private.enforce_catalog_release_floor() from public,anon,authenticated;
create trigger enforce_catalog_release_floor before insert or update of year,release_date,studios,deleted_at on public.titles for each row execute function private.enforce_catalog_release_floor();
-- Preserve any deployed candidate rules while allowing the retained studio exceptions.
do $$
declare definition text;
begin
 definition:=pg_get_functiondef('public.discovery_candidates(jsonb,text)'::regprocedure);
 definition:=regexp_replace(definition,'t\.year\s*>=\s*2000','true','g');
 execute definition;
end;$$;
commit;
