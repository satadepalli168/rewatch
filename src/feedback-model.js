// A small regularized logistic model trained locally from explicit user labels.
// Search/open history is a ranking hint, never treated as a positive training label.
const normalize=x=>String(x||'').normalize('NFKC').trim().toLowerCase();
function features(movie,library){
 const groups=[['producer',movie.producers||[]],['studio',movie.studios||[]],['editor',movie.editors||[]],['genre',movie.genres||[]],['cast',(movie.cast||[]).slice(0,8)],['director',[movie.director]],['language',[movie.language]],['music',[...(movie.music_directors||[]),...(movie.music_creators||[]),...(library[movie.id]?.director_cuts||[]).filter(m=>!m.removed&&!m.do_not_recommend&&['Song','Album'].includes(m.type)).map(m=>m.creator)]]];
 const values=[];for(const [kind,raw] of groups){const names=[...new Set(raw.map(normalize).filter(Boolean))];for(const name of names)values.push([kind+':'+name,1/Math.sqrt(names.length)]);}return values;
}
const sigmoid=x=>1/(1+Math.exp(-Math.max(-20,Math.min(20,x))));
export function trainFeedbackModel(catalog,library={},events=[]){
 const byId=new Map(catalog.map(m=>[m.id,m])),labels=new Map(),emphasis=new Map();
 for(const movie of catalog){const e=library[movie.id]||{};if(e.feed_hidden||e.status==='never'){labels.set(movie.id,0);emphasis.set(movie.id,2);}else if(e.rewatch_meter>=4||e.rewatch){labels.set(movie.id,1);emphasis.set(movie.id,2);}else if(e.rating>=4||e.interested){labels.set(movie.id,1);emphasis.set(movie.id,e.interested?1.5:1);}else if(e.rating>0&&e.rating<=2||e.rewatch_meter===1){labels.set(movie.id,0);emphasis.set(movie.id,1.5);}}
 for(const e of [...events].sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')))){
  if(!byId.has(e.title_id))continue;
  if(e.type==='recommendation_helpful'||e.type==='journal_update'&&e.context?.swipe_action==='interested'){labels.set(e.title_id,1);emphasis.set(e.title_id,Math.max(emphasis.get(e.title_id)||1,e.type==='recommendation_helpful'?1.25:1.5));}
  if(e.type==='recommendation_skip'&&e.context?.reason==='not_the_right_movie'||e.type==='journal_update'&&e.context?.swipe_action==='hide'){labels.set(e.title_id,0);emphasis.set(e.title_id,Math.max(emphasis.get(e.title_id)||1,2.5));}
 }
 // Current explicit exclusions always override older positive feedback.
 for(const [id] of labels){const e=library[id]||{};if(e.feed_hidden||e.status==='never'||e.rating>0&&e.rating<=2||e.rewatch_meter===1){labels.set(id,0);emphasis.set(id,Math.max(emphasis.get(id)||1,e.feed_hidden||e.status==='never'?2.5:1.5));}else if(e.rewatch_meter>=4||e.rewatch){labels.set(id,1);emphasis.set(id,Math.max(emphasis.get(id)||1,2));}else if(e.rating>=4||e.interested){labels.set(id,1);emphasis.set(id,Math.max(emphasis.get(id)||1,e.interested?1.5:1));}}
 const unique=new Map();for(const [id,y] of labels){const movie=byId.get(id),key=movie.tmdb_id?`${movie.kind}:${movie.tmdb_id}`:id;const previous=unique.get(key);unique.set(key,{id,y:previous?Math.min(previous.y,y):y,w:Math.max(previous?.w||0,emphasis.get(id)||1)});}
 const samples=[...unique.values()].slice(-400).map(({id,y,w})=>({x:features(byId.get(id),library),y,w}));
 const positive=samples.filter(s=>s.y===1).length,negative=samples.length-positive,weights=new Map();
 // Both outcomes are needed to learn a preference boundary. Rewatch / not-right samples pull harder.
 if(positive&&negative)for(let epoch=0;epoch<28;epoch++)for(const {x,y,w} of samples){const prediction=sigmoid(x.reduce((sum,[k,v])=>sum+(weights.get(k)||0)*v,0));const balance=samples.length/(2*(y?positive:negative));for(const [k,v] of x){const old=weights.get(k)||0;weights.set(k,old+.06*w*((y-prediction)*v*balance-.04*old));}}
 return {examples:samples.length,trained:!!(positive&&negative),score(movie){if(!positive||!negative)return 0;return (sigmoid(features(movie,library).reduce((sum,[k,v])=>sum+(weights.get(k)||0)*v,0))-.5)*10;}};
}
