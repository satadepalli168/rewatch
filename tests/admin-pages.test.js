import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adminPage,adminPageTitle} from '../src/admin-pages.js';
test('admin deep links select separate pages and unknown pages fall back to settings',()=>{
 for(const p of ['settings','requests','subscribers','creators','database'])assert.equal(adminPage('#admin/'+p),p);
 for(const p of ['#admin','#admin/invalid'])assert.equal(adminPage(p),'settings');
 assert.equal(adminPageTitle('#admin/creators'),'Creator verification');
});
