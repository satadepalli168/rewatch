import {RECOMMENDATION_CONFIG} from './recommendation/config.js';
import {titleKey} from './recommendation-feedback.js';
// Exposure is not dislike. Rotate recent suggestions behind unseen matches.
export function recentRecommendationKeys(catalog,events=[],now=Date.now()){
 const byId=new Map(catalog.map(m=>[m.id,m])),seen=new Set();
 for(const e of events){const age=now-Date.parse(e.created_at);if(!Number.isFinite(age)||age<0||age>RECOMMENDATION_CONFIG.recentDays*86400000||e.type!=='recommendation')continue;
 const interaction=e.context?.interaction;
 if(interaction==='browse_search')continue;
 const ids=[e.title_id,...(interaction==='browse_impression'?e.context?.title_ids||[]:[])];
 for(const id of ids){const movie=byId.get(id);if(movie)seen.add(titleKey(movie));}
 }return seen;
}
