import {test} from 'node:test';
import assert from 'node:assert/strict';
import {browseTaste} from '../src/browse-taste.js';
const catalog=[{id:'a',genres:['Drama'],cast:['Actor'],director:'Director'},{id:'b',genres:['Drama'],cast:['Actor'],director:'Director'},{id:'c',genres:['Comedy'],cast:[],director:'Other'}];
test('browse opens and title search matches favor related films',()=>{
 for(const interaction of ['browse_open','browse_search']){const score=browseTaste(catalog,[{type:'recommendation',title_id:'a',context:{placement:'browse',interaction,title_ids:['a']}}]);assert.ok(score(catalog[1])>score(catalog[2]));}
});
test('passive repetition has a bounded effect and unrelated events are ignored',()=>{
 const events=Array.from({length:1000},()=>({type:'recommendation',title_id:'a',context:{placement:'browse',interaction:'browse_open'}}));assert.ok(browseTaste(catalog,events)(catalog[1])<=4);assert.equal(browseTaste(catalog,[{type:'recommendation',title_id:'a'}])(catalog[1]),0);
});
