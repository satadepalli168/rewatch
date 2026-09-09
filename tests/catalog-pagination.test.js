import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTitleCatalog} from '../backend/features/catalog/repository.js';
function fakeCatalog(total,{count=true,failAt=-1}={}){const calls=[];return {calls,from(){return {select(){return this},is(){return this},eq(key,value){assert.equal(key,"visibility");assert.equal(value,"public");return this},order(){return this},async range(start,end){calls.push([start,end]);return {data:Array.from({length:Math.max(0,Math.min(1000,total-start))},(_,i)=>({id:`movie-${start+i}`})),count:count?total:null,error:start===failAt?new Error('page failed'):null}}}}};}
test('catalog loads every page beyond the Supabase row limit',async()=>{const db=fakeCatalog(3507);const rows=await loadTitleCatalog(db);assert.equal(rows.length,3507);assert.equal(new Set(rows.map(r=>r.id)).size,3507);assert.deepEqual(db.calls,[[0,999],[1000,1999],[2000,2999],[3000,3999]]);});
test('catalog falls back to pagination when exact count is unavailable',async()=>{assert.equal((await loadTitleCatalog(fakeCatalog(2010,{count:false}))).length,2010);});
test('catalog rejects an incomplete load after any page fails',async()=>{await assert.rejects(loadTitleCatalog(fakeCatalog(3500,{failAt:2000})),/page failed/);});
