import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DAY,swipePatch,swipeCatalog,feedEligible,swipeQueueAction} from '../src/feed.js';
import {recommend} from '../src/recommend.js';
const now=Date.parse('2026-09-07T12:00:00Z');
const film={id:'a',kind:'movie',year:2000,language:'Telugu',title:'Example',genres:['Drama'],moods:['Relaxed'],runtime:100};
const filters={genre:'Any genre',language:'Any language',kind:'all',mood:'Relaxed'};
const picks=(entry,at=now,excluded=[])=>recommend([film],filters,{a:entry},[],excluded,at);
test('hidden title stays out after reload and over time until restored',()=>{
 const entry=JSON.parse(JSON.stringify(swipePatch('hide',now)));
 assert.deepEqual(picks(entry,now+365*DAY),[]);
 assert.equal(picks({...entry,...swipePatch('restore',now)}).length,1);
});
test('recommend later waits seven days even after filters reset',()=>{
 const entry=swipePatch('later',now);
 assert.deepEqual(picks(entry,now+7*DAY-1),[]);
 assert.equal(picks(entry,now+7*DAY).length,1);
});
test('journal save is separate from rewatch and returns only after a day',()=>{
 const entry=swipePatch('save',now);
 assert.equal(entry.saved,true);assert.equal(entry.rewatch,undefined);
 assert.deepEqual(picks(entry,now+DAY-1),[]);
 const result=picks(entry,now+DAY);assert.equal(result.length,1);
 assert.ok(result[0].reasons.includes('From your journal'));
});
test('saving a hidden title does not override its permanent exclusion',()=>{
 assert.deepEqual(picks({...swipePatch('hide',now),...swipePatch('save',now)},now+2*DAY),[]);
});
test('exhausted feed never recycles excluded or postponed titles',()=>{
 assert.deepEqual(picks({},now,['a']),[]);
 assert.deepEqual(picks(swipePatch('later',now)),[]);
});
test('swipe supports all seven languages and includes 2000 but excludes 1999 and shows',()=>{
 const data=['Telugu','Hindi','English','Tamil','Malayalam','Kannada','Japanese'].map((language,i)=>({...film,language,id:String(i)}));
 assert.equal(swipeCatalog([...data,{...film,year:1999},{...film,kind:'tv'},{...film,language:'French'}]).length,7);
});

test('never-watch status excludes a title until the status changes',()=>{assert.equal(feedEligible({status:'never'}),false);assert.equal(feedEligible({status:'watchlist'}),true);assert.equal(feedEligible({status:'watched',feed_hidden:true}),false);});

test('Interested never adds a title to the collection or changes its watch status',()=>{const patch=swipePatch('interested',now);assert.equal(patch.interested,true);assert.equal(patch.recommend_after,new Date(now+DAY).toISOString());for(const key of ['saved','status','rating','journal_removed','rewatch'])assert.equal(Object.hasOwn(patch,key),false);});
test('swipe queue maps interest decisions for recommendation intake',()=>{
 assert.equal(swipeQueueAction('interested'),'interested');
 assert.equal(swipeQueueAction('hide'),'not_interested');
 assert.equal(swipeQueueAction('later'),null);
});
