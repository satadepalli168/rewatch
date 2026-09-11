import {test} from 'node:test';
import assert from 'node:assert/strict';
import {swipeTaste,diversifyAfterSkip} from '../src/swipe-taste.js';
const a={id:'a',genres:['Action'],cast:['A'],director:'D',language:'Telugu'},b={...a,id:'b'},c={id:'c',genres:['Comedy'],cast:[],director:'E',language:'Telugu'};
test('interest favors related titles and rejection favors different metadata',()=>{assert.ok(swipeTaste([a,b,c],{a:{interested:true}})(b)>swipeTaste([a,b,c],{a:{interested:true}})(c));assert.ok(swipeTaste([a,b,c],{a:{feed_hidden:true}})(b)<swipeTaste([a,b,c],{a:{feed_hidden:true}})(c));});
test('immediate next skip changes genre when an eligible alternative exists',()=>{assert.deepEqual(diversifyAfterSkip([b,c],a),[c,b]);assert.deepEqual(diversifyAfterSkip([b],a),[b]);});

test('skip diversification also prefers different cast, director, and language',()=>{
 const sameGenreDifferentMeta={id:'d',genres:['Action'],cast:['Z'],director:'Other',language:'English'};
 assert.deepEqual(diversifyAfterSkip([b,sameGenreDifferentMeta,c],a),[c,sameGenreDifferentMeta,b]);
});
