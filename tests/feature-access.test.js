import test from 'node:test';
import assert from 'node:assert/strict';
import {canUseFeature,assertWritingPatch,requireFeature,reviewMemoryPatch} from '../src/feature-access.js';
test('review saves omit disabled or unchanged memories and preserve existing writing',()=>{
 for(const previous of [{},{storyboard:{memory:'Private memory',notes:'Keep my notes'}}]){
  for(const memory of [null,'','Changed memory']){
   const patch={review:'My review',...reviewMemoryPatch(previous,memory,false)};
   assert.deepEqual(patch,{review:'My review'});
   assert.doesNotThrow(()=>assertWritingPatch({},previous,patch));
  }
 }
 assert.deepEqual(reviewMemoryPatch({},'',true),{});
 const previous={storyboard:{memory:'Private memory',notes:'Keep my notes'}};
 assert.deepEqual(reviewMemoryPatch(previous,'Private memory',true),{});
 assert.deepEqual(reviewMemoryPatch(previous,null,true),{});
 assert.deepEqual(reviewMemoryPatch(previous,'',true),{storyboard:{memory:'',notes:'Keep my notes'}});
 assert.deepEqual(reviewMemoryPatch({},'New memory',true),{storyboard:{memory:'New memory'}});
});
for(const role of ['none','subscriber','tester','admin'])test(`${role}: both features fail closed`,()=>{for(const feature of ['storyboard','cuts'])assert.equal(canUseFeature({allowed:role!=='none',role},feature),false);});
test('preview reduces visibility without changing actual access',()=>{
 const access={allowed:true,role:'admin',features:{storyboard:true,cuts:false},feature_rules:{storyboard:{roles:['subscriber']},cuts:{roles:['admin']}}};const before=structuredClone(access);
 assert.equal(canUseFeature(access,'storyboard','tester'),true);
 assert.equal(canUseFeature(access,'storyboard','admin'),false);
 assert.equal(canUseFeature(access,'cuts','admin'),false);
 assert.deepEqual(access,before);
});
test('subscriber cannot use preview to gain a disabled feature',()=>assert.equal(canUseFeature({allowed:true,role:'subscriber',features:{cuts:false}},'cuts','admin'),false));
test('ratings, reviews, status, songs and albums remain usable with retained writing',()=>{
 const previous={storyboard:{notes:'keep'},director_cuts:[{type:'Scene',note:'keep'}]};
 assert.doesNotThrow(()=>assertWritingPatch({},previous,{rating:4,review:'My review',status:'watched'}));
 assert.doesNotThrow(()=>assertWritingPatch({},previous,{...previous,director_cuts:[...previous.director_cuts,{type:'Song',title:'Song'},{type:'Album',title:'Album'}]}));
 assert.throws(()=>assertWritingPatch({},previous,{storyboard:null}),/disabled/);
 assert.throws(()=>assertWritingPatch({},previous,{director_cuts:[]}),/disabled/);
 assert.throws(()=>assertWritingPatch({},previous,{director_cuts:[{type:'Scene',note:'changed'}]}),/disabled/);
});
test('route access check uses authenticated RPC without role or user override',async()=>{
 let args;await requireFeature({rpc:async(...value)=>{args=value;return {data:true};}},'cuts');assert.deepEqual(args,['require_feature_access',{feature_key:'cuts'}]);
 await assert.rejects(requireFeature({rpc:async()=>({error:Error('denied')})},'cuts'),/denied/);
 await assert.rejects(requireFeature({rpc:async()=>({data:false})},'cuts'),/disabled/);
});
