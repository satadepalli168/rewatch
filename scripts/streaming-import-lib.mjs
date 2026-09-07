import {normalizeMovie} from './telugu-import-lib.mjs';
export async function discoverRange(request,params,start,end){
 const first=await request('discover/movie',{...params,'primary_release_date.gte':start,'primary_release_date.lte':end,page:'1'});
 if(!Array.isArray(first.results)||!Number.isInteger(first.total_pages))throw new Error('Invalid discovery response');
 if(first.total_pages>500){
  if(start===end)throw new Error(`Provider results exceed 500 pages on ${start}; import is incomplete.`);
  const mid=new Date(Math.floor((Date.parse(start)+Date.parse(end))/2/86400000)*86400000).toISOString().slice(0,10);
  const next=new Date(Date.parse(mid)+86400000).toISOString().slice(0,10);
  return [...await discoverRange(request,params,start,mid),...await discoverRange(request,params,next,end)];
 }
 const results=[...first.results];
 for(let page=2;page<=first.total_pages;page++){
  const data=await request('discover/movie',{...params,'primary_release_date.gte':start,'primary_release_date.lte':end,page:String(page)});
  if(!Array.isArray(data.results)||data.total_pages>500)throw new Error('Discovery changed during pagination; rerun the import.');
  results.push(...data.results);
 }
 return [...new Map(results.map(m=>[m.id,m])).values()];
}
export function normalizeStreamingMovie(movie){return {...normalizeMovie(movie),language:new Intl.DisplayNames(['en'],{type:'language'}).of(movie.original_language)};}
