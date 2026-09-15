import {clamp} from './config.js';
export function buildTasteProfile(catalog,library){
 const maps={genres:new Map(),languages:new Map(),actors:new Map(),directors:new Map(),kinds:new Map(),music_directors:new Map(),producers:new Map(),studios:new Map(),editors:new Map()};let examples=0,runtime=0,runtimeWeight=0,rewatches=0;
 const add=(map,key,w)=>{if(key)map.set(key,(map.get(key)||0)+w);};
 // Priority: rewatch > interested > saved/watchlist > rating; exclusions demote strongly.
 for(const m of catalog){const e=library[m.id];if(!e||e.journal_removed)continue;const w=e.status==='never'||e.feed_hidden?-5:e.rewatch_meter>=4||e.rewatch?5:e.interested?3.5:e.rating!=null?(e.rating-3)*2:e.saved||e.status==='watchlist'?2:0;if(!w)continue;examples++;
 for(const g of m.genres||[])add(maps.genres,g,w);add(maps.languages,m.language,w);add(maps.directors,m.director,w);add(maps.kinds,m.kind,w);for(const a of (m.cast||[]).slice(0,8))add(maps.actors,a,w);
 for(const key of ['music_directors','producers','studios','editors'])for(const name of m[key]||[])add(maps[key],name,w);
 if(w>0&&m.runtime){runtime+=m.runtime*w;runtimeWeight+=w;}if(e.rewatch||e.rewatch_meter>=4)rewatches++;
 }
 const scales=new Map(Object.values(maps).map(map=>[map,Math.max(4,...[...map.values()].map(Math.abs))]));
 const affinity=(map,keys)=>{const max=scales.get(map);return keys.length?keys.reduce((n,k)=>n+(map.get(k)||0)/max,0)/keys.length:0;};
 return {examples,averagePreferredRuntime:runtimeWeight?runtime/runtimeWeight:null,familiarityPreference:examples?rewatches/examples:0,
 genreWeights:maps.genres,languageWeights:maps.languages,favoriteActors:maps.actors,favoriteDirectors:maps.directors,
 genreAffinity:m=>affinity(maps.genres,m.genres||[]),
 affinity:m=>clamp(.5+affinity(maps.genres,m.genres||[])*.24+affinity(maps.languages,[m.language])*.18+affinity(maps.directors,[m.director])*.2+affinity(maps.actors,(m.cast||[]).slice(0,8))*.2+affinity(maps.music_directors,m.music_directors||[])*.1+affinity(maps.producers,m.producers||[])*.035+affinity(maps.studios,m.studios||[])*.01+affinity(maps.editors,m.editors||[])*.035)
 };
}
