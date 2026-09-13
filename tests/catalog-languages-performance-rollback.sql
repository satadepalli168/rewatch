-- Run through the project-scoped Supabase SQL tool. Every fixture is rolled back.
begin;
set local statement_timeout='30s';
do $$
declare admin_id uuid; member_id uuid; uid uuid; fixture text:='language-perf-'||gen_random_uuid(); expected text[]; actual text[]; before_policy jsonb; before_rls jsonb; started timestamptz;
begin
 select u.id into strict admin_id from auth.users u join private.app_settings s on lower(u.email)=lower(s.admin_email) limit 1;
 select user_id into strict member_id from private.subscribers where user_id<>admin_id limit 1;
 select to_jsonb(p) into before_policy from private.language_access p;
 select jsonb_agg(to_jsonb(p) order by schemaname,tablename,policyname) into before_rls from pg_policies p;
 if (select prosecdef from pg_proc where oid='public.catalog_languages()'::regprocedure) then raise exception 'RPC became security definer';end if;
 if has_function_privilege('anon','public.catalog_languages()','execute') then raise exception 'anonymous RPC grant changed';end if;
 insert into public.titles(id,title,kind,language,original_language,audio_languages,audio_language_source,source_url,visibility,deleted_at) values
 (fixture||'-public','Language perf public','movie','te','te',array['Telugu','hi','Hindi','xx','und','zxx'],'https://example.com/audio','https://example.com/title','public',null),
 (fixture||'-private','Language perf private','movie','perf-private','perf-private','{}',null,'https://example.com/title','private',null),
 (fixture||'-deleted','Language perf deleted','movie','perf-deleted','perf-deleted','{}',null,'https://example.com/title','public',now()),
 (fixture||'-fallback','Language perf fallback','movie','ta','ta','{}',null,'https://example.com/title','public',null),
 (fixture||'-unknown','Language perf unknown','movie','xx','xx',array['xx'],null,'https://example.com/title','public',null);
 foreach uid in array array[admin_id,member_id] loop
  perform set_config('request.jwt.claim.sub',uid::text,true);execute 'set local role authenticated';
  -- The previous RPC's exact available_audio implementation, evaluated only once
  -- per distinct input tuple to keep this semantic reference practical at scale.
  with inputs as materialized (
   select distinct audio_languages,original_language,language,edition_type from public.titles where deleted_at is null
  ), reference as (
   select distinct l from inputs t cross join lateral unnest(private.available_audio(t.audio_languages,t.original_language,t.language,t.edition_type)) l
   union select language from public.music_catalog where deleted_at is null and nullif(btrim(language),'') is not null
  ) select array_agg(l order by l) into expected from reference;
  select array_agg(l order by l) into actual from public.catalog_languages() l;
  if actual is distinct from expected then raise exception 'catalog result changed for %',uid;end if;
  if 'perf-deleted'=any(actual) then raise exception 'deleted language leaked';end if;
  if ('perf-private'=any(actual)) is distinct from (uid=admin_id) then raise exception 'hidden visibility changed';end if;
  execute 'reset role';
 end loop;
 perform set_config('request.jwt.claim.sub','',true);execute 'set local role anon';
 started:=clock_timestamp();
 begin perform public.catalog_languages();raise exception 'anonymous RPC accepted';exception when insufficient_privilege then null;end;
 execute 'reset role';
 if before_policy is distinct from (select to_jsonb(p) from private.language_access p) then raise exception 'policy changed';end if;
 if before_rls is distinct from (select jsonb_agg(to_jsonb(p) order by schemaname,tablename,policyname) from pg_policies p) then raise exception 'RLS changed';end if;
end;$$;
rollback;
