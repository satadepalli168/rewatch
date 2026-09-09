import {isReleased} from './release-eligibility.js';
export const hasRecordedTake=entry=>!!entry?.status||entry?.rating!=null;
export const recommendationActionLabel=entry=>hasRecordedTake(entry)?'More about the film':'Your Take';
export function upcomingTitles(catalog,highlights=[],now=new Date()){
 const end=new Date(now);end.setDate(end.getDate()+90);
 const horizon=[end.getFullYear(),String(end.getMonth()+1).padStart(2,'0'),String(end.getDate()).padStart(2,'0')].join('-');
 const featured=new Map(highlights.map(m=>[m.id,m]));
 return catalog.filter(m=>!m.deleted_at&&m.visibility!=='private'&&!isReleased(m,now)&&(featured.has(m.id)||(m.release_date&&m.release_date<=horizon)))
 .map(m=>({...featured.get(m.id),...m,source:m.source_url||featured.get(m.id)?.source}))
 .sort((a,b)=>(a.release_date||'9999').localeCompare(b.release_date||'9999')||a.title.localeCompare(b.title));
}
