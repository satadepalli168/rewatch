import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
const db=new PGlite();
try{
 const base=await readFile(new URL('./check.mjs',import.meta.url),'utf8');
 await db.exec(base.match(/await db.exec\(`([\s\S]*?)`\);/)[1]);
 await db.exec(await readFile('database/social-profiles.sql','utf8'));
 await db.exec(await readFile('database/private-profile-follow.sql','utf8'));
 await db.exec(`alter table auth.users add column email text,add column email_confirmed_at timestamptz;
 create table auth.identities(id uuid,user_id uuid,provider_id text,provider text,identity_data jsonb);
 create table private.feature_access(feature_key text,users uuid[] default '{}');
 create table private.subscribers(user_id uuid);create table private.app_settings(id boolean primary key,admin_email text);insert into private.app_settings values(true,'');
 create or replace function private.is_member() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from private.subscribers where user_id=auth.uid())$$;
 create or replace function private.is_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from auth.users u join private.app_settings s on u.email=s.admin_email where u.id=auth.uid())$$;
 alter table public.titles add column tmdb_id integer,add column original_language text,add column edition_type text default 'original',add column audio_languages text[] default '{}',add column director text,add column music_directors text[],add column source_url text,add column visibility text default 'public';
 alter table public.library add column saved boolean default false,add column director_cuts jsonb default '[]',add column storyboard jsonb;
 create table private.language_access(id boolean,allow_all boolean,languages text[]);insert into private.language_access values(true,true,'{}');`);
 const language=await readFile('supabase/migrations/20260913020000_language_access.sql','utf8');
 for(const name of ['available_audio','language_allowed'])await db.exec(language.match(new RegExp('create function private\\.'+name+'\\([\\s\\S]*?\\$\\$;'))[0]);
 await db.exec(await readFile('supabase/migrations/20260913064107_member_creator_pages.sql','utf8'));
 await db.exec(await readFile('tests/creator-privacy-rollback.sql','utf8'));
 console.log('PASS: creator migration and rollback privacy matrix in local PostgreSQL (PGlite)');
}finally{await db.close();}
