import {setLanguagePolicy} from './language-access.js';
import {matchesDiscoveryFilters} from './discovery-filters.js';
import {recommend} from './recommend.js';
import {untouchedTitles} from './feed.js';
import {swipeTaste,diversifyAfterSkip} from './swipe-taste.js';
let catalog=[];
self.onmessage=({data:d})=>{try{if(d.languagePolicy)setLanguagePolicy(d.languagePolicy);
 if(d.catalog)catalog=d.catalog;
 const ids=d.ids?new Set(d.ids):null;
 const candidates=d.swipe?untouchedTitles(catalog,d.library).filter(m=>(!ids||ids.has(m.id))&&matchesDiscoveryFilters(m,d.filters)):ids?catalog.filter(m=>ids.has(m.id)):catalog;
 let picks=recommend(candidates,d.filters,d.library,d.events,d.excluded,d.now,catalog);
 if(d.swipe){const score=swipeTaste(catalog,d.library);picks=picks.map(m=>({...m,score:m.score+score(m)})).sort((a,b)=>b.score-a.score);picks=diversifyAfterSkip(picks,catalog.find(m=>m.id===d.lastSkip));}
 self.postMessage({id:d.id,picks:picks.map(({id,score,reasons})=>({id,score,reasons}))});
 }catch(error){self.postMessage({id:d.id,error:error.message});}};
