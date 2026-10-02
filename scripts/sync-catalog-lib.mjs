import {normalizeStreamingMovie} from './streaming-import-lib.mjs';
export function syncWindow(now=new Date()) {
 const date=days=>new Date(+now+days*86400000).toISOString().slice(0,10);
 return {start:date(-14),end:date(90)};
}
export async function discoverReleases(request,kind,params,start,end) {
 const field=kind==='movie'?'release_date':params.dateField||'first_air_date';
 const {dateField,...rest}=params;
 const query={...rest,[`${field}.gte`]:start,[`${field}.lte`]:end,include_adult:'false',include_video:'false'};
 const first=await request(`discover/${kind}`,{...query,page:'1'});
 if(!Array.isArray(first.results)||!Number.isInteger(first.total_pages))throw Error('Invalid discovery response');
 if(first.total_pages>500){
  if(start===end)throw Error('Discovery exceeds source page limit');
  const mid=new Date(Math.floor((Date.parse(start)+Date.parse(end))/2/86400000)*86400000).toISOString().slice(0,10);
  const next=new Date(Date.parse(mid)+86400000).toISOString().slice(0,10);
  return [...await discoverReleases(request,kind,params,start,mid),...await discoverReleases(request,kind,params,next,end)];
 }
 const rows=[...first.results];
 for(let page=2;page<=first.total_pages;page++){
  const data=await request(`discover/${kind}`,{...query,page:String(page)});
  if(!Array.isArray(data.results)||data.total_pages>500)throw Error('Discovery changed; retry required');
  rows.push(...data.results);
 }
 return rows.map(row=>({kind,id:row.id}));
}
export function normalizeRelease(raw,kind) {
 const date=raw.release_date||raw.first_air_date;
 if(raw.adult||raw.video||(date&&date<'2000-01-01')||(kind==='movie'&&raw.runtime>0&&raw.runtime<40))return null;
 let language;try{language=new Intl.DisplayNames(['en'],{type:'language'}).of(raw.original_language);}catch{return null;}
 if(!language||language==='Unknown language'||language==='No linguistic content')return null;
 const providers=raw['watch/providers']?.results;
 if(!providers||Array.isArray(providers)||typeof providers!=='object')throw Error('Invalid provider response; refusing to clear availability');
 const row=normalizeStreamingMovie({...raw,title:raw.title||raw.name,release_date:date,runtime:raw.runtime||raw.episode_run_time?.find(n=>n>0)});
 return {...row,id:`${kind}-${raw.id}`,kind,original_language:language,edition_type:'original',audio_languages:[language],spoken_languages:(raw.spoken_languages||[]).map(l=>l.english_name||l.name),source_url:`https://www.themoviedb.org/${kind}/${raw.id}`};
}
export async function withRetry(operation,{sleep=ms=>new Promise(r=>setTimeout(r,ms)),attempts=5}={}){
 for(let n=0;n<attempts;n++){
  try{return await operation();}catch(error){
   if(error.permanent||n===attempts-1)throw error;
   await sleep(Math.min(30000,Math.max(1000*2**n,error.retryAfter||0)));
  }
 }
}
export async function pool(items,task,width=4){let next=0;await Promise.all(Array.from({length:Math.min(width,items.length)},async()=>{while(next<items.length){const item=items[next++];await task(item);}}));}
