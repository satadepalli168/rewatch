import {createClient} from '@supabase/supabase-js';
import {appendFile,writeFile} from 'node:fs/promises';
import {syncWindow,discoverReleases,normalizeRelease,withRetry,pool} from './sync-catalog-lib.mjs';
const {TMDB_READ_TOKEN:token,SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key,CATALOG_SYNC_TOKEN:syncToken}=process.env;
if(!token||!url||!key||!syncToken)throw Error('Missing catalog sync server credentials. No sync was run.');
if(new URL(url).hostname!=='ohgudqjjbloagcztxviz.supabase.co')throw Error('Refusing to sync a different project');
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const deadline=Date.now()+35*60*1000;
const summary={window:syncWindow(),discovered:0,inserted:0,refreshed:0,skipped:0,failed:0};
const errors=[];let run;
const recordError=(label,error)=>{summary.failed++;if(errors.length<50)errors.push(`${label}: ${String(error.message||error).slice(0,250)}`);};
async function gateway(operation,payload={}){return withRetry(async()=>{
 const result=await db.rpc('catalog_sync_gateway',{sync_token:syncToken,operation,payload});
 if(result.error){const error=Error(result.error.message);error.permanent=!!result.status&&result.status<500&&result.status!==429;throw error;}
 return result.data;
});}
async function request(path,params={}){
 if(Date.now()>deadline)throw Object.assign(Error('Run deadline reached; remaining work will retry next run'),{permanent:true});
 const endpoint=new URL(`https://api.themoviedb.org/3/${path}`);endpoint.search=new URLSearchParams({language:'en-US',...params});
 return withRetry(async()=>{
  const response=await fetch(endpoint,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(20000)});
  if(!response.ok){const error=Error(`${path}: HTTP ${response.status}`);error.permanent=response.status!==429&&response.status<500;error.retryAfter=Number(response.headers.get('retry-after')||0)*1000;throw error;}
  return response.json();
 });
}
async function syncTitle(title){
 const id=title.catalogId||`${title.kind}-${title.id}`;
 try{
  const raw=await request(`${title.kind}/${title.id}`,{append_to_response:'credits,videos,watch/providers'});
  const entry=normalizeRelease(raw,title.kind);
  if(!entry){summary.skipped++;await markAttempt(id);return;}
  if(title.catalogId)entry.id=title.catalogId;
  const result=await gateway('apply',entry);
  if(result==='inserted')summary.inserted++;else if(result==='refreshed')summary.refreshed++;else summary.skipped++;
  // Archived/duplicate work is not changed, even for bookkeeping.
 }catch(error){recordError(id,error);try{await markAttempt(id,error.message);}catch(e){recordError('Run bookkeeping',e);}}
}
async function markAttempt(id,error=null){await gateway('attempt',{id,error:error?.slice(0,250)||null});}

try{
 const runUrl=process.env.GITHUB_RUN_ID?`https://github.com/satadepalli168/rewatch/actions/runs/${process.env.GITHUB_RUN_ID}`:null;
 run=await gateway('start',{url:runUrl});
 const candidates=new Map(),{start,end}=summary.window;
 for(const kind of ['movie','tv'])for(const region of ['IN','US']){
  const options=kind==='movie'?[{region,with_release_type:'1|2|3|4|5|6'}]:[{with_origin_country:region},{with_origin_country:region,dateField:'air_date'}];
  for(const params of options)try{for(const row of await discoverReleases(request,kind,params,start,end))candidates.set(`${kind}-${row.id}`,row);}catch(error){recordError(`${kind}/${region} discovery`,error);}
 }
 summary.discovered=candidates.size;
 // Refresh known upcoming titles too: a postponement can move them out of discovery.
 const upcoming=await gateway('upcoming',{start,end});
 for(const row of upcoming)candidates.set(row.id,{kind:row.kind,id:row.tmdb_id,catalogId:row.id});
 await pool([...candidates.values()],syncTitle);
 const stale=await gateway('queue',{limit:2000});
 await pool(stale.filter(t=>!candidates.has(t.id)).map(t=>({kind:t.kind,id:t.tmdb_id,catalogId:t.id})),syncTitle);

}catch(error){recordError('Sync',error);}
finally{
 const status=summary.failed?(summary.inserted+summary.refreshed?'partial':'failed'):'success';
 if(run)try{await gateway('finish',{id:run,status,summary,errors});}catch(error){recordError('Finish run',error);}
 const report={...summary,run,status:summary.failed?'failed':status,errors};
 await writeFile('catalog-sync-report.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify(report));
 if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,`## Catalog sync\n\n\`\`\`json\n${JSON.stringify(report,null,2)}\n\`\`\`\n`);
 if(summary.failed){console.error('::error::Catalog sync was incomplete. See the run summary and catalog_sync_runs.');process.exitCode=1;}
}
