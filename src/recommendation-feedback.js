// Store the permanent exclusion before requesting another recommendation.
export async function rejectRecommendation(id,{save,track,context={}}){
 await save(id,{feed_hidden:true,recommend_after:null});
 try{await track('recommendation_skip',id,{...context,reason:'not_the_right_movie',permanent:true,scope:'global'});return true;}
 catch{return false;} // The exclusion is still saved when analytics is unavailable.
}
export function hiddenTitleKeys(catalog,library){return new Set(catalog.filter(m=>(library[m.id]?.feed_hidden||library[m.id]?.status==='never')).map(titleKey));}
export function titleKey(m){return m.tmdb_id?`${m.kind}:${m.tmdb_id}`:m.id;}

export function feedbackSummary(events=[]){
 const right=events.filter(e=>e.type==='recommendation_helpful').length;
 const wrong=events.filter(e=>e.type==='recommendation_skip'&&e.context?.reason==='not_the_right_movie').length;
 return {right,wrong,total:right+wrong,successRate:right+wrong?Math.round(right/(right+wrong)*100):null};
}
// Helpful votes stay mood-scoped. “Not the right movie” corrects similar taste globally.
export function feedbackTaste(catalog,events,filters,library={}){
 const byId=new Map(catalog.map(m=>[m.id,m])),latest=new Map();
 for(const e of [...events].sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')))){
  const helpful=e.type==='recommendation_helpful';
  const wrong=e.type==='recommendation_skip'&&e.context?.reason==='not_the_right_movie';
  if(!helpful&&!wrong)continue;
  if(helpful&&e.context?.mood!==undefined&&e.context.mood!==filters.mood)continue;
  if(byId.has(e.title_id))latest.set(e.title_id,e);
 }
 const signals=[...latest.values()].slice(-100).map(e=>({movie:byId.get(e.title_id),weight:e.type==='recommendation_helpful'?1:-1.75}));
 for(const movie of catalog){if(library[movie.id]?.status==='never'&&!latest.has(movie.id))signals.push({movie,weight:-1});}const recentSignals=signals.slice(-100);
 return movie=>{let score=0;for(const signal of recentSignals){const source=signal.movie;if(source.id===movie.id)continue;
 const genre=movie.genres?.some(g=>source.genres?.includes(g))?1.25:0;
 const cast=movie.cast?.some(c=>source.cast?.includes(c))?1.5:0;
 const director=movie.director&&movie.director===source.director?2:0;
 const language=movie.language&&source.language&&movie.language===source.language?1:0;
 score+=signal.weight*(genre+cast+director+language);
 }return Math.max(-10,Math.min(6,score));};
}
