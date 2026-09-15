import {titleMoodFit} from './title-mood-evidence.js';
import {matchesLanguageAccess,availableAudio} from './language-access.js';
import {matchesTitleKind} from './title-category.js';
import {buildTasteProfile} from './recommendation/taste-profile.js';
import {scoreComponents,diversify} from './recommendation/scoring.js';
import {recentRecommendationKeys} from './recommendation-freshness.js';
import {isReleased} from './release-eligibility.js';
import {trainFeedbackModel} from './feedback-model.js';
import {browseTaste} from './browse-taste.js';
import {hiddenTitleKeys,titleKey,feedbackTaste} from './recommendation-feedback.js';
import {availableOn} from './streaming.js';
import {feedEligible} from './feed.js';
import {contentTaste} from './content-similarity.js';
const contexts=new WeakMap();
const memoizeTitle=fn=>{const results=new Map();return movie=>{if(!results.has(movie.id))results.set(movie.id,fn(movie));return results.get(movie.id);};};
function tasteContext(catalog,library,events){
 const signature=JSON.stringify(Object.entries(library).map(([id,e])=>[id,e.status,e.rating,e.saved,e.interested,e.feed_hidden,e.journal_removed,e.rewatch,e.rewatch_meter,e.director_cuts]));
 const eventSignature=JSON.stringify(events.filter(e=>e.type==='recommendation_helpful'||e.type==='recommendation_skip'||e.type==='journal_update'&&e.context?.swipe_action||e.type==='recommendation'&&e.context?.placement==='browse'&&['browse_open','browse_search'].includes(e.context?.interaction)).map(e=>[e.id,e.type,e.title_id,e.created_at,e.context]));
 const old=contexts.get(catalog);
 if(old&&old.signature===signature&&old.eventSignature===eventSignature)return old;
 const value={signature,eventSignature,taste:buildTasteProfile(catalog,library),learned:trainFeedbackModel(catalog,library,events),browseMatch:browseTaste(catalog,events),tasteMatch:contentTaste(catalog,library)};
 value.learned.score=memoizeTitle(value.learned.score);value.tasteMatch=memoizeTitle(value.tasteMatch);value.browseMatch=memoizeTitle(value.browseMatch);
 contexts.set(catalog,value);return value;
}
export function recommend(catalog, filters, library={}, events=[], excluded=[], now=Date.now(),tasteCatalog=catalog) {
 const {learned,browseMatch,tasteMatch,taste}=tasteContext(tasteCatalog,library,events);
 const helpful=new Map(),skipped=new Map();for(const e of events){const counts=e.type==='recommendation_helpful'?helpful:e.type==='recommendation_skip'?skipped:null;if(counts)counts.set(e.title_id,(counts.get(e.title_id)||0)+1);}
 const hidden=hiddenTitleKeys(tasteCatalog,library),recent=recentRecommendationKeys(tasteCatalog,events,now);
 const feedbackMatch=feedbackTaste(tasteCatalog,events,filters,library);
 const favoriteFilms=tasteCatalog.map(movie=>({movie,moments:(library[movie.id]?.director_cuts||[]).filter(c=>c.starred&&!c.removed&&!c.do_not_recommend&&!c.catalog_unavailable)})).filter(f=>f.moments.length&&!library[f.movie.id]?.journal_removed&&!library[f.movie.id]?.feed_hidden&&library[f.movie.id]?.status!=='never');
 const ranked=catalog.filter(m=>isReleased(m,new Date(now))&&!hidden.has(titleKey(m))&&availableOn(m,filters.service,filters.region)&&!excluded.includes(m.id)&&feedEligible(library[m.id],now)&&library[m.id]?.rewatch_meter!==1&&!(library[m.id]?.rating>0&&library[m.id].rating<=2.5)).filter(m=>(filters.genre==='Any genre'||m.genres.includes(filters.genre))&&matchesLanguageAccess(m,filters.language)&&matchesTitleKind(m,filters.kind)&&(!filters.time||m.runtime!=null&&m.runtime<=Number(filters.time))).map(m=>{
  const reasons=[];const feedbackScore=feedbackMatch(m);let score=feedbackScore;const learnedScore=learned.score(m);score+=learnedScore;if(learnedScore>1)reasons.push('Matches patterns learned from your feedback');const browsing=browseMatch(m);if(browsing){score+=browsing;reasons.push('Matches films you explored in Browse');}if(feedbackScore>0)reasons.push('Similar to suggestions you marked right');
  if(feedbackScore<0)reasons.push('Avoids patterns from picks you said weren’t right');
  if(filters.mood&&titleMoodFit(m,filters.mood)===1){score+=3;reasons.push(`Fits your ${filters.mood.toLowerCase()} mood`);}
  const match=tasteMatch(m);
  if(match){score+=match.score;reasons.unshift(match.reason);}
  // Direct library signals: rewatch > interested > saved > watchlist.
  const meter=library[m.id]?.rewatch_meter;
  if(meter){score+={2:-6,3:0,4:6,5:8}[meter]||0;if(meter>=4)reasons.unshift(meter===5?'Saved in your personal gallery':'You said you’d watch this again');}
  else if(library[m.id]?.rewatch){score+=6;reasons.unshift('One of your rewatch favorites');}
  if(library[m.id]?.interested&&!library[m.id]?.feed_hidden){score+=5;reasons.unshift('You marked this Interested');}
  if(library[m.id]?.saved&&!library[m.id]?.journal_removed){score+=3.5;reasons.unshift('From your journal');}
  if(library[m.id]?.status==='watchlist'&&!library[m.id]?.journal_removed){score+=2.5;reasons.unshift('On your Want to watch list');}
  // Song / starred-moment affinity stays below collection signals.
  let momentBoost=0,momentReason='';
  for(const {movie,moments} of favoriteFilms){
   if(movie.id===m.id)continue;
   const song=moments.find(c=>['Song','Album'].includes(c.type));
   const norm=s=>String(s||'').trim().toLowerCase();const artists=new Set(moments.filter(c=>['Song','Album'].includes(c.type)&&c.creator).map(c=>norm(c.creator)));const sharedArtist=(library[m.id]?.director_cuts||[]).find(c=>!c.removed&&!c.catalog_unavailable&&['Song','Album'].includes(c.type)&&artists.has(norm(c.creator)));
   const overlap=m.genres.some(g=>movie.genres.includes(g));
   const director=!!m.director&&m.director===movie.director;
   const tags=moments.flatMap(c=>c.tags||[]);
   const tagMatch=[...m.genres,...(m.moods||[])].some(t=>tags.includes(t.toLowerCase()));
   const boost=(sharedArtist?3.5:0)+(overlap?1.5:0)+(director?1.5:0)+(song&&m.genres.includes('Music')?1.5:0)+(tagMatch?1.5:0);
   if(boost>momentBoost){momentBoost=boost;momentReason=sharedArtist?`Music by ${sharedArtist.creator}, an artist in your favorites`:tagMatch?'Matches the tags on your starred moments':song&&m.genres.includes('Music')?`A music-led film because you starred “${song.title}”`:director?`More from ${m.director}, whose film moments you starred`:`Shares genres with ${movie.title}, where you starred a ${song? song.type.toLowerCase():'moment'}`;}
  }
  if(momentBoost){score+=Math.min(momentBoost,4);reasons.unshift(momentReason);}
  if(filters.company==='Family'&&m.genres.includes('Family')){score+=2;reasons.push('A family-themed story — check the age rating');}
  if(filters.company==='Friends'&&m.genres.some(g=>['Comedy','Action'].includes(g))){score+=1.5;reasons.push('A lively choice to share with friends');}
  if(filters.environment==='Cozy indoors'&&m.moods?.includes('Relaxed'))score+=.5;
  if(filters.holiday==='Holiday'&&m.genres.includes('Family'))score+=.5;
  score+=(helpful.get(m.id)||0)*1.25;
  score-=(skipped.get(m.id)||0)*5;
  const result=scoreComponents(m,{filters,entry:library[m.id],taste,existingScore:score,recent:recent.has(titleKey(m)),now});
  const explanation=[...reasons,...result.reasons].filter((r,i,a)=>a.indexOf(r)===i).slice(0,2);return {...m,score:result.score,reasons:explanation.length?explanation:['A discovery from your selected filters'],recommendationConfidence:result.confidence,...(import.meta.env?.DEV?{recommendationDebug:result.components}:{})};
 }).sort((a,b)=>{return Number(recent.has(titleKey(a)))-Number(recent.has(titleKey(b)))||b.score-a.score;});
 const fresh=ranked.filter(m=>!recent.has(titleKey(m))),seen=ranked.filter(m=>recent.has(titleKey(m)));return [...diversify(fresh,filters),...diversify(seen,filters)];
}
