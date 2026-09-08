import test from 'node:test';
import assert from 'node:assert/strict';
import {publicRoute,publishedPayload,publicReviewColumns} from './public-cinema.js';
test('shared links identify a title and optional highlighted review',()=>{
 assert.deepEqual(publicRoute('#film/movie-579974-hi?review=abc'),{id:'movie-579974-hi',review:'abc'});
 assert.equal(publicRoute('#review/movie-123'),null);
 assert.deepEqual(publicRoute('#film/%ZZ'),{id:'',review:null});
});
test('publication requires a deliberate verdict and written review',()=>{
 const input={id:'movie-123',userId:'owner',author:'Film fan',review:'A lovely rewatch.',meter:4,rating:5};
 assert.equal(publishedPayload(input).rewatch_meter,4);
 for(const patch of [{review:''},{meter:0},{meter:6},{meter:2.5},{rating:8},{review:'x'.repeat(5001)}])assert.throws(()=>publishedPayload({...input,...patch}));
});
test('public payload never copies personal journal fields or email',()=>{
 const payload=publishedPayload({id:'m',userId:'u',review:'My public words',meter:3,storyboard:{memory:'private'},email:'private@example.com',director_cuts:['private']});
 assert.deepEqual(Object.keys(payload).sort(),['author_name','rating','review','rewatch_meter','title_id','user_id']);
 assert.ok(!publicReviewColumns.includes('user_id'));
});
