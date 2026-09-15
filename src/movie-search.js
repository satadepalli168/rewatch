import {matchesLanguageAccess,availableAudio} from './language-access.js';
import {isReleased} from './release-eligibility.js';
const normalize=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function searchMovies(catalog,query,{language='',titlesOnly=false}={}){
 const q=normalize(query),tokens=q.split(' ').filter(Boolean);
 if(!q)return catalog.filter(m=>isReleased(m)&&matchesLanguageAccess(m,language));
 return catalog.filter(m=>isReleased(m)&&matchesLanguageAccess(m,language)).map(m=>{
  const title=normalize(m.title);const metadata=titlesOnly?'':normalize([m.director,m.language,m.year,m.kind,...(m.cast||[]),...(m.genres||[])].filter(Boolean).join(' '));
  const score=title===q?4:title.startsWith(q)?3:tokens.every(t=>title.includes(t))?2:!titlesOnly&&tokens.every(t=>(title+' '+metadata).includes(t))?1:0;
  return {movie:m,score};
 }).filter(r=>r.score).sort((a,b)=>b.score-a.score||String(a.movie.title).localeCompare(String(b.movie.title))).map(r=>r.movie);
}
