import {test} from 'node:test';
import assert from 'node:assert/strict';
import {similarTitles} from '../src/similar-titles.js';
const film=(id,genres,extra={})=>({id,title:id,kind:'movie',genres,cast:[],...extra});
test('poster recommendations use selected title and exclude suppressed titles and other editions',()=>{
 const catalog=[film('a',['Drama'],{tmdb_id:1}),film('b',['Drama']),film('c',['Action']),film('dub',['Drama'],{tmdb_id:1}),film('never',['Drama']),film('hidden',['Drama'])];
 assert.deepEqual(similarTitles(catalog,'a',{never:{status:'never'},hidden:{feed_hidden:true}}).map(m=>m.id),['b']);
});
