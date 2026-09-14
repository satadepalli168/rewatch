-- Run only after vibe-posts.sql is approved and applied; all test data rolls back.
begin;
do $$
declare a uuid;b uuid;candidate uuid;ids text[];post uuid;otherpost uuid;entry jsonb;denied boolean;
begin
 for candidate in select user_id from public.member_profiles where username is not null loop
  perform set_config('request.jwt.claim.sub',candidate::text,true);
  if private.is_member() then if a is null then a=candidate;else b=candidate;exit;end if;end if;
 end loop;
 if b is null then raise exception 'Two approved members required';end if;
 perform set_config('request.jwt.claim.sub',a::text,true);
 select array_agg(id order by id) into ids from (select id from public.titles where deleted_at is null and visibility='public' and private.language_allowed(audio_languages,original_language,language,edition_type) order by id limit 2) t;
 if cardinality(ids)<>2 then raise exception 'Two titles required';end if;
 post=public.create_vibe(ids||ids[1],'Verification only',true,true);
 select p into entry from jsonb_array_elements(public.community_feed()) p where p->>'post_id'=post::text;
 if jsonb_array_length(entry->'mentioned_titles')<>2 or entry->'mentioned_titles'->0->>'id'<>ids[1] then raise exception 'Mention order or uniqueness failed';end if;
 -- Ignore any existing profile pins within this rolled-back verification.
 update private.community_posts set pinned_at=null where user_id=a;
 perform public.set_post_pin(post,true);
 select p into entry from jsonb_array_elements(public.community_feed((select username from public.member_profiles where user_id=a))) p limit 1;
 if entry->>'post_id'<>post::text then raise exception 'Profile pin order failed';end if;
 perform set_config('request.jwt.claim.sub',b::text,true);
 if exists(select 1 from jsonb_array_elements(public.community_feed()) p where p->>'post_id'=post::text) then raise exception 'Private vibe leaked';end if;
 denied=false;begin perform public.set_post_pin(post,true);exception when insufficient_privilege then denied=true;end;
 if not denied then raise exception 'Nonowner can pin';end if;
 perform set_config('request.jwt.claim.sub',a::text,true);
 denied=false;begin perform public.create_vibe(array['missing-title-verification'],'invalid');exception when others then denied=true;end;
 if not denied then raise exception 'Unavailable title accepted';end if;
 denied=false;begin perform public.create_vibe(array_fill(ids[1],array[11]),'invalid');exception when others then denied=true;end;
 if not denied then raise exception 'Title limit not enforced';end if;
 perform public.set_post_pin(post,false);
 if exists(select 1 from private.community_posts where id=post and pinned_at is not null) then raise exception 'Unpin failed';end if;
 if has_function_privilege('anon','public.create_vibe(text[],text,boolean,boolean)','EXECUTE') or has_function_privilege('anon','public.set_post_pin(uuid,boolean)','EXECUTE') then raise exception 'Anonymous mutation access';end if;
end;$$;
rollback;
