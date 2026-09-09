const cache=new Map();
export function weekBounds(now=new Date()){
 const day=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()));
 day.setUTCDate(day.getUTCDate()-(day.getUTCDay()+6)%7);const end=new Date(day);end.setUTCDate(end.getUTCDate()+6);
 return {start:day.toISOString().slice(0,10),end:end.toISOString().slice(0,10)};
}
export async function releaseCalendar(region,{token=process.env.TMDB_READ_TOKEN,fetcher=fetch,now=new Date()}={}){
 if(!token)throw Error('Release calendar source is not configured');
 const {start,end}=weekBounds(now),key=region+start,cached=cache.get(key);if(cached&&Date.now()-cached.time<3600000)return cached.data;
 const get=async(path,params={})=>{const url=new URL('https://api.themoviedb.org/3/'+path);url.search=new URLSearchParams({language:'en-US',...params});const r=await fetcher(url,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Release source unavailable');return r.json();};
 const movies=new Map();let partial=false;
 for(let page=1;page<=10;page++){const data=await get('discover/movie',{region,with_release_type:'1|2|3|4','release_date.gte':start,'release_date.lte':end,include_adult:'false',include_video:'false',page:String(page)});for(const m of data.results||[])movies.set(m.id,m);if(page>=data.total_pages)break;if(page===10)partial=true;}
 const candidates=[...movies.values()],rows=[];let index=0;
 await Promise.all(Array.from({length:5},async()=>{while(index<candidates.length){const m=candidates[index++];try{const details=await get(`movie/${m.id}/release_dates`);const dates=(details.results||[]).find(r=>r.iso_3166_1===region)?.release_dates||[];const events=dates.filter(d=>[1,2,3,4].includes(d.type)&&d.release_date.slice(0,10)>=start&&d.release_date.slice(0,10)<=end).map(d=>({date:d.release_date.slice(0,10),type:d.type===1?'Premiere':d.type===4?'Digital':'Theatres'}));if(events.length)rows.push({tmdb_id:m.id,title:m.title,poster:m.poster_path,events:[...new Map(events.map(e=>[e.type+e.date,e])).values()],premiere_date:dates.filter(d=>d.type===1).map(d=>d.release_date.slice(0,10)).sort()[0]||null});}catch{partial=true;}}}));
 const data={region,start,end,updated_at:now.toISOString(),source:'TMDB',partial,rows:rows.sort((a,b)=>a.events[0].date.localeCompare(b.events[0].date))};cache.set(key,{time:Date.now(),data});return data;
}
