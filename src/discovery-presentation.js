import {isReleased} from './release-eligibility.js';
export const hasRecordedTake=entry=>!!entry?.status||entry?.rating!=null;
export const recommendationActionLabel=entry=>hasRecordedTake(entry)?'More about the film':'Your Take';
export function upcomingTitles(catalog,highlights=[],now=new Date()){
 const featured=new Map(highlights.map(m=>[m.id,m]));
 return catalog.filter(m=>!m.deleted_at&&m.visibility!=='private'&&!isReleased(m,now)&&(featured.has(m.id)||m.release_date))
 .map(m=>({...featured.get(m.id),...m,source:m.source_url||featured.get(m.id)?.source}))
 .sort((a,b)=>(a.release_date||'9999').localeCompare(b.release_date||'9999')||a.title.localeCompare(b.title));
}
