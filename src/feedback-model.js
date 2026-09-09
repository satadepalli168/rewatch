// A small regularized logistic model trained locally from explicit user labels.
// Search/open history is a ranking hint, never treated as a positive training label.
const normalize=x=>String(x||'').normalize('NFKC').trim().toLowerCase();
function features(movie,library){
 const groups=[['genre',movie.genres||[]],['cast',(movie.cast||[]).slice(0,8)],['director',[movie.director]],['language',[movie.language]],['music',[...(movie.music_creators||[]),...(library[movie.id]?.director_cuts||[]).filter(m=>!m.removed&&!m.do_not_recommend&&['Song','Album'].includes(m.type)).map(m=>m.creator)]]];
 const values=[];for(const [kind,raw] of groups){const names=[...new Set(raw.map(normalize).filter(Boolean))];for(const name of names)values.push([kind+':'+name,1/Math.sqrt(names.length)]);}return values;
}
const sigmoid=x=>1/(1+Math.exp(-Math.max(-20,Math.min(20,x))));
export function trainFeedbackModel(catalog,library={},events=[]){
 const byId=new Map(catalog.map(m=>[m.id,m])),labels=new Map();
 for(const movie of catalog){const e=library[movie.id]||{};if(e.feed_hidden||e.status==='never')labels.set(movie.id,0);else if(e.rating>=4||e.interested||e.rewatch_meter>=4)labels.set(movie.id,1);else if(e.rating>0&&e.rating<=2||e.rewatch_meter===1)labels.set(movie.id,0);}
 for(const e of [...events].sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')))){
  if(!byId.has(e.title_id))continue;
  if(e.type==='recommendation_helpful'||e.type==='journal_update'&&e.context?.swipe_action==='interested')labels.set(e.title_id,1);
  if(e.type==='recommendation_skip'&&e.context?.reason==='not_the_right_movie'||e.type==='journal_update'&&e.context?.swipe_action==='hide')labels.set(e.title_id,0);
 }
 // Current explicit exclusions always override older positive feedback.
 for(const [id] of labels){const e=library[id]||{};if(e.feed_hidden||e.status==='never'||e.rating>0&&e.rating<=2||e.rewatch_meter===1)labels.set(id,0);else if(e.rating>=4||e.interested||e.rewatch_meter>=4)labels.set(id,1);}
 const unique=new Map();for(const [id,y] of labels){const movie=byId.get(id),key=movie.tmdb_id?`${movie.kind}:${movie.tmdb_id}`:id;const previous=unique.get(key);unique.set(key,{id,y:previous?Math.min(previous.y,y):y});}
 const samples=[...unique.values()].slice(-400).map(({id,y})=>({x:features(byId.get(id),library),y}));
 const positive=samples.filter(s=>s.y===1).length,negative=samples.length-positive,weights=new Map();
 // Both outcomes are needed to learn a preference boundary.
 if(positive&&negative)for(let epoch=0;epoch<24;epoch++)for(const {x,y} of samples){const prediction=sigmoid(x.reduce((sum,[k,v])=>sum+(weights.get(k)||0)*v,0));const balance=samples.length/(2*(y?positive:negative));for(const [k,v] of x){const old=weights.get(k)||0;weights.set(k,old+.06*((y-prediction)*v*balance-.04*old));}}
 return {examples:samples.length,trained:!!(positive&&negative),score(movie){if(!positive||!negative)return 0;return (sigmoid(features(movie,library).reduce((sum,[k,v])=>sum+(weights.get(k)||0)*v,0))-.5)*10;}};
}
