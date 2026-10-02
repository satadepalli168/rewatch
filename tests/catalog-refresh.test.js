import test from 'node:test';
import assert from 'node:assert/strict';
import {createCatalogRefresh} from '../src/catalog-refresh.js';

test('refresh waits until due and eligible, and does not interrupt editing begun during a request',async()=>{
 let time=0,safe=true,loads=0,renders=0,finish;
 const refresh=createCatalogRefresh({now:()=>time,interval:10,eligible:()=>safe,load:()=>{loads++;return new Promise(resolve=>finish=resolve);},render:()=>renders++});
 await refresh();assert.equal(loads,0);
 time=11;safe=false;await refresh();assert.equal(loads,0);
 safe=true;const pending=refresh();await refresh();assert.equal(loads,1);
 safe=false;finish();await pending;assert.equal(renders,0);
});
test('failed refresh is throttled and can retry',async()=>{
 let time=0,loads=0;
 const refresh=createCatalogRefresh({now:()=>time,interval:10,eligible:()=>true,load:async()=>{loads++;throw Error('offline');},render:()=>assert.fail()});
 time=10;await refresh();await refresh();assert.equal(loads,1);
 time=20;await refresh();assert.equal(loads,2);
});
test('discard staged data after navigation or interaction, even if safe again',async()=>{
 let time=0,context='home',finish,rendered=false;
 const refresh=createCatalogRefresh({now:()=>time,interval:1,eligible:()=>true,context:()=>context,load:()=>new Promise(r=>finish=r),render:()=>rendered=true});
 time=2;const pending=refresh();context='browse';finish(['new']);await pending;assert.equal(rendered,false);
});
test('commit staged data only after a successful safe request',async()=>{
 let time=0,value;const refresh=createCatalogRefresh({now:()=>time,interval:1,eligible:()=>true,load:async()=>['new'],render:v=>value=v});
 time=2;await refresh();assert.deepEqual(value,['new']);
});
