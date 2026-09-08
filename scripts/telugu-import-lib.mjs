export function monthWindows(fromYear,toDate){
 const end=new Date(`${toDate}T00:00:00Z`);
 if(!Number.isInteger(fromYear)||fromYear<1900||!Number.isFinite(+end)||fromYear>end.getUTCFullYear())throw new Error('Invalid import date range');
 const windows=[];
 for(let y=fromYear;y<=end.getUTCFullYear();y++)for(let m=0;m<12;m++){
  const start=new Date(Date.UTC(y,m,1));if(start>end)break;
  const last=new Date(Math.min(+new Date(Date.UTC(y,m+1,0)),+end));
  windows.push([start.toISOString().slice(0,10),last.toISOString().slice(0,10)]);
 }
 return windows;
}
export function normalizeMovie(m){return {id:`movie-${m.id}`,tmdb_id:m.id,title:m.title||m.original_title,release_date:m.release_date||null,year:Number(m.release_date?.slice(0,4))||null,kind:'movie',language:'Telugu',runtime:m.runtime>0?m.runtime:null,genres:(m.genres||[]).map(g=>g.name),moods:[],director:(m.credits?.crew||[]).filter(c=>c.job==='Director').map(c=>c.name).join(', '),cast:(m.credits?.cast||[]).slice(0,16).map(c=>c.name),poster:m.poster_path,backdrop:m.backdrop_path,overview:m.overview||'',source_url:`https://www.themoviedb.org/movie/${m.id}`,providers:m['watch/providers']?.results||{},videos:(m.videos?.results||[]).filter(v=>v.site==='YouTube').map(v=>({title:v.name,key:v.key,type:v.type})),imported_at:new Date().toISOString()};}
export async function discoverWindow(request,start,end){
 const result=[];let pages=1;
 for(let page=1;page<=pages;page++){
  const data=await request('discover/movie',{with_original_language:'te','primary_release_date.gte':start,'primary_release_date.lte':end,sort_by:'primary_release_date.asc',include_adult:'false',include_video:'false',page:String(page)});
  if(!Array.isArray(data.results)||!Number.isInteger(data.total_pages))throw new Error('Invalid discovery response');
  if(data.total_pages>500)throw new Error(`Date window ${start}–${end} exceeds TMDB pagination limit; split it further.`);
  pages=data.total_pages;result.push(...data.results);
 }
 return [...new Map(result.map(m=>[m.id,m])).values()];
}
