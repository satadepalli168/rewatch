import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contentTaste} from '../src/content-similarity.js';
import {recommend} from '../src/recommend.js';
const movie=(id,extra={})=>({id,title:id,kind:'movie',year:2000,language:'English',runtime:100,genres:['Drama'],cast:[],moods:[],...extra});
const catalog=[movie('favorite',{director:'Jane Smith',cast:['Alex Stone']}),movie('director',{director:'Jane Smith'}),movie('actor',{cast:['Alex Stone']}),movie('genre'),movie('unrelated',{genres:['Horror'],cast:['Alex Jones']})];
const filters={genre:'Any genre',language:'Any language',kind:'all',mood:'Relaxed',company:'Alone'};
test('cast and director matches outrank broad genre overlap and explain their source',()=>{
 const taste=contentTaste(catalog,{favorite:{rewatch_meter:5}});
 assert.ok(taste(catalog[1]).score>taste(catalog[3]).score);
 assert.ok(taste(catalog[2]).score>taste(catalog[3]).score);
 assert.match(taste(catalog[1]).reason,/Jane Smith.*favorite/);
 assert.match(taste(catalog[2]).reason,/favorite: Alex Stone/);
 assert.equal(taste(catalog[4]),null);
 assert.equal(taste(catalog[0]),null);
});
test('normalizes whole names, ignores duplicate and missing metadata',()=>{
 const films=[movie('a',{genres:[],director:'  JANE   SMITH ',cast:['Alex Stone','Alex Stone']}),movie('b',{genres:[],director:'jane smith',cast:['alex stone']}),movie('c',{genres:[],director:'Unknown',cast:['Alex Jones']}),movie('d',{genres:[],director:'Unknown'})];
 const taste=contentTaste(films,{a:{rating:5},c:{rating:5}});
 assert.ok(Math.abs(taste(films[1]).score-6)<1e-10);
 assert.equal(taste(films[3]),null);
});
test('explicit low meter overrides old ratings; low meters override collection history',()=>{
 for(const entry of [{rewatch_meter:1,rating:5,rewatch:true},{rewatch_meter:2,rating:5},{rewatch_meter:3,rating:5},{}])assert.equal(contentTaste(catalog,{favorite:entry})(catalog[1]),null);
});
test('taste changes immediately when a favorite is removed',()=>{
 const library={favorite:{rewatch:true}};
 assert.ok(contentTaste(catalog,library)(catalog[1]));
 library.favorite={rewatch:false};
 assert.equal(contentTaste(catalog,library)(catalog[1]),null);
});
test('similarity never overrides hard filters, hidden titles, exclusions or cooldowns',()=>{
 const films=[...catalog,movie('telugu',{language:'Telugu',director:'Jane Smith'}),movie('long',{runtime:200,director:'Jane Smith'})];
 const result=recommend(films,{...filters,language:'English',time:120},{favorite:{rewatch_meter:5},director:{feed_hidden:true},actor:{recommend_after:'2030-01-01T00:00:00Z'}},[],['genre'],Date.parse('2026-01-01'));
 assert.deepEqual(result.map(m=>m.id),['favorite','unrelated']);
});
test('other editions do not create a self-match; scores stay bounded across many favorites',()=>{
 const films=[movie('original',{tmdb_id:1}),movie('dub',{tmdb_id:1,language:'Telugu'}),...Array.from({length:30},(_,i)=>movie(`liked-${i}`)),movie('candidate')];
 assert.equal(contentTaste(films,{original:{rating:5}})(films[1]),null);
 const many=Object.fromEntries(films.slice(2,-1).map(m=>[m.id,{rating:5}]));
 assert.equal(contentTaste(films,many)(films.at(-1)).score,contentTaste(films,{'liked-0':{rating:5}})(films.at(-1)).score);
 assert.ok(contentTaste(films,many)(films.at(-1)).score<=6);
});
test('recommendation ranking uses similarity with bounded cold-start mood scores',()=>{
 const cold=recommend(catalog,filters);
 assert.equal(cold.length,catalog.length);
 assert.ok(cold.every(m=>Number.isFinite(m.score)&&m.score>=0&&m.score<=100));
 const warm=recommend(catalog,filters,{favorite:{rating:5}});
 assert.ok(warm.findIndex(m=>m.id==='director')<warm.findIndex(m=>m.id==='genre'));
 assert.match(warm.find(m=>m.id==='actor').reasons[0],/Shares cast/);
});

test('Interested shapes recommendations before any rating, but a low rating overrides it',()=>{
 const movies=[{id:'a',title:'Interested film',kind:'movie',year:2000,genres:['Action'],cast:['Actor A'],director:'Director A'},{id:'b',title:'Related film',kind:'movie',year:2000,genres:['Action'],cast:['Actor A'],director:'Director A'}];
 const match=contentTaste(movies,{a:{interested:true}})(movies[1]);
 assert.ok(match.score>0);assert.match(match.reason,/interested in/);
 assert.equal(contentTaste(movies,{a:{interested:true,rating:1}})(movies[1]),null);
 assert.equal(contentTaste(movies,{a:{interested:true,status:'never'}})(movies[1]),null);
});

test('collection history is a weaker signal than explicit favorites',()=>{const saved=contentTaste(catalog,{favorite:{saved:true}})(catalog[1]);const loved=contentTaste(catalog,{favorite:{rewatch:true}})(catalog[1]);assert.ok(saved.score>0&&saved.score<loved.score);assert.match(saved.reason,/collection/);assert.equal(contentTaste(catalog,{favorite:{saved:true,journal_removed:true}})(catalog[1]),null);});

test('signal priority prefers rewatch seeds over interested and saved',()=>{
 const rewatch=contentTaste(catalog,{favorite:{rewatch:true}})(catalog[1]);
 const interested=contentTaste(catalog,{favorite:{interested:true}})(catalog[1]);
 const saved=contentTaste(catalog,{favorite:{saved:true}})(catalog[1]);
 assert.ok(rewatch.score>interested.score);
 assert.ok(interested.score>saved.score);
 assert.equal(rewatch.seed,'rewatch');
 assert.equal(interested.seed,'interested');
 assert.equal(saved.seed,'saved');
});
