import {RECOMMENDATION_WEIGHTS as weights,RECOMMENDATION_CONFIG as config,clamp} from './config.js';
import {normalizeMood,selectedMoodProfile} from './moods.js';
export function qualityScore(movie,entry={}){
 if(entry.status==='watched'&&entry.rating!=null)return clamp(entry.rating/5);
 const imdb=Number(movie.imdb_rating),imdbVotes=Number(movie.imdb_votes);
 const useImdb=imdb>=1&&imdb<=10&&imdbVotes>0;
 const rating=useImdb?imdb:Number(movie.vote_average),votes=useImdb?imdbVotes:Number(movie.vote_count);
 if(!Number.isFinite(rating)||rating<=0||rating>10||!Number.isFinite(votes)||votes<=0)return .6;
 // Shrink small samples toward a neutral prior, without counting two sources twice.
 return clamp((rating*votes+6*250)/(votes+250)/10);
}
export function contextScore(m,f){let n=.5;const has=g=>m.genres?.includes(g);if(f.company==='Family'&&has('Family'))n+=.2;if(f.company==='Partner'&&['Romance','Comedy','Drama','Thriller'].some(has))n+=.1;if(f.company==='Friends'&&['Comedy','Action','Horror','Thriller'].some(has))n+=.15;if(f.environment==='Cozy indoors'&&['Comedy','Drama','Romance','Mystery'].some(has))n+=.1;if(f.environment==='On the move'&&m.runtime&&m.runtime<=100)n+=.15;if(f.holiday==='Holiday'&&has('Family'))n+=.1;return clamp(n);}
export function scoreComponents(m,{filters,entry={},taste,existingScore,recent,now}){
 const mood=selectedMoodProfile(filters.mood),affinity=taste.affinity(m),genres=m.genres||[];
 const familiar=entry.rating>=4||entry.rewatch||entry.rewatch_meter>=4?1:entry.status==='watched'?.3:0;
 const genreFit=genres.reduce((n,g)=>n+(mood.genres[g]||0),0)/Math.max(1,Math.sqrt(genres.length));
 const text=String(m.overview||'').toLowerCase();const thematic=mood.themes.some(t=>text.includes(t))?.15:0;
 const runtime=mood.runtimePreference&&m.runtime?clamp((mood.runtimePreference-m.runtime)/100,-.3,.15):0;
 const exactTag=(m.moods||[]).map(normalizeMood).includes(normalizeMood(filters.mood))?.15:0;
 const moodFit=clamp(.4+genreFit*.3+thematic+runtime+exactTag+mood.familiarity*(familiar*.3+Math.max(0,affinity-.5)*.4));
 const last=Date.parse(entry.last_watched_at||entry.lastWatchedAt||'');const justWatched=Number.isFinite(last)&&now-last>=0&&now-last<config.recentWatchDays*86400000;
 const quality=qualityScore(m,entry);
 const rich=clamp(taste.examples/config.richHistory);const personalTaste=clamp((.5+Math.tanh(existingScore/20)*.5)*.5+affinity*.5);
 const discovery=clamp(.5+(familiar?-.35:.35)*mood.novelty-(recent?.35:0)-(justWatched?.3:0));
 const components={personalTaste,moodFit,genreAffinity:clamp(.5+taste.genreAffinity(m)*.5),context:contextScore(m,filters),quality,discovery,diversity:.5};
 const effective={...weights,personalTaste:weights.personalTaste*(.35+.65*rich),moodFit:weights.moodFit+weights.personalTaste*.65*(1-rich)};
 const finalScore=Object.entries(effective).reduce((n,[k,w])=>n+components[k]*w,0);
 const reasons=[];if(moodFit>.6&&filters.mood)reasons.push(`Fits your ${normalizeMood(filters.mood)} mood`);if(familiar&&mood.familiarity>=.5)reasons.push('A familiar favorite from your ratings and rewatches');if(taste.genreAffinity(m)>.4)reasons.push('Matches genres you consistently enjoy');
 return {score:finalScore*100,components,reasons,confidence:taste.examples>=10&&affinity>.65&&moodFit>.55?'high':moodFit>.5?'good':'exploration'};
}
export function diversify(ranked,filters){const mood=selectedMoodProfile(filters.mood),pool=ranked.slice(0,config.diversityPool),head=[];while(pool.length&&head.length<config.diversityHead){let best=0,value=-Infinity;for(let i=0;i<pool.length;i++){const m=pool[i];let overlap=0;for(const p of head.slice(-5)){if(m.director&&m.director===p.director)overlap+=.4;if(m.cast?.[0]&&m.cast[0]===p.cast?.[0])overlap+=.2;if(m.genres?.length&&m.genres.join('|')===p.genres?.join('|'))overlap+=.15;if(m.collection_id&&m.collection_id===p.collection_id)overlap+=.4;}const penalty=clamp(overlap)*weights.diversity*25/(1+mood.familiarity);if(m.score-penalty>value){value=m.score-penalty;best=i;}}const [chosen]=pool.splice(best,1);head.push({...chosen,score:value});}return [...head,...pool,...ranked.slice(config.diversityPool)];}
