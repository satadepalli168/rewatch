import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeTitle} from '../src/catalog-validation.js';
const base={title:'Example',kind:'movie',language:'Telugu',source_url:'https://example.com/movie',genres:'Drama, Drama, Music',cast:'Actor One, Actor Two',year:'2026',runtime:'120'};
test('catalog fields normalize without accepting arbitrary ownership or deletion fields',()=>{const v=normalizeTitle({...base,user_id:'bad',deleted_at:'now'},'test-id');assert.equal(v.year,2026);assert.deepEqual(v.genres,['Drama','Music']);assert.equal(v.id,'test-id');assert.equal(v.deleted_at,undefined);assert.equal(v.user_id,undefined);});
test('catalog rejects unsafe links and malformed metadata',()=>{for(const patch of [{source_url:'javascript:alert(1)'},{poster:'https://user:pass@example.com/x.jpg'},{runtime:'-1'},{year:'2026.5'},{kind:'other'},{language:''}])assert.throws(()=>normalizeTitle({...base,...patch},'test-id'));});
test('catalog supports poster filenames and HTTPS uploaded posters',()=>{assert.equal(normalizeTitle({...base,poster:'/poster.jpg'},'test-id').poster,'poster.jpg');assert.equal(normalizeTitle({...base,poster:'https://example.com/image.webp'},'test-id').poster,'https://example.com/image.webp');});
