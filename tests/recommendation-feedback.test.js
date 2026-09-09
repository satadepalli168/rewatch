import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rejectRecommendation} from '../src/recommendation-feedback.js';
import {recommend} from '../src/recommend.js';
import {collectionPicks} from '../src/collection-recommendations.js';
const filters={genre:'Any genre',language:'Any language',kind:'all',mood:'Relaxed'};
const catalog=[{id:'a',tmdb_id:1,kind:'movie',year:2000,language:'English',genres:[],cast:[]},{id:'dub',tmdb_id:1,kind:'movie',year:2000,language:'Hindi',genres:[],cast:[]},{id:'b',tmdb_id:2,kind:'movie',year:2000,language:'English',genres:[],cast:[]}];
test('rejection persists across reload, filters, elapsed time, and language editions',async()=>{
 let library={a:{saved:true},dub:{saved:true},b:{saved:true}};let event;
 await rejectRecommendation('a',{save:async(id,p)=>{library[id]={...library[id],...p}},track:async(type,id,context)=>{event={type,title_id:id,context}},context:{mood:'Relaxed'}});
 library=JSON.parse(JSON.stringify(library));
 assert.deepEqual(recommend(catalog,filters,library,[],[],Date.now()+1e12).map(m=>m.id),['b']);
 assert.deepEqual(recommend(catalog,{...filters,language:'Hindi'},library),[]);
 assert.deepEqual(collectionPicks(catalog,library,{seed:'b'}),[]);
 assert.equal(event.context.reason,'not_the_right_movie');assert.equal(event.context.permanent,true);
 assert.equal(recommend(catalog,filters,{}).length,3);
});
test('failed persistence does not report success or send feedback',async()=>{
 await assert.rejects(rejectRecommendation('a',{save:async()=>{throw Error('offline')},track:()=>assert.fail()}),/offline/);
});
test('failed analytics preserves exclusion and reports limited outcome',async()=>{
 let saved=false;assert.equal(await rejectRecommendation('a',{save:async()=>{saved=true},track:async()=>{throw Error('offline')}}),false);assert.equal(saved,true);
});
