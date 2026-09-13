import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTitleCatalog} from '../backend/features/catalog/repository.js';
function fakeCatalog(total,{failAt=-1}={}){const calls=[];const rows=Array.from({length:total},(_,i)=>({id:`movie-${String(i).padStart(6,'0')}`}));return {calls,rpc:async()=>({data:{all:true,languages:[]}}),from(){let cursor=null,size;return {select(columns,options){assert.equal(options,undefined);return this},is(){return this},eq(key,value){assert.equal(key,'visibility');assert.equal(value,'public');return this},order(){return this},limit(n){size=n;return this},gt(key,value){assert.equal(key,'id');cursor=value;return this},then(resolve,reject){const start=cursor===null?0:rows.findIndex(r=>r.id===cursor)+1;calls.push(start);return Promise.resolve({data:rows.slice(start,start+size),error:start===failAt?new Error('page failed'):null}).then(resolve,reject)}}}};}
test('catalog cursor loads every page without exact counts or offsets',async()=>{const db=fakeCatalog(3507);const rows=await loadTitleCatalog(db);assert.equal(rows.length,3507);assert.equal(new Set(rows.map(r=>r.id)).size,3507);assert.deepEqual(db.calls,[0,1000,2000,3000]);});
test('catalog handles empty and exact page boundaries',async()=>{assert.equal((await loadTitleCatalog(fakeCatalog(0))).length,0);const db=fakeCatalog(2000);assert.equal((await loadTitleCatalog(db)).length,2000);assert.deepEqual(db.calls,[0,1000,2000]);});
test('catalog rejects an incomplete load after any page fails',async()=>{await assert.rejects(loadTitleCatalog(fakeCatalog(3500,{failAt:2000})),/page failed/);});
test('profile title loads directly without loading the full catalog and preserves visibility checks',async()=>{
 const {loadTitleById}=await import('../backend/features/catalog/repository.js');const calls=[];
 const db={rpc:async()=>({data:{all:true,languages:[]}}),from(table){calls.push(table);return {select(){return this},eq(k,v){calls.push([k,v]);return this},is(k,v){calls.push([k,v]);return this},maybeSingle(){return {data:{id:'movie-96'}}}}}};
 assert.equal((await loadTitleById(db,'movie-96')).id,'movie-96');assert.deepEqual(calls,['titles',['id','movie-96'],['deleted_at',null],['visibility','public']]);
});
