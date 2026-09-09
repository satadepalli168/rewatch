import test from 'node:test';import assert from 'node:assert/strict';
import {isReleased} from '../src/release-eligibility.js';
import {recommend} from '../src/recommend.js';
const now=new Date('2026-09-10T12:00:00'),filters={genre:'Any genre',language:'Any language',kind:'all',mood:'Relaxed'};
test('Friday release unlocks only on verified Thursday premiere',()=>{
 assert.equal(isReleased({release_date:'2026-09-11'},now),false);
 assert.equal(isReleased({release_date:'2026-09-11',premiere_date:'2026-09-10'},now),true);
 assert.equal(isReleased({year:2026},now),false);
});
test('watchlist boosts a pick, but never excludes every edition in filtered candidates',()=>{
 const films=[{id:'a',tmdb_id:1,kind:'movie',year:2020,genres:[],moods:[],cast:[]},{id:'dub',tmdb_id:1,kind:'movie',year:2020,genres:[],moods:[],cast:[]},{id:'b',tmdb_id:2,kind:'movie',year:2020,genres:[],moods:[],cast:[]}];
 const pick=recommend(films,filters,{b:{status:'watchlist'}});assert.equal(pick[0].id,'b');assert.ok(pick[0].reasons.includes('On your Want to watch list'));
 assert.deepEqual(recommend(films.slice(1),filters,{a:{status:'never'},dub:{status:'watchlist'}},[],[],now.getTime(),films).map(m=>m.id),['b']);
});
test('private titles stay unavailable and admin release-date edits take effect',()=>{
 assert.equal(isReleased({visibility:'private',release_date:'2020-01-01'},now),false);
 assert.equal(isReleased({id:'movie-1389379',visibility:'public',release_date:'2026-09-10'},now),true);
 assert.equal(isReleased({id:'movie-1389379',visibility:'public',release_date:'2026-09-11'},now),false);
 assert.equal(isReleased({id:'movie-1411614',year:2026},new Date('2028-01-01')),false);
});
