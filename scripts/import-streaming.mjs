import {mkdir,writeFile,rename} from 'node:fs/promises';
import {monthWindows} from './telugu-import-lib.mjs';
import {discoverRange,normalizeStreamingMovie} from './streaming-import-lib.mjs';
import {streamingServices,matchesService,availableOn} from '../src/streaming.js';
const token=process.env.TMDB_READ_TOKEN,region=process.env.IMPORT_REGION;
if(!token)throw new Error('Add TMDB_READ_TOKEN to the ignored .env file. No import was run.');
if(!['IN','US'].includes(region))throw new Error('Set IMPORT_REGION to IN or US. No import was run.');
const from=Number(process.env.IMPORT_FROM_YEAR||2000),to=process.env.IMPORT_TO_DATE||new Date().toISOString().slice(0,10);
const windows=monthWindows(from,to),movies=new Map(),failures=[],seen=new Set();
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function request(path,params={}){
 const url=new URL(`https://api.themoviedb.org/3/${path}`);url.search=new URLSearchParams({language:'en-US',...params});
 for(let attempt=0;attempt<5;attempt++){
  let r;try{r=await fetch(url,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(30000)});}catch(e){if(attempt===4)throw new Error(`${path}: network failure`);await sleep(1000*2**attempt);continue;}
  if(r.ok)return r.json();
  if((r.status!==429&&r.status<500)||attempt===4)throw new Error(`${path}: HTTP ${r.status}`);
  const retry=Number(r.headers.get('retry-after'));await sleep(Math.min(30000,retry>0?retry*1000:1000*2**attempt));
 }
}
const registry=await request('watch/providers/movie',{watch_region:region});
if(!Array.isArray(registry.results))throw new Error('Provider registry unavailable');
const scopes=streamingServices.map(service=>({service:service.name,params:{watch_region:region,with_watch_providers:registry.results.filter(p=>matchesService(p,service.name)&&Number.isInteger(p.provider_id)).map(p=>p.provider_id).join('|'),with_watch_monetization_types:service.freeOnly?'free|ads':'flatrate|free|ads'}}));
const unsupported=scopes.filter(s=>!s.params.with_watch_providers).map(s=>s.service);
scopes.push({service:'Kannada',params:{with_original_language:'kn'}});
let db=null;
if(process.env.SUPABASE_URL&&process.env.SUPABASE_SECRET_KEY){const {createClient}=await import('@supabase/supabase-js');db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});}
const output=new URL(`../catalog-import/streaming-${region}.json`,import.meta.url);
async function checkpoint(complete=false){
 await mkdir(new URL('../catalog-import/',import.meta.url),{recursive:true});
 const temp=new URL(output.href+'.tmp');
 await writeFile(temp,JSON.stringify({source:'TMDB / JustWatch',region,from,to,complete,unsupported,failures,updated_at:new Date().toISOString(),movies:[...movies.values()]}));await rename(temp,output);
}
for(const scope of scopes.filter(s=>s.service==='Kannada'||s.params.with_watch_providers))for(const [start,end] of windows){
 try{
  const results=await discoverRange(request,{...scope.params,include_adult:'false',include_video:'false',sort_by:'primary_release_date.asc'},start,end);
  for(const result of results){
   if(seen.has(result.id))continue;
   try{
    const raw=await request(`movie/${result.id}`,{append_to_response:'credits,videos,watch/providers'});
    const entry=normalizeStreamingMovie(raw);
    if(!entry.year||entry.year<from||raw.release_date>to||raw.adult||raw.video)continue;
    if(entry.language!=='Kannada'&&!streamingServices.some(s=>availableOn(entry,s.name,region)))continue;
    if(db){
     const inserted=await db.from('titles').upsert(entry,{onConflict:'id',ignoreDuplicates:true});if(inserted.error)throw inserted.error;
     const updated=await db.from('titles').update({providers:entry.providers,imported_at:entry.imported_at}).eq('id',entry.id);if(updated.error)throw updated.error;
    }
    movies.set(entry.id,entry);seen.add(result.id);
   }catch(e){failures.push({id:result.id,error:e.message});}
   await sleep(100);
  }
 }catch(e){failures.push({service:scope.service,start,end,error:e.message});}
 await checkpoint();console.log(`${scope.service} ${start}: ${movies.size} titles, ${failures.length} failures`);
}
// Refresh previously imported titles too, so removed offers do not stay current forever.
if(db)for(let offset=0;;offset+=1000){
 const page=await db.from('titles').select('id,tmdb_id').eq('kind','movie').is('deleted_at',null).not('tmdb_id','is',null).order('id').range(offset,offset+999);
 if(page.error){failures.push({stage:'refresh_existing',error:page.error.message});break;}
 for(const title of page.data){
  if(seen.has(title.tmdb_id))continue;
  try{
   const availability=await request(`movie/${title.tmdb_id}/watch/providers`);
   if(!availability.results||typeof availability.results!=='object')throw new Error('Invalid availability response');
   const updated=await db.from('titles').update({providers:availability.results,imported_at:new Date().toISOString()}).eq('id',title.id);if(updated.error)throw updated.error;
  }catch(e){failures.push({id:title.tmdb_id,stage:'refresh_existing',error:e.message});}
  await sleep(100);
 }
 if(page.data.length<1000)break;
}
await checkpoint(failures.length===0&&unsupported.length===0);
console.log(JSON.stringify({titles:movies.size,unsupported,failures:failures.length,databaseSynced:!!db,output:output.pathname}));
if(failures.length||unsupported.length)process.exitCode=1;
