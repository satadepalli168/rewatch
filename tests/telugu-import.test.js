import {test} from 'node:test';
import assert from 'node:assert/strict';
import {monthWindows,normalizeMovie,discoverWindow} from '../scripts/telugu-import-lib.mjs';
test('date buckets include 2010 and stop at requested date',()=>{const windows=monthWindows(2010,'2011-02-10');assert.equal(windows.length,14);assert.deepEqual(windows[0],['2010-01-01','2010-01-31']);assert.deepEqual(windows.at(-1),['2011-02-01','2011-02-10']);});
test('discovery reads every page and deduplicates movie IDs',async()=>{const calls=[];const result=await discoverWindow(async(path,p)=>{calls.push(p);return {total_pages:3,results:[{id:Number(p.page)},{id:1}]};},'2010-01-01','2010-01-31');assert.equal(calls.length,3);assert.equal(result.length,3);assert.ok(calls.every(p=>p.with_original_language==='te'));});
test('API page cap fails visibly instead of silently truncating',async()=>{await assert.rejects(discoverWindow(async()=>({total_pages:501,results:[]}), '2010-01-01','2010-01-31'),/pagination limit/);});
test('normalization preserves unknown runtime and source identity',()=>{const result=normalizeMovie({id:42,title:'Example',release_date:'2010-01-01',runtime:0,genres:[]});assert.equal(result.runtime,null);assert.equal(result.id,'movie-42');assert.equal(result.language,'Telugu');assert.equal(result.year,2010);});
