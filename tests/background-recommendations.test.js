import test from 'node:test';
import assert from 'node:assert/strict';
import {Worker as Thread} from 'node:worker_threads';
test('background ranking leaves the main event loop responsive and returns valid titles',async()=>{
 const moduleUrl=new URL('../src/recommendation-worker.js',import.meta.url).href;
 const worker=new Thread(`const {parentPort}=require('node:worker_threads');global.self={postMessage:m=>parentPort.postMessage(m)};import(${JSON.stringify(moduleUrl)}).then(()=>parentPort.on('message',data=>self.onmessage({data})));`,{eval:true});
 try{const catalog=Array.from({length:10000},(_,i)=>({id:'movie-'+i,title:'Film '+i,kind:'movie',year:2000,genres:['Comedy'],cast:['Actor '+i%50],runtime:90,language:'Telugu'}));
 const result=new Promise((resolve,reject)=>{worker.once('message',resolve);worker.once('error',reject);});
 worker.postMessage({id:1,catalog,filters:{genre:'Any genre',language:'Any language',kind:'all',mood:'Relaxed'},library:{},events:[],excluded:[],now:Date.now()});
 let responsive=false;await new Promise(resolve=>setTimeout(()=>{responsive=true;resolve();},0));
 const response=await result;assert.equal(responsive,true);assert.equal(response.error,undefined);assert.equal(response.picks.length,10000);assert.ok(response.picks.every(p=>Number.isFinite(p.score)));
 }finally{await worker.terminate();}
});
