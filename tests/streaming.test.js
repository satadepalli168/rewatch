import {test} from 'node:test';
import assert from 'node:assert/strict';
import {availableOn} from '../src/streaming.js';
import {discoverRange,normalizeStreamingMovie} from '../scripts/streaming-import-lib.mjs';
test('service availability is regional and missing data is not a match',()=>{
 const m={providers:{IN:{flatrate:[{provider_name:'Amazon Prime Video'}]}}};
 assert.equal(availableOn(m,'Amazon Prime','IN'),true);
 assert.equal(availableOn(m,'Amazon Prime','US'),false);
 assert.equal(availableOn({},'Netflix','IN'),false);
});
test('free YouTube excludes rentals and YouTube Premium',()=>{
 assert.equal(availableOn({providers:{US:{rent:[{provider_name:'YouTube'}],flatrate:[{provider_name:'YouTube Premium'}]}}},'YouTube free','US'),false);
 assert.equal(availableOn({providers:{US:{ads:[{provider_name:'YouTube'}]}}},'YouTube free','US'),true);
});
test('import paginates and deduplicates discovered titles',async()=>{
 let calls=0;const result=await discoverRange(async()=>({total_pages:2,results:[{id:++calls},{id:1}]}),{},'2000-01-01','2000-01-31');
 assert.equal(calls,2);assert.deepEqual(result.map(m=>m.id),[1,2]);
});
test('oversized single-day result fails instead of silently truncating',async()=>{
 await assert.rejects(discoverRange(async()=>({total_pages:501,results:[]}),{},'2000-01-01','2000-01-01'),/incomplete/);
});
test('normalization preserves Kannada and source provider data',()=>{
 const m=normalizeStreamingMovie({id:1,title:'Example',original_language:'kn',release_date:'2022-01-01',genres:[]});
 assert.equal(m.language,'Kannada');assert.equal(m.year,2022);
});

test('country-specific services never match unsupported regions',()=>{const film={providers:{IN:{flatrate:[{provider_name:'Hulu'}]},US:{flatrate:[{provider_name:'Hotstar'}]}}};assert.equal(availableOn(film,'Hulu','IN'),false);assert.equal(availableOn(film,'Hotstar','US'),false);});

test('service menus use regional options and the YouTube display label',async()=>{const {servicesForRegion}=await import('../src/streaming.js');const names=region=>servicesForRegion(region).map(s=>s.name);assert.ok(!names('IN').includes('Hulu'));assert.ok(names('US').includes('Hulu'));assert.ok(!names('US').includes('Hotstar'));assert.ok(names('IN').includes('YouTube'));assert.ok(!names('IN').includes('YouTube free'));});
