-- Explicitly authorized permanent removal, with private recovery records.
begin;
create table if not exists private.pre2000_recovery(source_table text not null,record jsonb not null,saved_at timestamptz not null default now());
alter table private.pre2000_recovery enable row level security;
revoke all on private.pre2000_recovery from public,anon,authenticated;
create temporary table removal_ids on commit drop as
select id from public.titles where coalesce(release_date,make_date(year,1,1))<date '2000-01-01'
and not exists(select 1 from unnest(studios) s where lower(s) ~ '\m(disney|marvel|lucasfilm)\M');
insert into private.pre2000_recovery(source_table,record) select 'titles',to_jsonb(t) from public.titles t join removal_ids r using(id);
do $$ declare relation record;begin
 for relation in select distinct conrelid::regclass as tab from pg_constraint where confrelid='public.titles'::regclass loop
 execute format('insert into private.pre2000_recovery(source_table,record) select %L,to_jsonb(t) from %s t join removal_ids r on r.id=t.title_id',relation.tab::text,relation.tab);
 end loop;
end;$$;
delete from public.titles where id in(select id from removal_ids);
commit;
