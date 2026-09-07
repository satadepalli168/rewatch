export function recommend(catalog, filters, library={}, events=[], excluded=[]) {
 const preferred=Object.entries(library).filter(([,v])=>v.rewatch||v.rating>=4).flatMap(([id])=>catalog.find(m=>m.id===id)?.genres||[]);
 return catalog.filter(m=>(filters.genre==='Any genre'||m.genres.includes(filters.genre))&&(filters.language==='Any language'||m.language===filters.language)&&(filters.kind==='all'||m.kind===filters.kind)&&(!filters.time||m.runtime!=null&&m.runtime<=Number(filters.time))).map(m=>{
  const reasons=[];let score=0;
  if(m.moods?.includes(filters.mood)){score+=5;reasons.push(`Fits your ${filters.mood.toLowerCase()} mood`);}
  if(m.genres.some(g=>preferred.includes(g))){score+=3;reasons.push('Similar to stories you loved');}
  if(library[m.id]?.rewatch){score+=2;reasons.push('One of your rewatch favorites');}
  if(filters.company==='Family'&&m.genres.includes('Family')){score+=3;reasons.push('A family-themed story — check the age rating');}
  if(filters.company==='Friends'&&m.genres.some(g=>['Comedy','Action'].includes(g))){score+=2;reasons.push('A lively choice to share with friends');}
  if(filters.environment==='Cozy indoors'&&m.moods?.includes('Relaxed'))score++;
  if(filters.holiday==='Holiday'&&m.genres.includes('Family'))score++;
  score+=events.filter(e=>e.title_id===m.id&&e.type==='recommendation_helpful').length;
  score-=events.filter(e=>e.title_id===m.id&&e.type==='recommendation_skip').length*3;
  if(excluded.includes(m.id))score-=100;
  return {...m,score,reasons:reasons.length?reasons:['A discovery from your selected filters']};
 }).sort((a,b)=>b.score-a.score);
}
