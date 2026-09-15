import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const db=new PGlite();
try{
 await db.exec(`create role anon;create role authenticated;create schema private;create function private.is_member() returns boolean language sql as $$select true$$;create table titles(id text primary key,kind text,tmdb_id int,year int,release_date date,studios text[],deleted_at timestamptz);create table title_mood_evidence(work_key text,mood text,primary key(work_key,mood));create table private.title_mood_votes(work_key text);insert into titles values('original','movie',42,2020,null,'{}',null),('dubbed','movie',42,2020,null,'{}',null),('old','movie',43,1999,null,'{}',null),('disney','movie',44,1999,null,array['Walt Disney Pictures'],null);insert into title_mood_evidence values('movie:42','Happy');`);
 await db.exec(await readFile('supabase/migrations/20260914120000_mood_work_relationships.sql','utf8'));
 assert.equal((await db.query("select count(*)::int n from titles t join title_mood_evidence e on e.work_key=t.mood_work_key where e.mood='Happy'")).rows[0].n,2);
 await assert.rejects(db.exec("insert into title_mood_evidence values('missing','Happy')"));
 await db.exec("insert into titles(id,kind,tmdb_id) values('new','tv',9)");
 assert.equal((await db.query("select mood_work_key from titles where id='new'")).rows[0].mood_work_key,'tv:9');
 await db.exec(`create function public.discovery_candidates(jsonb,text) returns setof public.titles language sql as $$select t.* from titles t where t.year>=2000 and t.deleted_at is null$$;`);
 await db.exec(await readFile('supabase/migrations/20260914121000_catalog_release_floor.sql','utf8'));
 assert.ok((await db.query("select deleted_at from titles where id='old'")).rows[0].deleted_at);
 assert.equal((await db.query("select deleted_at from titles where id='disney'")).rows[0].deleted_at,null);
 await db.exec("update titles set deleted_at=null where id='old'");
 assert.ok((await db.query("select deleted_at from titles where id='old'")).rows[0].deleted_at);
 console.log('PASS: shared editions, foreign keys, new work registration, archive floor and Disney retention');
}finally{await db.close();}
