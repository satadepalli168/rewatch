import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applyTastePatch,normalizeMoment,safeMomentUrl} from '../src/taste.js';
import {recommend} from '../src/recommend.js';
import {catalog} from '../src/catalog.js';
const filters={mood:'Relaxed',genre:'Any genre',language:'Any language',kind:'all',company:'Alone'};
test('meter is independent of star rating and only available after watched',()=>{assert.throws(()=>applyTastePatch({status:'watching'},{rewatch_meter:5}),/watched/);const v=applyTastePatch({status:'watched',rating:2},{rewatch_meter:5});assert.equal(v.rating,2);assert.equal(v.rewatch,true);assert.equal(applyTastePatch(v,{rewatch_meter:1}).rewatch,false);});
test('never rewatch hides the film even when a song is starred',()=>{const library={'movie-313369':{rewatch_meter:1,director_cuts:[{starred:true,type:'Song',title:'Favorite',tags:[]}]}};assert.ok(!recommend(catalog,filters,library).some(m=>m.id==='movie-313369'));});
test('starred songs influence related films; unstar removes influence',()=>{const c={starred:true,type:'Song',title:'City of Stars',tags:[]};const before=recommend(catalog,filters,{'movie-313369':{director_cuts:[{...c,starred:false}]}}).find(m=>m.title==='Soul');const after=recommend(catalog,filters,{'movie-313369':{director_cuts:[c]}}).find(m=>m.title==='Soul');assert.ok(after.score>before.score);assert.match(after.reasons[0],/City of Stars/);});
test('repeating favorite songs does not amplify recommendation weight',()=>{const c={starred:true,type:'Song',title:'Favorite',tags:[]};const one=recommend(catalog,filters,{'movie-313369':{director_cuts:[c]}});const many=recommend(catalog,filters,{'movie-313369':{director_cuts:Array(50).fill(c)}});assert.deepEqual(one.map(m=>m.score),many.map(m=>m.score));});
test('unsafe or credential-bearing URLs rejected',()=>{for(const url of ['javascript:alert(1)','data:text/html,hi','https://user:pass@example.com'])assert.throws(()=>safeMomentUrl(url));assert.equal(safeMomentUrl('https://music.youtube.com/watch?v=abc'),'https://music.youtube.com/watch?v=abc');});
test('moment validation trims inputs and normalizes tags',()=>{const c=normalizeMoment({title:' Song ',type:'Song',tags:'Romantic, romantic, Music',starred:true},'id');assert.equal(c.title,'Song');assert.deepEqual(c.tags,['romantic','music']);assert.throws(()=>normalizeMoment({title:'',type:'Song'},'id'));});

test('albums influence film picks and removed or blocked music cannot',()=>{
 const films=[{id:'a',title:'A',genres:['Drama'],moods:[],cast:[],kind:'movie',year:2000},{id:'b',title:'B',genres:['Action'],moods:[],cast:[],kind:'movie',year:2000}];
 const album={type:'Album',title:'Soundtrack',creator:'Composer',starred:true,tags:[]};
 const history={a:{director_cuts:[album]},b:{director_cuts:[{type:'Song',creator:'Composer',tags:[]}]}};
 const pick=library=>recommend(films,filters,library).find(m=>m.id==='b');assert.ok(pick(history).score>pick({}).score);assert.match(pick(history).reasons[0],/Composer/);
 for(const flag of ['removed','do_not_recommend','catalog_unavailable'])assert.equal(pick({...history,a:{director_cuts:[{...album,[flag]:true}]}}).score,pick({}).score);
});
