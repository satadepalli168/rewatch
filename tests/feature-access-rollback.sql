-- Run ONLY as a rollback transaction through the scoped Rewatch MCP.
begin;
do $$
declare
 admin_id uuid:=gen_random_uuid(); tester_id uuid:=gen_random_uuid(); member_id uuid:=gen_random_uuid(); stranger_id uuid:=gen_random_uuid();
 uid uuid; role_name text; expected boolean; title text; payload jsonb; n integer; identities_before bigint; notes jsonb:='{"notes":"retained fixture writing"}';
begin
 select count(*) into identities_before from auth.users;
 select id into title from public.titles where visibility='public' and deleted_at is null limit 1;
 insert into auth.users(id,email,email_confirmed_at) values
 (admin_id,admin_id||'@gmail.com',now()),(tester_id,tester_id||'@fixture.invalid',now()),(member_id,member_id||'@fixture.invalid',now()),(stranger_id,stranger_id||'@fixture.invalid',now());
 insert into auth.identities(id,user_id,provider_id,provider,identity_data) select gen_random_uuid(),id,id::text,'google',jsonb_build_object('sub',id::text,'email',email) from auth.users where id=any(array[admin_id,tester_id,member_id,stranger_id]);
 insert into private.subscribers(user_id) values(tester_id),(member_id);
 insert into private.test_subscribers(email,added_by) values(tester_id||'@fixture.invalid',admin_id);
 update private.app_settings set admin_email=admin_id||'@gmail.com' where id;
 insert into public.member_profiles(user_id,display_name,username,discoverable,public_profile,share_ratings,share_reviews,share_collection) values
 (member_id,'Fixture private','fixture_'||substr(replace(member_id::text,'-',''),1,16),false,false,false,false,false),
 (tester_id,'Fixture tester','fixture_'||substr(replace(tester_id::text,'-',''),1,16),false,false,false,false,false);
 insert into public.profile_follows(follower_user_id,following_user_id) values(member_id,tester_id);
 foreach uid in array array[admin_id,tester_id,member_id,stranger_id] loop
  perform set_config('request.jwt.claim.sub',uid::text,true);
  execute 'set local role authenticated';
  begin perform public.require_feature_access('storyboard');raise exception 'default storyboard unexpectedly allowed';exception when insufficient_privilege then null;end;
  begin perform public.require_feature_access('cuts');raise exception 'default cuts unexpectedly allowed';exception when insufficient_privilege then null;end;
  if uid<>admin_id then
   begin perform public.set_feature_access('cuts',array['admin'],array[]::uuid[]);raise exception 'non-admin changed policy';exception when insufficient_privilege then null;end;
   begin perform public.admin_feature_access();raise exception 'non-admin read policy';exception when insufficient_privilege then null;end;
  end if;
  execute 'reset role';
 end loop;
 -- Full selectable-role matrix; membership and admin are never inferred from a feature grant.
 foreach role_name in array array['admin','tester','subscriber'] loop
  update private.feature_access set roles=array[role_name],users='{}' where feature_key='cuts';
  foreach uid in array array[admin_id,tester_id,member_id,stranger_id] loop
   perform set_config('request.jwt.claim.sub',uid::text,true);
   expected:=(role_name='admin' and uid=admin_id) or (role_name='tester' and uid=tester_id) or (role_name='subscriber' and uid=any(array[tester_id,member_id]));
   execute 'set local role authenticated';
   begin perform public.require_feature_access('cuts');if not expected then raise exception 'role matrix overgrant';end if;
   exception when insufficient_privilege then if expected then raise exception 'role matrix undergrant';end if;end;
   execute 'reset role';
  end loop;
 end loop;
 update private.feature_access set roles='{}',users='{}';
 perform set_config('request.jwt.claim.sub',admin_id::text,true);
 execute 'set local role authenticated';
 perform public.set_test_subscriber(tester_id||'@fixture.invalid',true);
 perform public.set_feature_access('storyboard',array['subscriber'],array[]::uuid[]);
 perform public.set_feature_access('cuts',array['tester'],array[]::uuid[]);
 execute 'reset role';
 perform set_config('request.jwt.claim.sub',tester_id::text,true);
 execute 'set local role authenticated';
 payload:=public.get_app_access();
 if payload->>'role'<>'tester' or not (payload->>'allowed')::boolean then raise exception 'tester is not additive subscriber';end if;
 perform public.require_feature_access('storyboard');perform public.require_feature_access('cuts');
 begin perform public.admin_summary();raise exception 'tester became admin';exception when raise_exception then if sqlerrm='tester became admin' then raise;end if;end;
 execute 'reset role';
 perform set_config('request.jwt.claim.sub',member_id::text,true);
 execute 'set local role authenticated';
 perform public.require_feature_access('storyboard');
 begin perform public.require_feature_access('cuts');raise exception 'subscriber got tester access';exception when insufficient_privilege then null;end;
 insert into public.library(user_id,title_id,status,storyboard) values(member_id,title,'watched',notes);
 execute 'reset role';
 perform set_config('request.jwt.claim.sub',admin_id::text,true);
 execute 'set local role authenticated';
 perform public.set_feature_access('cuts',array[]::text[],array[member_id]);
 perform public.set_feature_access('storyboard',array[]::text[],array[]::uuid[]);
 execute 'reset role';
 perform set_config('request.jwt.claim.sub',member_id::text,true);
 execute 'set local role authenticated';
 perform public.require_feature_access('cuts');
 update public.library set director_cuts='[{"id":"scene","type":"Scene","note":"retained"}]' where user_id=member_id and title_id=title;
 execute 'reset role';
 perform set_config('request.jwt.claim.sub',admin_id::text,true);
 execute 'set local role authenticated';
 perform public.set_feature_access('cuts',array[]::text[],array[]::uuid[]);
 execute 'reset role';
 perform set_config('request.jwt.claim.sub',member_id::text,true);
 -- Forging UI preview metadata does not confer any privilege.
 perform set_config('request.jwt.claims',jsonb_build_object('sub',member_id,'role','authenticated','previewRole','admin','user_metadata',jsonb_build_object('role','admin'))::text,true);
 execute 'set local role authenticated';
 begin perform public.require_feature_access('cuts');raise exception 'preview granted access';exception when insufficient_privilege then null;end;
 update public.library set rating=4,review='ordinary review',status='watched',director_cuts=director_cuts||'[{"id":"song","type":"Song","title":"Allowed song"},{"id":"album","type":"Album","title":"Allowed album"}]'::jsonb where user_id=member_id and title_id=title;
 insert into public.library select * from public.library where user_id=member_id and title_id=title on conflict(user_id,title_id) do update set rating=excluded.rating;
 if (select storyboard from public.library where user_id=member_id and title_id=title)<>notes then raise exception 'ordinary save lost writing';end if;
 begin update public.library set storyboard=null where user_id=member_id and title_id=title;raise exception 'disabled storyboard mutation accepted';exception when insufficient_privilege then null;end;
 begin update public.library set director_cuts='[]' where user_id=member_id and title_id=title;raise exception 'disabled cut removal accepted';exception when insufficient_privilege then null;end;
 begin delete from public.library where user_id=member_id and title_id=title;raise exception 'disabled writing delete accepted';exception when insufficient_privilege then null;end;
 execute 'reset role';
 perform set_config('request.jwt.claim.sub',tester_id::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',tester_id,'role','authenticated')::text,true);
 execute 'set local role authenticated';
 select count(*) into n from public.library where user_id=member_id;
 if n<>0 then raise exception 'cross-owner library read leak';end if;
 update public.library set rating=1 where user_id=member_id;
 get diagnostics n=row_count;if n<>0 then raise exception 'cross-owner update allowed';end if;
 payload:=public.private_profile_preview('fixture_'||substr(replace(member_id::text,'-',''),1,16));
 if payload is null or payload ? 'following_people' then raise exception 'private preview graph leak';end if;
 if public.profile_people('fixture_'||substr(replace(member_id::text,'-',''),1,16),'following',0) is not null then raise exception 'private direct following route leak';end if;
 execute 'reset role';
 perform set_config('request.jwt.claim.sub','',true);perform set_config('request.jwt.claims','{}',true);
 execute 'set local role anon';
 begin perform public.require_feature_access('cuts');raise exception 'anonymous feature access';exception when insufficient_privilege then null;end;
 execute 'reset role';
 if (select count(*) from auth.users)<>identities_before+4 then raise exception 'unexpected user mutation';end if;
 raise notice 'PASS: default role matrix, tester additive, role grants, selected member grant, revocation, non-admin controls, forged preview, writes/upserts/deletes, ordinary saves/music, owner privacy, private following RPC, anonymous denial';
end $$;
rollback;
