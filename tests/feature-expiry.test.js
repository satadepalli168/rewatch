import test from 'node:test';import assert from 'node:assert/strict';import {weeklySelection,featureActive} from '../src/weekly-selection.js';
const now=new Date('2026-09-13T12:00:00Z');
test('featured promotion expires exactly after its deadline without removing a current release',()=>{
 const old={id:'old',title:'Old',release_date:'2020-01-01',weekly_featured:true,weekly_featured_until:now.toISOString()};
 const fresh={...old,id:'new',weekly_featured_until:'2026-09-14T12:00:00Z'};
 const release={...old,id:'release',release_date:'2026-09-12'};
 assert.equal(featureActive(old,now),false);assert.equal(featureActive(fresh,now),true);
 const rows=weeklySelection([old,fresh,release],[],now);assert.deepEqual(rows.map(m=>m.id),['new','release']);assert.equal(rows[1].weekly_featured,false);assert.ok(rows.every(m=>m.events[0].type==='Release'));
});
test('legacy selections without expiry are not promoted',()=>{assert.equal(featureActive({weekly_featured:true},now),false);});
