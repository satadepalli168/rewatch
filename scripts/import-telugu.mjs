import {upsertCatalogTitle} from './catalog-upsert.mjs';
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';
import {monthWindows,normalizeMovie,discoverWindow} from './telugu-import-lib.mjs';
const token=process.env.TMDB_READ_TOKEN;
if(!token)throw new Error('TMDB_READ_TOKEN is missing. Add your TMDB API read-access token to .env. No movies have been imported.');
const from=Number(process.env.IMPORT_FROM_YEAR||2010),to=process.env.IMPORT_TO_DATE||new Date().toISOString().slice(0,10);
const windows=monthWindows(from,to),file=new URL('../public/telugu-catalog.json',import.meta.url);
let previous={movies:[]};try{previous=JSON.parse(await readFile(file,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const movies=new Map(previous.movies.map(m=>[m.id,m]));let db=null;
if(process.env.SUPABASE_URL&&process.env.SUPABASE_SECRET_KEY){const {createClient}=await import('@supabase/supabase-js');db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function request(path,params={}){
 const url=new URL(`https://api.themoviedb.org/3/${path}`);url.search=new URLSearchParams({...params,language:'en-US'});
 for(let attempt=0;attempt<5;attempt++){
  let response;try{response=await fetch(url,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(30000)});}catch(e){if(attempt===4)throw e;await sleep(1000*2**attempt);continue;}
  if(response.ok)return response.json();
  if(response.status!==429&&response.status<500)throw new Error(`${path}: HTTP ${response.status}`);
  if(attempt===4)throw new Error(`${path}: HTTP ${response.status} after retries`);
  const retry=Number(response.headers.get('retry-after'));await sleep(Math.min(30000,Number.isFinite(retry)&&retry>0?retry*1000:1000*2**attempt));
 }
}
const failures=[],seen=new Set();let processed=0;
async function checkpoint(complete=false){
 const data={source:'TMDB',scope:'Telugu-original movies, excluding adult/video entries, with primary release dates in range',from:`${from}-01-01`,to,complete,updated_at:new Date().toISOString(),discovered:seen.size,failures,movies:[...movies.values()].filter(m=>m.year>=from&&m.year<=Number(to.slice(0,4))).sort((a,b)=>b.year-a.year||a.title.localeCompare(b.title))};
 await mkdir(new URL('../public/',import.meta.url),{recursive:true});await writeFile(new URL('../public/telugu-catalog.json.tmp',import.meta.url),JSON.stringify(data));await rename(new URL('../public/telugu-catalog.json.tmp',import.meta.url),file);
}
for(const [start,end] of windows){
 console.log(`Discovering ${start} through ${end}`);
 let found;try{found=await discoverWindow(request,start,end);}catch(e){failures.push({window:start,error:e.message});await checkpoint();continue;}
 for(const movie of found){
  if(seen.has(movie.id))continue;seen.add(movie.id);
  try{
   let entry=movies.get(`movie-${movie.id}`);
   if(!entry){const detail=await request(`movie/${movie.id}`,{append_to_response:'credits,videos,watch/providers'});if(detail.original_language!=='te')throw new Error('Unexpected original language');entry=normalizeMovie(detail);}
   if(db){await upsertCatalogTitle(db,entry);}
   movies.set(entry.id,entry);processed++;if(processed%20===0)await checkpoint();
  }catch(e){failures.push({id:movie.id,error:e.message});}
  await sleep(100);
 }
 await checkpoint();
}
await checkpoint(failures.length===0);
console.log(JSON.stringify({imported:processed,discovered:seen.size,failed:failures.length,databaseSynced:!!db,output:'public/telugu-catalog.json'}));
if(failures.length)process.exitCode=1;
