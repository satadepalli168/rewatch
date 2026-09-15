import {languagePolicy} from './language-access.js';
let worker,catalogRef,byId,sequence=0;
const pending=new Map();
export function backgroundRecommend(catalog,options){
 if(!worker){worker=new Worker(new URL('./recommendation-worker.js',import.meta.url),{type:'module'});
 worker.onmessage=({data})=>{const job=pending.get(data.id);if(!job)return;pending.delete(data.id);clearTimeout(job.timer);if(data.error)job.reject(new Error(data.error));else job.resolve(data.picks.map(p=>({...job.byId.get(p.id),...p})));};
 worker.onerror=()=>{for(const job of pending.values()){clearTimeout(job.timer);job.reject(new Error('Recommendations could not load. Please retry.'));}pending.clear();worker.terminate();worker=null;catalogRef=null;};}
 const changed=catalogRef!==catalog;if(changed){catalogRef=catalog;byId=new Map(catalog.map(m=>[m.id,m]));}
 const id=++sequence;
 return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{worker?.terminate();worker=null;catalogRef=null;for(const job of pending.values()){clearTimeout(job.timer);job.reject(new Error('Recommendations took too long. Please retry your search.'));}pending.clear();},30000);pending.set(id,{resolve,reject,timer,byId});worker.postMessage({id,...options,languagePolicy:languagePolicy(),...(changed?{catalog}:{}),now:Date.now()});});
}
