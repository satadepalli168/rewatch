import test from 'node:test';
import assert from 'node:assert/strict';
import {syncWindow,discoverReleases,normalizeRelease,withRetry,pool} from '../scripts/sync-catalog-lib.mjs';
import {canReviewTitle} from '../src/release-eligibility.js';
test('rolling discovery window crosses years',()=>assert.deepEqual(syncWindow(new Date('2027-01-01T12:00:00Z')),{start:'2026-12-18',end:'2027-04-01'}));
test('regional movie discovery follows every page with regional event dates',async()=>{
 const calls=[];const rows=await discoverReleases(async(path,p)=>{calls.push(p);return {total_pages:2,results:[{id:Number(p.page)}]};},'movie',{region:'IN'},'2026-10-01','2026-10-02');
 assert.equal(rows.length,2);assert.equal(calls[0]['release_date.gte'],'2026-10-01');assert.equal(calls[1].page,'2');assert.equal(calls[0].region,'IN');
});
test('TV discovery includes returning shows through episode air dates',async()=>{
 let params;await discoverReleases(async(path,p)=>{params=p;return {total_pages:0,results:[]};},'tv',{with_origin_country:'US',dateField:'air_date'},'2026-10-01','2026-10-02');
 assert.equal(params['air_date.gte'],'2026-10-01');assert.equal(params.dateField,undefined);
});
test('invalid provider data never becomes an empty replacement; valid empty removes expired offers',()=>{
 const raw={id:12,name:'Show',first_air_date:'2026-10-01',original_language:'te','watch/providers':{results:{}}};
 assert.deepEqual(normalizeRelease(raw,'tv').providers,{});assert.equal(normalizeRelease(raw,'tv').original_language,'Telugu');
 assert.throws(()=>normalizeRelease({...raw,'watch/providers':{results:[]}},'tv'));
 assert.equal(normalizeRelease({...raw,adult:true},'tv'),null);
 assert.equal(normalizeRelease({...raw,release_date:'1999-12-31'},'movie'),null);
});
test('transient errors retry with backoff; permanent errors do not',async()=>{
 let count=0;const sleeps=[];const result=await withRetry(async()=>{if(++count<3)throw Error('temporary');return 7;},{sleep:async ms=>sleeps.push(ms)});
 assert.equal(result,7);assert.deepEqual(sleeps,[1000,2000]);count=0;
 await assert.rejects(withRetry(async()=>{count++;throw Object.assign(Error('invalid'),{permanent:true});},{sleep:async()=>assert.fail()}));assert.equal(count,1);
});
test('worker pool processes each item once with bounded concurrency',async()=>{
 let active=0,peak=0;const seen=[];await pool([1,2,3,4,5],async n=>{active++;peak=Math.max(peak,active);await Promise.resolve();seen.push(n);active--;},2);
 assert.equal(peak,2);assert.deepEqual(seen.sort(),[1,2,3,4,5]);
});
test('release eligibility advances without changing stored user or title data',()=>{
 const title={release_date:'2026-10-03',visibility:'public'};
 assert.equal(canReviewTitle(title,new Date(2026,9,2)),false);assert.equal(canReviewTitle(title,new Date(2026,9,3)),true);
 assert.equal(canReviewTitle({...title,visibility:'private'},new Date(2026,9,4)),false);
});
