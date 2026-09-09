import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainFeedbackModel} from '../src/feedback-model.js';
const titles=[{id:'a',genres:['Action'],director:'A'},{id:'b',genres:['Romance'],director:'B'},{id:'c',genres:['Action'],director:'A'},{id:'d',genres:['Romance'],director:'B'}];
test('explicit feedback trains a preference boundary for unseen films',()=>{const model=trainFeedbackModel(titles,{a:{interested:true},b:{feed_hidden:true}});assert.equal(model.trained,true);assert.ok(model.score(titles[2])>model.score(titles[3]));});
test('correcting feedback changes learned preference',()=>{const before=trainFeedbackModel(titles,{a:{interested:true},b:{feed_hidden:true}});const after=trainFeedbackModel(titles,{a:{feed_hidden:true},b:{interested:true}});assert.ok(before.score(titles[2])>after.score(titles[2]));});
test('cold start does not pretend to have trained and browsing is not an explicit label',()=>{assert.equal(trainFeedbackModel(titles,{},[{type:'recommendation',title_id:'a',context:{interaction:'browse_open'}}]).trained,false);assert.equal(trainFeedbackModel(titles,{a:{interested:true}}).score(titles[2]),0);});
