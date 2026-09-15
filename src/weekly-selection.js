import {upcomingHighlights} from './upcoming-highlights.js';
const releaseEvents=new Map(upcomingHighlights.map(h=>[h.id,h]));
export function localDate(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
export function weekBounds(now=new Date()){const start=new Date(now);start.setDate(start.getDate()-(start.getDay()+6)%7);const end=new Date(start);end.setDate(end.getDate()+6);return [localDate(start),localDate(end)];}
export function calendarDate(movie){return releaseEvents.get(movie.id)?.event_date||movie.premiere_date||movie.release_date;}
export function releasesThisWeek(movie,now=new Date()){const [start,end]=weekBounds(now),date=calendarDate(movie);return !!date&&date>=start&&date<=end;}
export const featureActive=(m,now=new Date())=>m.weekly_featured===true&&Date.parse(m.weekly_featured_until)>+now;
export function weeklySelection(catalog,automatic=[],now=new Date()){
 const visible=catalog.filter(m=>!m.deleted_at&&m.visibility!=='private'&&m.weekly_featured!==false);
 const toRow=m=>({id:m.id,kind:m.kind,tmdb_id:m.tmdb_id,title:m.title,year:m.year,weekly_featured:featureActive(m,now),weekly_featured_until:m.weekly_featured_until,poster:m.poster,premiere_date:m.premiere_date,events:[{type:releaseEvents.get(m.id)?.event_label||'Release',date:calendarDate(m)||'Date to be announced'}]});
 const pinned=visible.filter(m=>featureActive(m,now));

 const [start,end]=weekBounds(now);
 const rows=new Map([...pinned,...visible.filter(m=>{const d=calendarDate(m);return d&&d>=start&&d<=end;})].map(m=>[m.id,toRow(m)]));
 for(const r of automatic){const m=visible.find(m=>m.kind===(r.kind||'movie')&&m.tmdb_id===r.tmdb_id);if(m)rows.set(m.id,{...r,id:m.id,kind:m.kind,year:m.year,weekly_featured:featureActive(m,now),weekly_featured_until:m.weekly_featured_until});}
 return [...rows.values()].sort((a,b)=>Number(b.weekly_featured===true)-Number(a.weekly_featured===true)||(a.events?.[0]?.date||'').localeCompare(b.events?.[0]?.date||''));
}
