import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewQueue,clearRecommendationSelections} from '../src/review-queue.js';
import {feedbackSummary,feedbackTaste} from '../src/recommendation-feedback.js';
const movies=[{id:'a',title:'A',kind:'movie',language:'Telugu',genres:['Drama'],cast:['Actor'],director:'Director'},{id:'b',title:'B',kind:'movie',language:'Telugu',genres:['Drama'],cast:['Actor'],director:'Other'},{id:'c',title:'C',kind:'movie',language:'English',genres:['Comedy'],cast:[],director:''}];
test('review queue includes rated unwritten takes, ignores recommendation cooldowns and excludes completed reviews',()=>{
 const library={a:{rating:4,recommend_after:'2999-01-01'},b:{review:'Already written'},c:{status:'watched'}};
 assert.deepEqual(reviewQueue(movies,library).map(m=>m.id),['c','a']);
 assert.deepEqual(reviewQueue(movies,library,{kind:'movie',language:'Telugu'},['a']),[]);
 assert.equal(library.a.review,undefined);
});
test('clear selections removes mood and context while keeping streaming country',()=>{
 const f=clearRecommendationSelections('US');assert.equal(f.mood,'');assert.equal(f.region,'US');assert.equal(f.company,'Any company');assert.equal(f.environment,'Any environment');assert.equal(f.holiday,'Any occasion');assert.equal(f.kind,'all');
});
test('feedback counts only explicit verdicts and never counts review skips',()=>{
 assert.deepEqual(feedbackSummary([{type:'recommendation_helpful'},{type:'recommendation_skip',context:{reason:'not_the_right_movie'}},{type:'journal_update'},{type:'recommendation_skip',context:{reason:'later'}}]),{right:1,wrong:1,total:2,successRate:50});assert.equal(feedbackSummary().successRate,null);
});
test('feedback changes similar picks within a mood and latest verdict wins regardless of read order',()=>{
 const positive={title_id:'a',type:'recommendation_helpful',context:{mood:'Happy'},created_at:'2026-01-01'};
 const negative={title_id:'a',type:'recommendation_skip',context:{mood:'Happy',reason:'not_the_right_movie'},created_at:'2026-01-02'};
 assert.ok(feedbackTaste(movies,[positive],{mood:'Happy'})(movies[1])>0);
 assert.equal(feedbackTaste(movies,[positive],{mood:'Relaxed'})(movies[1]),0);
 assert.ok(feedbackTaste(movies,[negative,positive],{mood:'Happy'})(movies[1])<0);
 assert.equal(feedbackTaste(movies,[positive,positive],{mood:'Happy'})(movies[1]),feedbackTaste(movies,[positive],{mood:'Happy'})(movies[1]));
});


test('not the right recommendation corrects similar taste globally across moods',()=>{
 const negative={title_id:'a',type:'recommendation_skip',context:{mood:'Happy',reason:'not_the_right_movie'},created_at:'2026-01-02'};
 assert.ok(feedbackTaste(movies,[negative],{mood:'Happy'})(movies[1])<0);
 assert.ok(feedbackTaste(movies,[negative],{mood:'Relaxed'})(movies[1])<0);
 assert.ok(feedbackTaste(movies,[negative],{mood:'Curious'})(movies[1])<=feedbackTaste(movies,[negative],{mood:'Happy'})(movies[1]));
});

test('not interested also reduces similar future picks',()=>{assert.ok(feedbackTaste(movies,[],{}, {a:{status:'never'}})(movies[1])<0);});
