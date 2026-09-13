// Bound passive signals so repeated searches cannot overwhelm explicit feedback.
// Browse affinity stays below rewatch / interested / saved / similarity boosts.
export function browseTaste(catalog,events=[]){
 const byId=new Map(catalog.map(m=>[m.id,m])),weights=new Map();
 for(const event of [...events].sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||''))).filter(e=>e.type==='recommendation'&&e.context?.placement==='browse'&&['browse_open','browse_search'].includes(e.context?.interaction)).slice(-40)){
  const ids=event.context.interaction==='browse_open'?[event.title_id]:(event.context?.title_ids||[]).slice(0,5);
  for(const id of ids)if(byId.has(id))weights.set(id,Math.min(1.5,(weights.get(id)||0)+(event.context.interaction==='browse_open'?.75:.2)));
 }
 return movie=>{let score=0;for(const [id,weight] of weights){const source=byId.get(id);score+=weight*((movie.genres||[]).some(g=>source.genres?.includes(g))*.4+Number(!!movie.director&&movie.director===source.director)*.85+(movie.cast||[]).some(c=>source.cast?.includes(c))*.6+(!!movie.language&&movie.language===source.language)*.25);}return Math.min(3,score);};
}
