import {contentTaste} from './content-similarity.js';
import {feedEligible} from './feed.js';
export function similarTitles(catalog,id,library={}){
 const match=contentTaste(catalog,{[id]:{rating:5}});
 return catalog.filter(m=>m.id!==id&&feedEligible(library[m.id])&&library[m.id]?.rewatch_meter!==1).map(m=>({movie:m,match:match(m)})).filter(r=>r.match).sort((a,b)=>b.match.similarity-a.match.similarity||a.movie.title.localeCompare(b.movie.title)).map(({movie,match})=>({...movie,reason:match.reason.replace('because you loved','because you chose').replace('a story you loved','your selected story')}));
}
