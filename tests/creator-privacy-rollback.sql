-- Real RPCs and actual roles; no fixtures survive this transaction.
begin;
do $$
declare owner_id uuid:=gen_random_uuid(); member_id uuid:=gen_random_uuid(); stranger_id uuid:=gen_random_uuid(); admin_id uuid:=gen_random_uuid();
 uname text:='ct_'||substr(replace(gen_random_uuid()::text,'-',''),1,20);
 prefix text:='creator-fixture-'||gen_random_uuid(); work_tmdb integer:=1500000000+(random()*100000000)::integer;
 uid uuid; d jsonb; payload text; flags integer; r boolean; v boolean; c boolean;
begin
 insert into auth.users(id,email,email_confirmed_at) values(owner_id,owner_id||'@fixture.invalid',now()),(member_id,member_id||'@fixture.invalid',now()),(stranger_id,stranger_id||'@fixture.invalid',now()),(admin_id,admin_id||'@gmail.com',now());
 insert into auth.identities(id,user_id,provider_id,provider,identity_data) select gen_random_uuid(),id,id::text,'google',jsonb_build_object('sub',id::text,'email',email) from auth.users where id=any(array[owner_id,member_id,stranger_id,admin_id]);
 insert into private.subscribers(user_id) values(owner_id),(member_id);
 update private.app_settings set admin_email=admin_id||'@gmail.com' where id;
 insert into public.member_profiles(user_id,username,display_name,public_profile,discoverable,share_ratings,share_reviews,share_collection)
 values(owner_id,uname,'Creator fixture',true,true,true,true,true);
 insert into public.member_profiles(user_id,username,display_name) values(member_id,uname||'_m','Viewer fixture');
 insert into public.titles(id,tmdb_id,title,kind,language,original_language,edition_type,director,music_directors,source_url) values
 (prefix,work_tmdb,'Original fixture','movie','English','English','original','Fixture Director',array['Fixture Composer'],'https://example.com/title'),
 (prefix||'-dub',work_tmdb,'Dub fixture','movie','Hindi','English','dubbed','Fixture Director',array['Fixture Composer'],'https://example.com/title'),
 (prefix||'-zero',null,'Zero fixture','movie','English','English','original','Fixture Director','{}','https://example.com/title'),
 (prefix||'-blocked',null,'BLOCKED TITLE','movie','Japanese','Japanese','original','Fixture Director','{}','https://example.com/title'),
 (prefix||'-hidden',null,'HIDDEN TITLE','movie','English','English','original','Fixture Director','{}','https://example.com/title'),
 (prefix||'-deleted',null,'DELETED TITLE','movie','English','English','original','Fixture Director','{}','https://example.com/title'),
 (prefix||'-removed',null,'REMOVED TITLE','movie','English','English','original','Fixture Director','{}','https://example.com/title');
 update public.titles set visibility='private' where id=prefix||'-hidden';
 update public.titles set deleted_at=now() where id=prefix||'-deleted';
 -- Permit only the synthetic owner to seed private writing; this rolls back.
 update private.feature_access set users=array_append(users,owner_id) where feature_key in ('storyboard','cuts');
 perform set_config('request.jwt.claim.sub',owner_id::text,true);
 insert into public.library(user_id,title_id,status,rating,review,rewatch,director_cuts,storyboard,journal_removed)
 select owner_id,id,'watched',case when id=prefix||'-zero' then 0 else 0.25 end,'SHARED REVIEW',id<>prefix||'-zero',
 '[{"type":"Song","title":"OWNER SONG","starred":true,"note":"SECRET NOTE"},{"type":"Album","title":"REMOVED MUSIC","starred":true,"removed":true},{"type":"Scene","title":"PRIVATE SCENE","starred":true}]'::jsonb,
 '{"text":"SECRET DRAFT"}'::jsonb,id=prefix||'-removed' from public.titles where id like prefix||'%';
 update private.language_access set allow_all=false,languages=array['english'] where id;
 perform set_config('request.jwt.claim.sub','',true);execute 'set local role anon';
 d:=public.creator_activity(uname,'Fixture Director',0);payload:=d::text;
 if (d->>'total')::int<>2 or (d#>>'{stats,rated}')::int<>1 or (d#>>'{stats,rewatch}')::int<>1 then raise exception 'distinct work/rating/rewatch counts failed: %',d;end if;
 if jsonb_array_length(d#>'{works,0,editions}')<>2 then raise exception 'editions not grouped';end if;
 if payload like '%SECRET%' or payload like '%OWNER SONG%' or payload like '%REMOVED MUSIC%' or payload like '%PRIVATE SCENE%' or payload like '%BLOCKED TITLE%' or payload like '%HIDDEN TITLE%' or payload like '%DELETED TITLE%' or payload like '%REMOVED TITLE%' or payload like '%'||owner_id::text||'%' then raise exception 'private projection leaked';end if;
 if (public.creator_activity(uname,null,0)->>'total')::int<>2 then raise exception 'creator list mismatch';end if;
 if (public.creator_activity(uname,'Fixture Director',1)->'works')<>'[]'::jsonb then raise exception 'pagination failed';end if;
 if public.creator_activity(null,null,0) is not null then raise exception 'anonymous owner shortcut';end if;
 execute 'reset role';
 for flags in 0..7 loop
  r:=(flags&1)>0;v:=(flags&2)>0;c:=(flags&4)>0;
  update public.member_profiles set share_ratings=r,share_reviews=v,share_collection=c where user_id=owner_id;
  execute 'set local role anon';d:=public.creator_activity(uname,'Fixture Director',0);payload:=d::text;execute 'reset role';
  if not v and payload like '%SHARED REVIEW%' then raise exception 'review flag leaked';end if;
  if not r and payload like '%0.25%' then raise exception 'rating flag leaked';end if;
  if not c and (payload like '%"status": "watched"%' or payload like '%"rewatch": true%' or payload like '%"in_collection": true%') then raise exception 'collection flag leaked';end if;
  if flags=0 and (d->>'total')::int<>0 then raise exception 'hidden activity count leaked';end if;
 end loop;
 update public.member_profiles set public_profile=false,discoverable=false where user_id=owner_id;
 execute 'set local role anon';if public.creator_activity(uname,'Fixture Director',0) is not null then raise exception 'private profile anonymous leak';end if;execute 'reset role';
 foreach uid in array array[member_id,stranger_id,admin_id] loop
  perform set_config('request.jwt.claim.sub',uid::text,true);execute 'set local role authenticated';
  if public.creator_activity(uname,'Fixture Director',0) is not null then raise exception 'private profile viewer/admin bypass';end if;
  execute 'reset role';
 end loop;
 update public.member_profiles set discoverable=true,share_ratings=true,share_reviews=true,share_collection=true where user_id=owner_id;
 perform set_config('request.jwt.claim.sub',member_id::text,true);execute 'set local role authenticated';
 if (public.creator_activity(uname,'Fixture Director',0)->>'total')::int<>2 then raise exception 'discoverable member denied';end if;execute 'reset role';
 perform set_config('request.jwt.claim.sub',stranger_id::text,true);execute 'set local role authenticated';
 if public.creator_activity(uname,'Fixture Director',0) is not null or public.creator_activity(null,null,0) is not null then raise exception 'nonmember bypass';end if;execute 'reset role';
 update public.member_profiles set discoverable=false where user_id=owner_id;
 insert into public.profile_follows(follower_user_id,following_user_id) values(member_id,owner_id),(owner_id,member_id);
 perform set_config('request.jwt.claim.sub',member_id::text,true);execute 'set local role authenticated';
 if public.creator_activity(uname,'Fixture Director',0) is null then raise exception 'mutual follow visibility regressed';end if;execute 'reset role';
 perform set_config('request.jwt.claim.sub',owner_id::text,true);execute 'set local role authenticated';
 d:=public.creator_activity(null,'Fixture Director',0);payload:=d::text;
 if payload not like '%OWNER SONG%' or payload like '%SECRET%' or payload like '%REMOVED MUSIC%' or payload like '%PRIVATE SCENE%' then raise exception 'owner music allowlist failed';end if;
 begin perform public.creator_activity(uname,'Fixture Director',-1);raise exception 'negative page accepted';exception when raise_exception then if sqlerrm='negative page accepted' then raise;end if;end;
 execute 'reset role';
 update public.member_profiles set public_profile=true where user_id=owner_id;
 update private.language_access set allow_all=false,languages='{}' where id;
 foreach uid in array array[owner_id,member_id,admin_id] loop
  perform set_config('request.jwt.claim.sub',uid::text,true);execute 'set local role authenticated';
  if (public.creator_activity(uname,'Fixture Director',0)->>'total')::int<>0 then raise exception 'language bypass';end if;execute 'reset role';
 end loop;
 perform set_config('request.jwt.claim.sub','',true);execute 'set local role anon';
 if (public.creator_activity(uname,null,0)->>'total')::int<>0 then raise exception 'blocked creator list leak';end if;execute 'reset role';
end;$$;
rollback;
