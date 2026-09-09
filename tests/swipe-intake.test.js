import {test} from 'node:test';
import assert from 'node:assert/strict';
import {untouchedTitles} from '../src/feed.js';
const titles=[{id:'a',kind:'movie',tmdb_id:1},{id:'a-dub',kind:'movie',tmdb_id:1},{id:'b',kind:'tv',tmdb_id:2}];
test('swipe excludes rated or status-assigned titles across editions',()=>{
 for(const entry of [{rating:.25},{status:'watched'},{status:'watchlist'},{status:'unwatched'},{status:'never'}])assert.deepEqual(untouchedTitles(titles,{a:entry}).map(m=>m.id),['b']);
});
test('cleared rating/status and interest alone remain eligible for intake',()=>{
 assert.equal(untouchedTitles(titles,{a:{rating:null,status:null,interested:true}}).length,3);
});
