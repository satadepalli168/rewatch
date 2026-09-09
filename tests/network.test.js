import test from 'node:test';import assert from 'node:assert/strict';import {fetchWithTimeout} from '../src/network.js';
test('stalled requests abort with a timeout instead of retaining UI locks',async()=>{
 const stalled=(_url,{signal})=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
 await assert.rejects(fetchWithTimeout('https://example.test',{},5,stalled),{name:'TimeoutError'});
});
test('network deadline preserves successful responses and caller cancellation',async()=>{
 assert.equal(await fetchWithTimeout('https://example.test',{},100,async()=>42),42);
 const c=new AbortController();c.abort(new Error('Cancelled'));
 await assert.rejects(fetchWithTimeout('https://example.test',{signal:c.signal},100,async(_url,{signal})=>{signal.throwIfAborted();}),/Cancelled/);
});
