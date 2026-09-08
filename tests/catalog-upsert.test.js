import {test} from 'node:test';
import assert from 'node:assert/strict';
import {upsertCatalogTitle} from '../scripts/catalog-upsert.mjs';
test('catalog imports preserve uploaded posters and existing artwork when TMDB has none',async()=>{
 let saved;
 const db={from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{poster:'https://example.com/upload.jpg',backdrop:'/existing.jpg'}})})}),upsert:async value=>{saved=value;return {};}})};
 await upsertCatalogTitle(db,{id:'movie-1',poster:'/tmdb.jpg',backdrop:null});
 assert.equal(saved.poster,'https://example.com/upload.jpg');assert.equal(saved.backdrop,'/existing.jpg');
});
