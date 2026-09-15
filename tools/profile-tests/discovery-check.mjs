import {PGlite} from '@electric-sql/pglite';import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const db=new PGlite();try{
const base=await readFile(new URL('./check.mjs',import.meta.url),'utf8');await db.exec(base.match(/await db.exec\(`([\s\S]*?)`\);/)[1]);
await db.exec(`alter table public.titles add column moods text[],add column tmdb_id integer,add column original_language text,add column edition_type text,add column audio_languages text[],add column visibility text default 'public';alter table public.library add column feed_hidden boolean default false,add column recommend_after timestamptz;alter table public.member_profiles add column username text,add column public_profile boolean default false;create table public.profile_follows(follower_user_id uuid,following_user_id uuid);create function private.profile_visible(p public.member_profiles) returns boolean language sql as $$select p.discoverable or p.user_id=auth.uid()$$;create function private.language_allowed(text[],text,text,text,text[] default '{}') returns boolean language sql as $$select true$$;grant select on public.titles,public.library to authenticated;`);
await db.exec(await readFile('supabase/migrations/20260913162725_social_feed_recommendation_queue.sql','utf8'));
await db.exec(await readFile('supabase/migrations/20260913164033_following_feed_metadata.sql','utf8'));
await db.exec(await readFile('supabase/migrations/20260913172447_home_own_reviews.sql','utf8'));
await db.exec(await readFile('supabase/migrations/20260913175100_community_home_feed.sql','utf8'));
await db.exec(await readFile('supabase/migrations/20260913175421_linked_catalog_moods.sql','utf8'));
const u=n=>`00000000-0000-0000-0000-${String(n).padStart(12,'0')}`;
await db.exec(`insert into auth.users values ${[1,2,3,4,5,6].map(n=>`('${u(n)}')`).join(',')};insert into titles(id,title,year,language,genres,kind,tmdb_id) values('a','Film',2020,'English',array['Drama'],'movie',1);insert into member_profiles(user_id,username,display_name,discoverable,share_reviews) values('${u(2)}','author','Author',true,true);insert into library(user_id,title_id,review,rating) values('${u(2)}','a','My review',4);insert into profile_follows values('${u(1)}','${u(2)}');`);
await db.exec(`set request.jwt.claim.sub='${u(1)}';set role authenticated;`);
assert.equal((await db.query('select public.following_review_feed() x')).rows[0].x.length,1);
assert.equal((await db.query('select public.following_review_feed() x')).rows[0].x[0].rating,null);

await db.exec(`reset role;delete from profile_follows;set role authenticated;`);
assert.equal((await db.query('select public.following_review_feed() x')).rows[0].x.length,1,'discoverable shared review included without following');
await db.exec(`reset role;update member_profiles set discoverable=false;set role authenticated;`);
assert.equal((await db.query('select public.following_review_feed() x')).rows[0].x.length,0,'private profile excluded');
await db.exec(`reset role;update member_profiles set discoverable=true;set role authenticated;`);
await db.exec(`reset role;update titles set moods=array['Happy','Happy','Romantic'];set role authenticated;`);assert.deepEqual((await db.query('select public.catalog_moods() moods')).rows[0].moods,['Happy','Romantic']);
await db.exec(`insert into discovery_preferences(user_id) values('${u(1)}');`);
let denied=false;try{await db.exec(`insert into discovery_preferences(user_id) values('${u(2)}')`);}catch{denied=true;}assert.ok(denied);
await db.exec(`reset role;update member_profiles set share_reviews=false;set role authenticated;`);assert.equal((await db.query('select public.following_review_feed() x')).rows[0].x.length,0);
await db.exec(`reset role;insert into member_profiles(user_id,username,display_name) values('${u(1)}','viewer','Viewer');insert into library(user_id,title_id,review,rating) values('${u(1)}','a','Private own review',5);set role authenticated;`);
const own=(await db.query('select public.following_review_feed() x')).rows[0].x;assert.equal(own.length,1);assert.equal(own[0].own,true);assert.equal(Number(own[0].rating),5);
await db.exec(`reset role;`);const stamp=(await db.query(`select review_updated_at from library where user_id='${u(1)}'`)).rows[0].review_updated_at;await db.exec(`update library set rating=4,review_updated_at='2000-01-01' where user_id='${u(1)}'`);assert.equal((await db.query(`select review_updated_at from library where user_id='${u(1)}'`)).rows[0].review_updated_at.getTime(),stamp.getTime());await db.exec(`set role authenticated;`);
await db.exec(`reset role;grant insert on events to authenticated;`);
for(let i=1;i<=5;i++){await db.exec(`set request.jwt.claim.sub='${u(i)}';set role authenticated;insert into events(user_id,title_id,type,context) values('${u(i)}','a','recommendation_helpful','{"mood":"Relaxed"}');reset role;`);}
let evidence=(await db.query('select * from title_mood_evidence')).rows[0];assert.equal(evidence.responses,5);assert.equal(Number(evidence.median_response),1);
await db.exec(`set request.jwt.claim.sub='${u(5)}';set role authenticated;insert into events(user_id,title_id,type,context) values('${u(5)}','a','recommendation_skip','{"mood":"Relaxed"}');reset role;`);
evidence=(await db.query('select * from title_mood_evidence')).rows[0];assert.equal(evidence.responses,5);assert.equal(Number(evidence.median_response),1);
await db.exec(`set request.jwt.claim.sub='';set role anon`);denied=false;try{await db.query('select public.following_review_feed()');}catch{denied=true;}assert.ok(denied);
console.log('PASS: discovery migration, owner RLS, feed privacy, rating privacy, five-user median, vote replacement, anonymous denial');
}finally{await db.close();}
