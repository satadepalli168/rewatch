import {matchesLanguageAccess,availableAudio} from './language-access.js';
import {matchesTitleKind} from './title-category.js';
export function matchesDiscoveryFilters(movie,filters={}){
 if(!matchesTitleKind(movie,filters.category))return false;
 if(Number(movie.year)>new Date().getFullYear())return false;
 if(!matchesLanguageAccess(movie,filters.language))return false;
 if(filters.year&&Number(movie.year)!==Number(filters.year))return false;
 if(filters.yearFrom&&(!Number(movie.year)||Number(movie.year)<Number(filters.yearFrom)))return false;
 if(filters.yearTo&&(!Number(movie.year)||Number(movie.year)>Math.min(Number(filters.yearTo),new Date().getFullYear())))return false;
 if(filters.genre&&filters.genre!=='Any genre'&&!movie.genres?.includes(filters.genre))return false;
 if(filters.imdbRating){const rating=movie.imdb_rating;if(typeof rating!=='number'||!Number.isFinite(rating)||rating<Number(filters.imdbRating))return false;}
 return true;
}
export function discoveryFilterFields(catalog,filters,esc){
 const select=(key,label,values,empty)=>`<label>${label}<select name="${key}" data-discovery-filter="${key}"><option value="">${empty}</option>${values.map(value=>`<option value="${esc(value)}" ${String(filters[key]||'')===String(value)?'selected':''}>${esc(({movie:'Movies',tv:'Shows',anime:'Anime'})[value]||value)}</option>`).join('')}</select></label>`;
 const languages=[...new Set(catalog.flatMap(m=>availableAudio(m)).filter(Boolean))].sort();
 const years=[...new Set(catalog.map(m=>m.year).filter(y=>Number(y)>1800&&Number(y)<=new Date().getFullYear()))].sort((a,b)=>b-a);
 const genres=[...new Set(catalog.flatMap(m=>m.genres||[]))].sort();
 const hasImdb=catalog.some(m=>typeof m.imdb_rating==='number'&&Number.isFinite(m.imdb_rating));
 return (Object.hasOwn(filters,'kind')?'':select('category','Category',['movie','tv','anime'],'All titles'))+select('language','Language',languages,'All languages')+select('yearFrom','Release year from',years,'Any year')+select('yearTo','Release year through',years,'Current year or earlier')+select('genre','Genre',genres,'All genres')+`<label>IMDb rating<select name="imdbRating" data-discovery-filter="imdbRating" ${hasImdb?'':'disabled'}><option value="">${hasImdb?'Any rating':'IMDb ratings unavailable'}</option>${hasImdb?[5,6,7,8,9].map(n=>`<option value="${n}" ${Number(filters.imdbRating)===n?'selected':''}>${n}+ / 10</option>`).join(''):''}</select>${hasImdb?'':'<small>IMDb data is not connected yet.</small>'}</label>`;
}
