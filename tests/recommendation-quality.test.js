import {test} from 'node:test';
import assert from 'node:assert/strict';
import {qualityScore} from '../src/recommendation/scoring.js';
import {recommend} from '../src/recommend.js';
import {catalog} from '../src/catalog.js';
test('well-supported quality beats a perfect rating from a tiny sample',()=>{
 assert.ok(qualityScore({vote_average:8,vote_count:10000})>qualityScore({vote_average:10,vote_count:5}));
});
test('uses verified IMDb votes and keeps missing data neutral',()=>{
 assert.ok(qualityScore({imdb_rating:8.5,imdb_votes:10000,vote_average:4,vote_count:1000})>.8);
 assert.equal(qualityScore({}),.6);
 assert.equal(qualityScore({}, {status:'watched',rating:4}),.8);
});
test('a saved low-rated film is excluded without excluding a loved rewatch',()=>{
 const filters={genre:'Any genre',language:'Any language',kind:'all',mood:'Relaxed'};
 const id='movie-313369';
 assert.ok(!recommend(catalog,filters,{[id]:{saved:true,status:'watched',rating:2}}).some(m=>m.id===id));
 assert.ok(recommend(catalog,filters,{[id]:{saved:true,status:'watched',rating:4.5,rewatch:true}}).some(m=>m.id===id));
});
