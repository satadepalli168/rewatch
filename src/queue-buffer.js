import {matchesTitleKind} from './title-category.js';
import {availableOn} from './streaming.js';
import {feedEligible,swipeStatusTitles} from './feed.js';
import {matchesDiscoveryFilters} from './discovery-filters.js';
import {matchesLanguageAccess} from './language-access.js';
import {hiddenTitleKeys,titleKey} from './recommendation-feedback.js';
// The buffer retains ready cards during ranking, never across different filters.
export class QueueBuffer {
 constructor(){this.rows=[];this.key=null;}
 replace(rows,filters){this.rows=rows.slice(0,60);this.key=JSON.stringify(filters);}
 consume(id){this.rows=this.rows.filter(m=>m.id!==id);}
 visible(catalog,library,excluded,filters){
  if(this.key!==JSON.stringify(filters))return [];
  const allowed=new Set(swipeStatusTitles(catalog,library,filters.swipeStatus).map(m=>m.id));
  const hidden=hiddenTitleKeys(catalog,library);
  return this.rows.filter(m=>allowed.has(m.id)&&(filters.swipeStatus||(!hidden.has(titleKey(m))&&!excluded.includes(m.id)&&feedEligible(library[m.id])))&&matchesLanguageAccess(m)&&matchesDiscoveryFilters(m,filters)&&matchesTitleKind(m,filters.kind)&&availableOn(m,filters.service,filters.region)&&(!filters.time||m.runtime&&m.runtime<=Number(filters.time)));
 }
}

export async function readQueue(db,userId,fingerprint){
 if(!db||!userId)return [];const {data,error}=await db.from('recommendation_buffers').select('title_ids,fingerprint,updated_at').eq('user_id',userId).maybeSingle();
 if(error||!data||data.fingerprint!==fingerprint||!Number.isFinite(Date.parse(data.updated_at))||Date.parse(data.updated_at)>Date.now()+60000||Date.now()-Date.parse(data.updated_at)>86400000)return [];
 return data.title_ids;
}
let pendingWrite=Promise.resolve();
export async function persistQueue(db,userId,fingerprint,rows){
 if(!db||!userId)return;const payload={user_id:userId,fingerprint,title_ids:rows.slice(0,60).map(m=>m.id),updated_at:new Date().toISOString()};
 pendingWrite=pendingWrite.catch(()=>{}).then(()=>db.from('recommendation_buffers').upsert(payload));return pendingWrite;
}
