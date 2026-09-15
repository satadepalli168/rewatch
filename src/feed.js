import {matchesLanguageAccess,availableAudio} from './language-access.js';
export const swipeLanguages=['Telugu','Hindi','English','Tamil','Malayalam','Kannada','Japanese'];
export const DAY=24*60*60*1000;
const swipeCatalogs=new WeakMap();
export function swipeCatalog(catalog){if(!swipeCatalogs.has(catalog))swipeCatalogs.set(catalog,catalog.filter(m=>m.kind==='movie'&&(m.year>=2000||(m.studios||[]).some(s=>/\b(disney|marvel|lucasfilm)\b/i.test(s)))&&matchesLanguageAccess(m,swipeLanguages)));return swipeCatalogs.get(catalog);}
export function feedEligible(entry={},now=Date.now()){
 return entry.status!=='never'&&!entry.feed_hidden&&(!entry.recommend_after||Date.parse(entry.recommend_after)<=now);
}
export function swipePatch(action,now=Date.now()){
 if(action==='hide')return {feed_hidden:true,recommend_after:null};
 if(action==='later')return {recommend_after:new Date(now+7*DAY).toISOString()};
 if(action==='interested')return {interested:true,recommend_after:new Date(now+DAY).toISOString()};
 if(action==='save')return {saved:true,recommend_after:new Date(now+DAY).toISOString()};
 if(action==='restore')return {feed_hidden:false,recommend_after:null};
 throw new Error('Unknown swipe action');
}
export function swipeQueueAction(action){
 if(action==='interested')return 'interested';
 if(action==='hide')return 'not_interested';
 return null;
}

// Swipe is an intake queue: an existing rating or status ends intake across editions.
export function untouchedTitles(catalog,library={}){
 const key=m=>m.tmdb_id?`${m.kind}:${m.tmdb_id}`:m.id;
 const touched=new Set(catalog.filter(m=>{const e=library[m.id]||{};return !!e.status||e.rating>0||e.rewatch||e.rewatch_meter!=null;}).map(key));
 return catalog.filter(m=>!touched.has(key(m)));
}

export function swipeStatusTitles(catalog,library={},status=''){if(!Array.isArray(status)){if(!status)return untouchedTitles(catalog,library);status=status==='all'?['new','watchlist','watched','never','unwatched']:[status];}const fresh=new Set(status.includes('new')?untouchedTitles(catalog,library).filter(m=>feedEligible(library[m.id])).map(m=>m.id):[]);return catalog.filter(m=>fresh.has(m.id)||status.some(value=>value==='never'?(library[m.id]?.status==='never'||library[m.id]?.feed_hidden):value!=='new'&&library[m.id]?.status===value));}
