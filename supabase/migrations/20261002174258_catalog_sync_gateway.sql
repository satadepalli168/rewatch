begin;
create table private.catalog_sync_credentials (
 id boolean primary key default true check(id), token_hash text not null
);
revoke all on private.catalog_sync_credentials from public,anon,authenticated;
-- A dedicated capability: no user tables, arbitrary queries, or service-key disclosure.
create function private.catalog_sync_dispatch(sync_token text,operation text,payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb; run_id uuid;
begin
 if length(coalesce(sync_token,''))<>64 or not exists(
 select 1 from private.catalog_sync_credentials where token_hash=encode(sha256(convert_to(sync_token,'UTF8')),'hex')) then
 raise exception 'Invalid sync authorization' using errcode='42501'; end if;
 case operation
 when 'apply' then result=to_jsonb(public.catalog_sync_apply(payload));
 when 'queue' then select coalesce(jsonb_agg(t),'[]') into result from public.catalog_sync_queue(least(coalesce((payload->>'limit')::int,2000),2000)) t;
 when 'upcoming' then
 select coalesce(jsonb_agg(t),'[]') into result from (
 select id,tmdb_id,kind from public.titles where deleted_at is null and tmdb_id is not null
 and release_date between (payload->>'start')::date and (payload->>'end')::date
 order by id limit 1000) t;
 when 'attempt' then
 insert into public.catalog_sync_state(title_id,attempted_at,last_error)
 select id,now(),left(payload->>'error',250) from public.titles where id=payload->>'id' and deleted_at is null
 on conflict(title_id) do update set attempted_at=excluded.attempted_at,last_error=excluded.last_error;
 result='true';
 when 'start' then
 update public.catalog_sync_runs set status='failed',finished_at=now(),errors='["Runner stopped before completion"]'
 where status='running' and started_at<now()-interval '1 hour';
 delete from public.catalog_sync_runs where started_at<now()-interval '90 days';
 insert into public.catalog_sync_runs(run_url) values(left(payload->>'url',250)) returning id into run_id;
 result=to_jsonb(run_id);
 when 'finish' then
 update public.catalog_sync_runs set status=payload->>'status',finished_at=now(),summary=payload->'summary',errors=payload->'errors'
 where id=(payload->>'id')::uuid and status='running';result='true';
 else raise exception 'Unsupported catalog operation';
 end case;
 return result;
end;$$;
revoke all on function private.catalog_sync_dispatch(text,text,jsonb) from public;
grant usage on schema private to anon,authenticated;
grant execute on function private.catalog_sync_dispatch(text,text,jsonb) to anon,authenticated;
create function public.catalog_sync_gateway(sync_token text,operation text,payload jsonb default '{}')
returns jsonb language sql security invoker set search_path='' as $$
 select private.catalog_sync_dispatch(sync_token,operation,payload)
$$;
revoke all on function public.catalog_sync_gateway(text,text,jsonb) from public;
grant execute on function public.catalog_sync_gateway(text,text,jsonb) to anon,authenticated;
commit;
