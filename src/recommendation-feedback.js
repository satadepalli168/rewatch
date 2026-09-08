// Store the permanent exclusion before requesting another recommendation.
export async function rejectRecommendation(id,{save,track,context={}}){
 await save(id,{feed_hidden:true,recommend_after:null});
 try{await track('recommendation_skip',id,{...context,reason:'not_the_right_movie',permanent:true});return true;}
 catch{return false;} // The exclusion is still saved when analytics is unavailable.
}
export function hiddenTitleKeys(catalog,library){return new Set(catalog.filter(m=>library[m.id]?.feed_hidden).map(titleKey));}
export function titleKey(m){return m.tmdb_id?`${m.kind}:${m.tmdb_id}`:m.id;}
