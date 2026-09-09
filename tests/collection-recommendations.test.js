import {test} from 'node:test';
import assert from 'node:assert/strict';
import {collectionItems,collectionPicks} from '../src/collection-recommendations.js';
import {normalizeMoment} from '../src/taste.js';
import handler from '../api/music.js';
const catalog=['a','b','c','d'].map(id=>({id,title:id,genres:['Drama'],cast:[],language:'English',kind:'movie',year:2000,moods:[],director:'Director'}));
test('only active journal entries appear in collection picks',()=>{
 const library={a:{saved:true},b:{saved:true},c:{saved:true,journal_removed:true}};
 assert.deepEqual(collectionItems(catalog,library).map(m=>m.id),['a','b']);
 assert.deepEqual(collectionPicks(catalog,library,{seed:'a'}).map(m=>m.id),['b']);
});
test('seed choice never overrides hidden, low-meter or postponed films',()=>{
 const library={a:{saved:true},b:{saved:true,feed_hidden:true},c:{saved:true,rewatch_meter:1},d:{saved:true,recommend_after:'2099-01-01'}};
 assert.deepEqual(collectionPicks(catalog,library,{seed:'a'}),[]);
});
test('songs and albums stay separate and artist matches rank first',()=>{
 const library={a:{saved:true,director_cuts:[{id:'s1',title:'First',type:'Song',creator:'Artist',tags:[]},{id:'s2',title:'Second',type:'Song',creator:'Artist',tags:[]},{id:'s3',title:'Third',type:'Song',creator:'Other',tags:[]},{id:'al',title:'Album',type:'Album'}]}};
 assert.equal(collectionItems(catalog,library,'albums').length,1);
 const picks=collectionPicks(catalog,library,{type:'songs',seed:'a:s1'});
 assert.equal(picks[0].title,'Second');assert.match(picks[0].reasons[0],/Artist/);
 assert.equal(normalizeMoment({type:'Album',title:'Album'},'id').type,'Album');
 assert.deepEqual(collectionPicks(catalog,library,{type:'songs',search:'missing'}),[]);
});
function response(){return {statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v;},end(value){this.body=JSON.parse(value);}};}
test('music API validates queries before contacting provider',async()=>{
 const res=response();await handler({method:'GET',url:'/api/music?type=bad&q=a'},res);assert.equal(res.statusCode,400);
 const post=response();await handler({method:'POST',url:'/api/music'},post);assert.equal(post.statusCode,405);
});
test('music API uses fixed provider, correct media type and normalizes results',async t=>{
 t.mock.method(globalThis,'fetch',async url=>{assert.equal(url.hostname,'itunes.apple.com');assert.equal(url.searchParams.get('entity'),'album');return {ok:true,json:async()=>({results:[{collectionId:42,collectionName:'Album',artistName:'Artist',collectionViewUrl:'https://music.apple.com/album/42'}]})};});
 const res=response();await handler({method:'GET',url:'/api/music?type=albums&q=Artist'},res);assert.equal(res.statusCode,200);assert.equal(res.body.items[0].title,'Album');
});
test('provider failures produce a retryable error',async t=>{
 t.mock.method(globalThis,'fetch',async()=>{throw new Error('offline');});const res=response();await handler({method:'GET',url:'/api/music?type=songs&q=Artist'},res);assert.equal(res.statusCode,502);
});
test('removed music disappears and blocked music never enters picks',()=>{
 const library={a:{saved:true,director_cuts:[{id:'removed',title:'Gone',type:'Song',removed:true},{id:'hidden',title:'Hidden',type:'Song',do_not_recommend:true},{id:'ok',title:'Listen',type:'Song'}]}};
 assert.deepEqual(collectionItems(catalog,library,'songs').map(m=>m.title),['Hidden','Listen']);
 assert.deepEqual(collectionPicks(catalog,library,{type:'songs'}).map(m=>m.title),['Listen']);
});

test('movie and show collection tabs keep their respective media types',()=>{const c=[{id:'m',kind:'movie',year:2000},{id:'s',kind:'tv'}],l={m:{status:'watched'},s:{status:'watchlist'}};assert.deepEqual(collectionItems(c,l,'movies').map(m=>m.id),['m']);assert.deepEqual(collectionItems(c,l,'shows').map(m=>m.id),['s']);});
