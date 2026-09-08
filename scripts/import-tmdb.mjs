import {upsertCatalogTitle} from './catalog-upsert.mjs';
import {createClient} from '@supabase/supabase-js';
import {catalog} from '../src/catalog.js';
const {TMDB_READ_TOKEN,SUPABASE_URL,SUPABASE_SECRET_KEY}=process.env;
if(!TMDB_READ_TOKEN||!SUPABASE_URL||!SUPABASE_SECRET_KEY)throw new Error('Set TMDB_READ_TOKEN, SUPABASE_URL, and SUPABASE_SECRET_KEY in .env.');
const db=createClient(SUPABASE_URL,SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const language=new Intl.DisplayNames(['en'],{type:'language'});
for(const seed of catalog){
 const response=await fetch(`https://api.themoviedb.org/3/${seed.kind}/${seed.tmdb_id}?append_to_response=credits,videos,watch/providers`,{headers:{Authorization:`Bearer ${TMDB_READ_TOKEN}`}});
 if(!response.ok)throw new Error(`TMDB ${seed.id}: HTTP ${response.status}`);
 const m=await response.json();
 const entry={...seed,title:m.title||m.name,release_date:m.release_date||m.first_air_date||null,year:Number((m.release_date||m.first_air_date||'').slice(0,4))||null,language:language.of(m.original_language),runtime:m.runtime||m.episode_run_time?.[0]||seed.runtime,genres:m.genres.map(g=>g.name),director:m.credits?.crew?.find(c=>c.job==='Director')?.name||m.created_by?.map(c=>c.name).join(', ')||seed.director,cast:m.credits?.cast?.slice(0,12).map(c=>c.name)||[],poster:m.poster_path,backdrop:m.backdrop_path,overview:m.overview,providers:m['watch/providers']?.results||{},videos:m.videos?.results?.filter(v=>v.site==='YouTube').map(v=>({title:v.name,key:v.key,type:v.type}))||[],imported_at:new Date().toISOString()};
 await upsertCatalogTitle(db,entry);
 console.log(`Imported ${entry.title}`);
}
console.log('Catalog import completed. Provider availability is region-specific; refresh periodically.');
