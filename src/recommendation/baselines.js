import {qualityScore} from './scoring.js';
const overlap=(a=[],b=[])=>{const wanted=new Set(b);return a.filter(value=>wanted.has(value)).length;};
export function popularityBaseline(catalog,{kind='all',language='Any language'}={}){
 return catalog.filter(m=>(kind==='all'||m.kind===kind)&&(language==='Any language'||m.language===language)).map(m=>({...m,baselineScore:qualityScore(m)*(1+Math.log10(1+Number(m.vote_count||m.imdb_votes||0)))})).sort((a,b)=>b.baselineScore-a.baselineScore);
}
export function contentBaseline(catalog,seedTitles=[]){
 const genres=seedTitles.flatMap(m=>m.genres||[]),cast=seedTitles.flatMap(m=>m.cast||[]),directors=seedTitles.map(m=>m.director).filter(Boolean),languages=seedTitles.map(m=>m.language).filter(Boolean);
 return catalog.map(m=>({...m,baselineScore:overlap(m.genres,genres)*3+overlap(m.cast,cast)*2+overlap([m.director],directors)*2+overlap([m.language],languages)})).sort((a,b)=>b.baselineScore-a.baselineScore||a.title.localeCompare(b.title));
}
