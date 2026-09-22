import {weekBounds,calendarDate,localDate,featureActive} from './weekly-selection.js';
import {isReleased} from './release-eligibility.js';
export const hasRecordedTake=entry=>!!entry?.status||entry?.rating!=null;
export const recommendationActionLabel=entry=>hasRecordedTake(entry)?'More about the film':'Your Take';
const majorNames=['prabhas','mahesh babu','allu arjun','n.t. rama rao','n. t. rama rao','rajinikanth','vijay','ajith','suriya','karthi','vikram','dhanush','chiranjeevi','ram charan','pawan kalyan','kamal haasan','tom cruise','brad pitt','leonardo dicaprio','christian bale','robert downey jr.','ryan gosling','ryan reynolds','tom holland','zendaya','timothée chalamet','anne hathaway','scarlett johansson','dwayne johnson','margot robbie'];
export function upcomingTitles(catalog,highlights=[],now=new Date()){
 const featured=new Map(highlights.map(m=>[m.id,m]));const today=localDate(now),[start,end]=weekBounds(now);const inWeek=m=>{const d=calendarDate(m);return d&&d>=start&&d<=end;};
 const score=m=>(m.push_to_announcement?1000:0)+(featured.has(m.id)?100:0)+(m.cast||[]).slice(0,5).filter(name=>majorNames.some(star=>name.toLowerCase().includes(star))).length*10;
 return catalog.filter(m=>!m.deleted_at&&m.visibility!=='private'&&(m.push_to_announcement||(!inWeek(m)&&!featureActive(m,now)&&((featured.get(m.id)?.event_date>today)||(!isReleased(m,now)&&(featured.has(m.id)||m.release_date))))))
 .map(m=>({...featured.get(m.id),...m,release_priority:score(m),display_date:featured.get(m.id)?.event_date||m.release_date,source:featured.get(m.id)?.source||m.source_url}))
 .sort((a,b)=>score(b)-score(a)||(a.display_date||'9999').localeCompare(b.display_date||'9999')||a.title.localeCompare(b.title));
}
