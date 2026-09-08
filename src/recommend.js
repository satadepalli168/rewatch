import {hiddenTitleKeys,titleKey} from './recommendation-feedback.js';
import {availableOn} from './streaming.js';
import {feedEligible} from './feed.js';
import {contentTaste} from './content-similarity.js';
export function recommend(catalog, filters, library={}, events=[], excluded=[], now=Date.now()) {
 const helpful=new Map(),skipped=new Map();for(const e of events){const counts=e.type==='recommendation_helpful'?helpful:e.type==='recommendation_skip'?skipped:null;if(counts)counts.set(e.title_id,(counts.get(e.title_id)||0)+1);}
 const hidden=hiddenTitleKeys(catalog,library);
 const tasteMatch=contentTaste(catalog,library);
 const favoriteFilms=catalog.map(movie=>({movie,moments:(library[movie.id]?.director_cuts||[]).filter(c=>c.starred)})).filter(f=>f.moments.length);
 return catalog.filter(m=>!hidden.has(titleKey(m))&&availableOn(m,filters.service,filters.region)&&!excluded.includes(m.id)&&feedEligible(library[m.id],now)&&library[m.id]?.rewatch_meter!==1).filter(m=>(filters.genre==='Any genre'||m.genres.includes(filters.genre))&&(filters.language==='Any language'||m.language===filters.language)&&(filters.kind==='all'||m.kind===filters.kind)&&(!filters.time||m.runtime!=null&&m.runtime<=Number(filters.time))).map(m=>{
  const reasons=[];let score=0;
  if(m.moods?.includes(filters.mood)){score+=5;reasons.push(`Fits your ${filters.mood.toLowerCase()} mood`);}
  const match=tasteMatch(m);
  if(match){score+=match.score;reasons.unshift(match.reason);}
  const meter=library[m.id]?.rewatch_meter;
  if(meter){score+={2:-5,3:0,4:3,5:5}[meter]||0;if(meter>=4)reasons.unshift(meter===5?'Saved in your personal gallery':'You said you’d watch this again');}
  else if(library[m.id]?.rewatch){score+=2;reasons.push('One of your rewatch favorites');}
  let momentBoost=0,momentReason='';
  for(const {movie,moments} of favoriteFilms){
   if(movie.id===m.id)continue;
   const song=moments.find(c=>c.type==='Song');
   const overlap=m.genres.some(g=>movie.genres.includes(g));
   const director=!!m.director&&m.director===movie.director;
   const tags=moments.flatMap(c=>c.tags||[]);
   const tagMatch=[...m.genres,...(m.moods||[])].some(t=>tags.includes(t.toLowerCase()));
   const boost=(overlap?2:0)+(director?2:0)+(song&&m.genres.includes('Music')?2:0)+(tagMatch?2:0);
   if(boost>momentBoost){momentBoost=boost;momentReason=tagMatch?'Matches the tags on your starred moments':song&&m.genres.includes('Music')?`A music-led film because you starred “${song.title}”`:director?`More from ${m.director}, whose film moments you starred`:`Shares genres with ${movie.title}, where you starred a ${song?'song':'moment'}`;}
  }
  if(momentBoost){score+=Math.min(momentBoost,6);reasons.unshift(momentReason);}
  if(filters.company==='Family'&&m.genres.includes('Family')){score+=3;reasons.push('A family-themed story — check the age rating');}
  if(filters.company==='Friends'&&m.genres.some(g=>['Comedy','Action'].includes(g))){score+=2;reasons.push('A lively choice to share with friends');}
  if(filters.environment==='Cozy indoors'&&m.moods?.includes('Relaxed'))score++;
  if(filters.holiday==='Holiday'&&m.genres.includes('Family'))score++;
  score+=(helpful.get(m.id)||0);
  score-=(skipped.get(m.id)||0)*3;
  if(library[m.id]?.saved){score+=4;reasons.unshift('From your journal');}
  return {...m,score,reasons:reasons.length?reasons:['A discovery from your selected filters']};
 }).sort((a,b)=>b.score-a.score);
}
