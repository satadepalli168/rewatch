import {normalizeMood} from './recommendation/moods.js';
export const moodWorkKey=m=>m.mood_work_key||(m.tmdb_id?`${m.kind}:${m.tmdb_id}`:m.id);
export function titleMoodFit(movie,mood){
 if(!mood)return .5;const name=normalizeMood(mood),evidence=movie.mood_evidence?.[name];
 if(evidence?.responses>=5)return Number(evidence.median_response);
 return (movie.moods||[]).map(normalizeMood).includes(name)?1:0;
}
export async function attachMoodEvidence(db,rows){
 if(!db||!rows.length)return rows;const keys=[...new Set(rows.map(moodWorkKey))],all=[];
 for(let i=0;i<keys.length;i+=200){const {data,error}=await db.from('title_mood_evidence').select('work_key,mood,responses,median_response').in('work_key',keys.slice(i,i+200));if(error)return rows;all.push(...data);}
 const index=new Map();for(const e of all){if(!index.has(e.work_key))index.set(e.work_key,{});index.get(e.work_key)[e.mood]=e;}
 return rows.map(m=>({...m,mood_evidence:index.get(moodWorkKey(m))||{}}));
}
