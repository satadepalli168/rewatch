-- Isolated role fixtures; every change is rolled back, including policy saves.
begin;
do $$
declare admin_id uuid:=gen_random_uuid(); member_id uuid:=gen_random_uuid(); tester_id uuid:=gen_random_uuid(); stranger_id uuid:=gen_random_uuid(); uid uuid; profile_name text:='language_'||substr(replace(gen_random_uuid()::text,'-',''),1,16); title_id text:='language-fixture-'||gen_random_uuid(); blocked_id text:='language-fixture-'||gen_random_uuid(); unknown_id text:='language-fixture-'||gen_random_uuid(); n integer; policy jsonb;
begin
 insert into auth.users(id,email,email_confirmed_at) values(admin_id,admin_id||'@gmail.com',now()),(member_id,member_id||'@fixture.invalid',now()),(tester_id,tester_id||'@fixture.invalid',now()),(stranger_id,stranger_id||'@fixture.invalid',now());
 insert into auth.identities(id,user_id,provider_id,provider,identity_data) select gen_random_uuid(),id,id::text,'google',jsonb_build_object('sub',id::text,'email',email) from auth.users where id=any(array[admin_id,member_id,tester_id,stranger_id]);
 insert into private.subscribers(user_id) values(member_id),(tester_id);
 insert into private.test_subscribers(email,added_by) values(tester_id||'@fixture.invalid',admin_id);
 update private.app_settings set admin_email=admin_id||'@gmail.com' where id;
 insert into public.titles(id,title,kind,language,original_language,audio_languages,audio_language_source,source_url) values(title_id,'Language fixture','movie','Telugu','Telugu',array['Telugu','Hindi','Tamil','English'],'https://example.com/verified-audio','https://example.com/title'),(blocked_id,'Blocked fixture','movie','Japanese','Japanese','{}',null,'https://example.com/title'),(unknown_id,'Unknown fixture','movie','Unknown',null,'{}',null,'https://example.com/title');
 insert into public.library(user_id,title_id,status,review) values(member_id,blocked_id,'watched','Retained private history');
 insert into public.member_profiles(user_id,display_name,username,discoverable,public_profile,share_ratings,share_reviews,share_collection) values(member_id,'Language fixture',profile_name,true,true,true,true,true);
 -- Import-style original refresh preserves verified multi-audio and evidence.
 update public.titles set audio_languages=array['Telugu'] where id=title_id;
 if (select cardinality(audio_languages) from public.titles where id=title_id)<>4 then raise exception 'import erased audio';end if;
 begin update public.titles set audio_languages=array['Telugu','French'],audio_language_source=null where id=title_id;raise exception 'unverified dub accepted';exception when raise_exception then if sqlerrm='unverified dub accepted' then raise;end if;end;
 if not (public.get_language_access()->>'all')::boolean then raise exception 'default not all';end if;
 perform set_config('request.jwt.claim.sub',admin_id::text,true);execute 'set local role authenticated';
 perform public.set_language_access(false,array['English']);
 policy:=public.get_language_access();if policy->'languages'<>'["english"]'::jsonb then raise exception 'not persisted';end if;
 select count(*) into n from public.titles where id in(title_id,blocked_id,unknown_id);if n<>3 then raise exception 'admin recovery blocked';end if;
 execute 'reset role';
 if not private.language_allowed(array['Telugu','Hindi','Tamil','English'],'Telugu','Telugu','original') then raise exception 'fourth language denied';end if;
 if private.language_allowed(array['Telugu','Hindi','Tamil','English'],'Telugu','Telugu','original',array['Hindi']) then raise exception 'personal intersection overgrant';end if;
 foreach uid in array array[member_id,tester_id,stranger_id] loop
 perform set_config('request.jwt.claim.sub',uid::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',uid,'user_metadata',jsonb_build_object('role','admin'),'previewRole','admin')::text,true);
 execute 'set local role authenticated';
 begin perform public.set_language_access(true,'{}');raise exception 'nonadmin policy write accepted';exception when insufficient_privilege then null;end;
 begin update private.language_access set allow_all=true;raise exception 'direct policy write accepted';exception when insufficient_privilege then null;end;
 select count(*) into n from public.titles where id=blocked_id;if n<>0 then raise exception 'blocked title leaked';end if;
 select count(*) into n from public.titles where id=unknown_id;if n<>0 then raise exception 'unknown title leaked';end if;
 if uid<>stranger_id then select count(*) into n from public.titles where id=title_id;if n<>1 then raise exception 'fourth language RLS denied';end if;end if;
 if uid=member_id then
 if (public.profile_entries(profile_name,'watched',0,'{}')->>'total')::integer<>0 then raise exception 'profile leaked gated title';end if;
 if public.list_title_member_reviews(blocked_id,0)<>'[]'::jsonb then raise exception 'reviews leaked gated title';end if;
 if (public.title_rating_median(blocked_id)->>'count')::integer<>0 then raise exception 'rating leaked gated title';end if;
 select count(*) into n from public.library l where l.title_id=blocked_id and l.user_id=member_id;if n<>1 then raise exception 'saved record lost';end if;
 begin update public.library l set review='changed' where l.title_id=blocked_id;raise exception 'blocked saved update accepted';exception when insufficient_privilege then null;end;
 begin delete from public.library l where l.title_id=blocked_id;raise exception 'blocked saved delete accepted';exception when insufficient_privilege then null;end;
 end if;
 execute 'reset role';
 end loop;
 perform set_config('request.jwt.claim.sub','',true);perform set_config('request.jwt.claims','{}',true);execute 'set local role anon';
 select count(*) into n from public.titles where id=blocked_id;if n<>0 then raise exception 'anon catalog leak';end if;
 begin perform public.set_language_access(true,'{}');raise exception 'anon policy write accepted';exception when insufficient_privilege then null;end;
 execute 'reset role';
 perform set_config('request.jwt.claim.sub',admin_id::text,true);execute 'set local role authenticated';
 perform public.set_language_access(false,array['Tamil']);if not private.title_language_allowed(title_id) then raise exception 'third audio denied';end if;
 perform public.set_language_access(false,array['Japanese']);if not private.title_language_allowed(blocked_id) then raise exception 'original fallback denied';end if;
 perform public.set_language_access(false,'{}');if private.title_language_allowed(title_id) then raise exception 'empty policy overgrant';end if;
 perform public.set_language_access(true,'{}');if not private.title_language_allowed(unknown_id) then raise exception 'all policy undergrant';end if;
 execute 'reset role';
 if not exists(select 1 from public.library l where l.title_id=blocked_id and review='Retained private history') then raise exception 'private history changed';end if;
end;$$;
rollback;
