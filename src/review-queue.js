import {matchesTitleKind} from './title-category.js';
export function reviewQueue(catalog,library={},filters={kind:'movie',language:'Any language'},seen=[]){
 const skipped=new Set(seen);
 return catalog.filter(m=>matchesTitleKind(m,filters.kind)&&(filters.language==='Any language'||m.language===filters.language)&&!skipped.has(m.id)&&!library[m.id]?.review?.trim()&&library[m.id]?.status!=='never'&&!library[m.id]?.feed_hidden)
 .sort((a,b)=>Number(library[b.id]?.status==='watched')-Number(library[a.id]?.status==='watched')||Number(library[b.id]?.rating>0)-Number(library[a.id]?.rating>0)||a.title.localeCompare(b.title))
 .map(m=>({...m,reasons:['Share what stayed with you']}));
}
export function clearRecommendationSelections(region='IN'){return {region,service:'Any service',mood:'',genre:'Any genre',language:'Any language',company:'Any company',time:'',kind:'all',environment:'Any environment',holiday:'Any occasion'};}
