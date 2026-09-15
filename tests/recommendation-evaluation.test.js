import test from 'node:test';
import assert from 'node:assert/strict';
import {recallAtK,ndcgAtK,averagePrecisionAtK,intraListDiversityAtK,coldStartCoverage} from '../src/recommendation/evaluation.js';
import {popularityBaseline,contentBaseline} from '../src/recommendation/baselines.js';
test('offline ranking metrics have stable definitions',()=>{
 const ranked=[{id:'a',genres:['Drama']},{id:'b',genres:['Comedy']},{id:'c',genres:['Drama']}];
 assert.equal(recallAtK(ranked,['a','c'],2),.5);
 assert.equal(averagePrecisionAtK(ranked,['a','c'],3),(1+2/3)/2);
 assert.ok(ndcgAtK(ranked,{a:3,b:0,c:1},3)>.9);
 assert.ok(intraListDiversityAtK(ranked,3)>0&&intraListDiversityAtK(ranked,3)<1);
 assert.equal(coldStartCoverage(ranked,ranked,3),1);
});
test('baselines are deterministic and independently comparable',()=>{
 const catalog=[{id:'a',title:'A',kind:'movie',language:'Telugu',genres:['Drama'],cast:['One'],director:'D',vote_average:8,vote_count:1000},{id:'b',title:'B',kind:'movie',language:'Telugu',genres:['Comedy'],cast:['Two'],director:'E',vote_average:6,vote_count:20}];
 assert.equal(popularityBaseline(catalog)[0].id,'a');
 assert.equal(contentBaseline(catalog,[catalog[1]])[0].id,'b');
});
