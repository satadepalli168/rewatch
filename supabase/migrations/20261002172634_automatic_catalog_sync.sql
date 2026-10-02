-- Server-only sync bookkeeping. No user data is read or modified by these functions.
begin;
create table public.catalog_sync_runs (
 id uuid primary key default gen_random_uuid(), started_at timestamptz not null default now(),
 finished_at timestamptz, status text not null default 'running' check(status in ('running','success','partial','failed')),
 run_url text, summary jsonb not null default '{}', errors jsonb not null default '[]'
);
create table public.catalog_sync_state (
 title_id text primary key references public.titles(id) on delete cascade,
 attempted_at timestamptz, succeeded_at timestamptz,
 provider_snapshot jsonb, release_snapshot date,
 providers_locked boolean not null default false,
 release_locked boolean not null default true,
 last_error text
);
alter table public.catalog_sync_runs enable row level security;
alter table public.catalog_sync_state enable row level security;
revoke all on public.catalog_sync_runs,public.catalog_sync_state from anon,authenticated;
grant all on public.catalog_sync_runs,public.catalog_sync_state to service_role;

-- Changes outside the sync RPC lock the edited fields, including SQL-editor edits.
-- Existing release dates are conservatively treated as curated. Artwork and other
-- metadata are NEVER updated by the hourly job on existing titles.
create function private.catalog_sync_protect_edits() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if current_setting('rewatch.catalog_sync',true) is distinct from 'active' then
  if old.providers is distinct from new.providers or old.release_date is distinct from new.release_date then
   insert into public.catalog_sync_state(title_id,providers_locked,release_locked)
   values(new.id,old.providers is distinct from new.providers,true)
   on conflict(title_id) do update set
    providers_locked=catalog_sync_state.providers_locked or (old.providers is distinct from new.providers),
    release_locked=catalog_sync_state.release_locked or (old.release_date is distinct from new.release_date);
  end if;
 end if;
 return new;
end;$$;
revoke all on function private.catalog_sync_protect_edits() from public,anon,authenticated;
create trigger catalog_sync_protect_edits after update of providers,release_date on public.titles
 for each row execute function private.catalog_sync_protect_edits();

create function public.catalog_sync_queue(batch_size integer default 2000)
returns table(id text,tmdb_id integer,kind text) language sql security invoker set search_path='' as $$
 select t.id,t.tmdb_id,t.kind from public.titles t
 left join public.catalog_sync_state s on s.title_id=t.id
 where t.deleted_at is null and t.tmdb_id is not null and t.kind in ('movie','tv')
 and (s.attempted_at is null or s.attempted_at<now()-interval '24 hours')
 order by s.attempted_at asc nulls first,t.id limit least(greatest(batch_size,1),3000)
$$;
revoke all on function public.catalog_sync_queue(integer) from public,anon,authenticated;
grant execute on function public.catalog_sync_queue(integer) to service_role;

create function public.catalog_sync_apply(entry jsonb) returns text
language plpgsql security invoker set search_path='' as $$
declare incoming public.titles; existing public.titles; state public.catalog_sync_state; outcome text;
begin
 incoming=jsonb_populate_record(null::public.titles,entry);
 if incoming.kind not in ('movie','tv') or incoming.tmdb_id is null or
 jsonb_typeof(entry->'providers') is distinct from 'object' then raise exception 'Invalid catalog sync entry'; end if;
 -- Serialize same-title attempts; concurrent admin updates are protected by row locks.
 perform pg_advisory_xact_lock(hashtextextended(incoming.id,0));
 select * into existing from public.titles where id=incoming.id for update;
 if not found then
  if incoming.id<>incoming.kind||'-'||incoming.tmdb_id::text then raise exception 'Invalid new ID'; end if;
  -- Alternate IDs for an existing TMDB work (and archived titles) must not be resurrected.
  if exists(select 1 from public.titles where kind=incoming.kind and tmdb_id=incoming.tmdb_id) then return 'skipped'; end if;
  if incoming.release_date is null or incoming.release_date<date '2000-01-01' then return 'skipped'; end if;
  insert into public.titles(id,tmdb_id,kind,title,year,release_date,language,original_language,edition_type,audio_languages,spoken_languages,runtime,genres,moods,director,"cast",poster,backdrop,overview,source_url,providers,videos,imported_at)
  values(incoming.id,incoming.tmdb_id,incoming.kind,incoming.title,incoming.year,incoming.release_date,incoming.language,incoming.original_language,'original',incoming.audio_languages,incoming.spoken_languages,incoming.runtime,incoming.genres,'{}',coalesce(incoming.director,''),incoming."cast",incoming.poster,incoming.backdrop,coalesce(incoming.overview,''),incoming.source_url,incoming.providers,coalesce(incoming.videos,'[]'),now());
  insert into public.catalog_sync_state(title_id,attempted_at,succeeded_at,provider_snapshot,release_snapshot,release_locked)
  values(incoming.id,now(),now(),incoming.providers,incoming.release_date,false);
  return 'inserted';
 end if;
 if existing.tmdb_id is distinct from incoming.tmdb_id or existing.kind is distinct from incoming.kind then raise exception 'Source mismatch'; end if;
 if existing.deleted_at is not null then return 'archived'; end if;
 insert into public.catalog_sync_state(title_id,providers_locked,release_locked)
 values(existing.id,existing.source_url not like 'https://www.themoviedb.org/%',existing.release_date is not null)
 on conflict do nothing;
 select * into state from public.catalog_sync_state where title_id=existing.id for update;
 perform set_config('rewatch.catalog_sync','active',true);
 update public.titles set
  providers=case when state.providers_locked then existing.providers else incoming.providers end,
  release_date=case when state.release_locked then existing.release_date else incoming.release_date end,
  year=case when state.release_locked or incoming.release_date is null then existing.year else extract(year from incoming.release_date)::integer end
 where id=existing.id;
 perform set_config('rewatch.catalog_sync','inactive',true);
 update public.catalog_sync_state set attempted_at=now(),succeeded_at=now(),last_error=null,
 provider_snapshot=incoming.providers,release_snapshot=incoming.release_date where title_id=existing.id;
 return 'refreshed';
end;$$;
revoke all on function public.catalog_sync_apply(jsonb) from public,anon,authenticated;
grant execute on function public.catalog_sync_apply(jsonb) to service_role;
create index catalog_sync_stale on public.catalog_sync_state(attempted_at,title_id);
create index catalog_sync_run_time on public.catalog_sync_runs(started_at desc);
commit;
