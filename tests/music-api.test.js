import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createMusicHandler} from '../backend/features/music/handler.js';
import {discoverMusic} from '../backend/features/music/service.js';
function response(){return {headers:{},setHeader(k,v){this.headers[k]=v;},end(text){this.body=JSON.parse(text);}};}
test('music API rejects unsupported methods and invalid input before provider access',async()=>{
 const handler=createMusicHandler(()=>{throw new Error('Must not call provider');});
 for(const [method,url,status] of [['POST','/api/music',405],['GET','/api/music?q=a&type=songs',400],['GET','/api/music?q=artist&type=movies',400]]){const res=response();await handler({method,url},res);assert.equal(res.statusCode,status);if(status===405)assert.equal(res.headers.Allow,'GET');}
});
test('music API keeps its existing response and cache contract',async()=>{
 const items=[{id:'1',title:'Track'}],res=response();
 await createMusicHandler(async query=>{assert.deepEqual(query,{term:'artist',type:'songs'});return items;})({method:'GET',url:'/api/music?q=artist&type=songs'},res);
 assert.equal(res.statusCode,200);assert.deepEqual(res.body,{items});assert.equal(res.headers['Cache-Control'],'public, s-maxage=300');
});
test('provider errors return a safe retryable response',async()=>{
 const res=response();await createMusicHandler(async()=>{throw new Error('internal detail');})({method:'GET',url:'/api/music?q=artist&type=albums'},res);
 assert.equal(res.statusCode,502);assert.ok(!res.body.error.includes('internal detail'));
});
test('album discovery normalizes results and only calls the fixed provider',async()=>{
 const items=await discoverMusic({term:'Example',type:'albums'},async url=>{assert.equal(url.origin,'https://itunes.apple.com');assert.equal(url.searchParams.get('entity'),'album');return {ok:true,json:async()=>({results:[{collectionId:7,collectionName:'Album',artistName:'Artist',collectionViewUrl:'https://music.apple.com/album/7'},{collectionId:8,collectionName:'Bad link',collectionViewUrl:'javascript:bad'}]})};});
 assert.equal(items.length,1);assert.equal(items[0].id,'7');assert.equal(items[0].title,'Album');
});
