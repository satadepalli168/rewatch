const norm=x=>String(x||'').trim().toLowerCase();
const overlap=(a=[],b=[])=>a.map(norm).filter(Boolean).some(x=>b.map(norm).includes(x));
export function swipeTaste(catalog,library={}){
 const artistMap=new Map(catalog.map(m=>[m.id,[...(m.music_directors||[]),...(m.music_creators||[]),...(library[m.id]?.director_cuts||[]).filter(c=>!c.removed&&!c.do_not_recommend&&['Song','Album'].includes(c.type)).map(c=>c.creator)]]));
 const artists=id=>artistMap.get(id)||[];
 const signals=catalog.filter(m=>library[m.id]?.interested||library[m.id]?.feed_hidden||library[m.id]?.status==='never').slice(-150);
 return movie=>{let score=0;for(const source of signals){if(source.id===movie.id)continue;const e=library[source.id],weight=e.feed_hidden||e.status==='never'?-1.5:1.25;
 const similarity=(overlap(movie.genres,source.genres)?2:0)+(overlap(movie.cast,source.cast)?1.5:0)+(movie.director&&norm(movie.director)===norm(source.director)?2:0)+(!!movie.language&&norm(movie.language)===norm(source.language)?0.75:0)+(overlap(artists(movie.id),artists(source.id))?1.5:0);
 score+=weight*similarity;
 }return Math.max(-14,Math.min(12,score));};
}
export function diversifyAfterSkip(picks,rejected){
 if(!rejected)return picks;
 const distance=m=>{
  let d=0;
  if(!overlap(m.genres,rejected.genres||[]))d+=3;
  if(!(rejected.director&&norm(m.director)===norm(rejected.director)))d+=1;
  if(!overlap(m.cast||[],rejected.cast||[]))d+=1;
  if(!(rejected.language&&norm(m.language)===norm(rejected.language)))d+=1;
  return d;
 };
 return [...picks].sort((x,y)=>distance(y)-distance(x)||picks.indexOf(x)-picks.indexOf(y));
}
