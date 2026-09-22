import test from 'node:test';
import assert from 'node:assert/strict';
import {loadReleaseTitles} from '../backend/features/catalog/repository.js';

test('release load includes undated announcements outside the regular date query',async()=>{
 const calls=[];
 const db={from(){const filters=[];calls.push(filters);return {
  select(){return this},is(...v){filters.push(v);return this},eq(...v){filters.push(v);return this},
  gte(...v){filters.push(v);return this},lte(...v){filters.push(v);return this},gt(...v){filters.push(v);return this},order(){return this},limit(){return this},
  then(resolve,reject){return Promise.resolve({data:filters.some(([k])=>k==='push_to_announcement')?[{id:'undated',title:'Announcement',push_to_announcement:true}]:[]}).then(resolve,reject)}
 }}};
 const rows=await loadReleaseTitles(db,'2026-09-21','2027-03-21');
 assert.deepEqual(rows.map(m=>m.id),['undated']);
 for(const filters of calls){assert.ok(filters.some(([k,v])=>k==='visibility'&&v==='public'));assert.ok(filters.some(([k,v])=>k==='deleted_at'&&v===null));}
});
