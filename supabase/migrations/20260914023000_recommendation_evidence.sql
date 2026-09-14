-- Recommendation evidence layer. Raw reviews, journal notes, email addresses and
-- moment text are deliberately excluded. Signal rows expire after 180 days.
create extension if not exists vector with schema extensions;

create table private.recommendation_signals (
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 session_id uuid not null,
 request_id uuid,
 title_id text references public.titles(id) on delete cascade,
 event_type text not null check(event_type in ('request','impression','swipe_interested','swipe_not_interested','watchlist','rewatch','rating','skip','dwell','follow','share','session_mood')),
 position smallint check(position is null or position between 0 and 500),
 value numeric,
 context jsonb not null default '{}' check(jsonb_typeof(context)='object' and octet_length(context::text)<=2048),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '180 days'
);
create index recommendation_signals_user_time_idx on private.recommendation_signals(user_id,created_at desc);
create index recommendation_signals_title_time_idx on private.recommendation_signals(title_id,created_at desc) where title_id is not null;
create index recommendation_signals_session_idx on private.recommendation_signals(session_id,created_at);
alter table private.recommendation_signals enable row level security;
revoke all on private.recommendation_signals from public,anon,authenticated;

create function private.record_recommendation_signal(signal jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare event_name text;session_value uuid;title_value text;safe_context jsonb;
begin
 if auth.uid() is null or not private.is_member() then raise exception 'Subscriber access required' using errcode='42501';end if;
 event_name:=signal->>'event_type';session_value:=(signal->>'session_id')::uuid;title_value:=nullif(signal->>'title_id','');
 if event_name is null or event_name<>all(array['request','impression','swipe_interested','swipe_not_interested','watchlist','rewatch','rating','skip','dwell','follow','share','session_mood']) then raise exception 'Unsupported recommendation signal';end if;
 if title_value is not null and not exists(select 1 from public.titles where id=title_value and deleted_at is null) then raise exception 'Unknown title';end if;
 safe_context:=jsonb_strip_nulls(jsonb_build_object('placement',signal->'context'->>'placement','mood',signal->'context'->>'mood','genre',signal->'context'->>'genre','language',signal->'context'->>'language','kind',signal->'context'->>'kind','company',signal->'context'->>'company','region',signal->'context'->>'region','model_version',signal->'context'->>'model_version','cache_hit',signal->'context'->'cache_hit','latency_ms',signal->'context'->'latency_ms'));
 insert into private.recommendation_signals(user_id,session_id,request_id,title_id,event_type,position,value,context)
 values(auth.uid(),session_value,nullif(signal->>'request_id','')::uuid,title_value,event_name,nullif(signal->>'position','')::smallint,nullif(signal->>'value','')::numeric,safe_context);
end;$$;
create function public.record_recommendation_signal(signal jsonb) returns void language sql security invoker set search_path='' as $$select private.record_recommendation_signal(signal);$$;
revoke all on function private.record_recommendation_signal(jsonb),public.record_recommendation_signal(jsonb) from public,anon;
grant execute on function private.record_recommendation_signal(jsonb),public.record_recommendation_signal(jsonb) to authenticated;

create table private.recommendation_models (
 model_version text primary key,
 layer text not null check(layer in ('baseline','retrieval','ranking','reranking','genai')),
 status text not null check(status in ('shadow','candidate','active','retired')),
 config jsonb not null default '{}',created_at timestamptz not null default now(),activated_at timestamptz
);
insert into private.recommendation_models(model_version,layer,status,config) values
 ('content-v1','baseline','active','{"algorithm":"content+popularity","rollback":"popularity-v1"}'),
 ('popularity-v1','baseline','candidate','{"algorithm":"bayesian popularity"}'),
 ('two-tower-v1','retrieval','shadow','{"dimensions":64,"index":"hnsw","distance":"cosine"}'),
 ('ranker-v1','ranking','shadow','{"gate":"offline NDCG and leakage checks"}'),
 ('diversity-v1','reranking','active','{"suppression":"seen, hidden, unavailable","diversity_pool":80}'),
 ('mood-parser-v1','genai','shadow','{"gate":"intent and grounding eval"}')
on conflict(model_version) do nothing;

create table private.user_recommendation_embeddings (
 user_id uuid references auth.users(id) on delete cascade,model_version text references private.recommendation_models(model_version),embedding extensions.vector(64) not null,updated_at timestamptz not null default now(),primary key(user_id,model_version)
);
create table private.title_recommendation_embeddings (
 title_id text references public.titles(id) on delete cascade,model_version text references private.recommendation_models(model_version),embedding extensions.vector(64) not null,updated_at timestamptz not null default now(),primary key(title_id,model_version)
);
create index title_embedding_hnsw_idx on private.title_recommendation_embeddings using hnsw (embedding extensions.vector_cosine_ops) with (m=16,ef_construction=64);
alter table private.recommendation_models enable row level security;
alter table private.user_recommendation_embeddings enable row level security;
alter table private.title_recommendation_embeddings enable row level security;
revoke all on private.recommendation_models,private.user_recommendation_embeddings,private.title_recommendation_embeddings from public,anon,authenticated;

create table private.recommendation_metric_snapshots (
 id bigint generated always as identity primary key,model_version text references private.recommendation_models(model_version),dataset_version text not null,metrics jsonb not null,created_at timestamptz not null default now(),check(octet_length(metrics::text)<=16384)
);
alter table private.recommendation_metric_snapshots enable row level security;
revoke all on private.recommendation_metric_snapshots from public,anon,authenticated;

create function private.admin_recommendation_evidence() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not private.is_admin() then raise exception 'Admin access required' using errcode='42501';end if;
 select jsonb_build_object(
  'active_model',(select model_version from private.recommendation_models where status='active' and layer='baseline' order by activated_at desc nulls last limit 1),
  'metrics',jsonb_build_object(
   'impressions',count(*) filter(where event_type='impression'),
   'users',count(distinct user_id),
   'interested_rate',round(100.0*count(*) filter(where event_type='swipe_interested')/nullif(count(*) filter(where event_type='impression'),0),2),
   'save_rate',round(100.0*count(*) filter(where event_type='watchlist')/nullif(count(*) filter(where event_type='impression'),0),2)),
  'operations',jsonb_build_object(
   'p95_ms',percentile_cont(.95) within group(order by (context->>'latency_ms')::numeric) filter(where event_type='request' and context?'latency_ms'),
   'cache_hit_rate',round(100.0*count(*) filter(where context->>'cache_hit'='true')/nullif(count(*) filter(where context?'cache_hit'),0),2))
 ) into result from private.recommendation_signals where created_at>=now()-interval '30 days';
 return result;
end;$$;
create function public.admin_recommendation_evidence() returns jsonb language sql stable security invoker set search_path='' as $$select private.admin_recommendation_evidence();$$;
revoke all on function private.admin_recommendation_evidence(),public.admin_recommendation_evidence() from public,anon;
grant execute on function private.admin_recommendation_evidence(),public.admin_recommendation_evidence() to authenticated;

create function private.purge_expired_recommendation_signals() returns bigint language plpgsql security definer set search_path='' as $$declare removed bigint;begin delete from private.recommendation_signals where expires_at<now();get diagnostics removed=row_count;return removed;end;$$;
revoke all on function private.purge_expired_recommendation_signals() from public,anon,authenticated;
