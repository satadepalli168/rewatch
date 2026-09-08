import {test} from 'node:test';
import assert from 'node:assert/strict';
import {titleMetadata} from '../src/title-metadata.js';
import {normalizeTitle} from '../src/catalog-validation.js';
const esc=s=>String(s).replaceAll('<','&lt;').replaceAll('>','&gt;');
test('metadata formats source date without timezone shifts and distinguishes shows',()=>{
 const html=titleMetadata({kind:'tv',release_date:'2024-02-29',genres:['Drama'],cast:['Actor <one>']},esc);
 assert.match(html,/Feb 29, 2024/);assert.match(html,/First aired/);assert.match(html,/Actor &lt;one&gt;/);
 assert.match(titleMetadata({year:2005},esc),/2005 · Exact date unavailable/);
 assert.match(titleMetadata({},esc),/Not available/);
});
test('admin date validation preserves unknown dates and rejects impossible days',()=>{
 const base={title:'Film',kind:'movie',language:'Telugu',source_url:'https://example.com'};
 assert.equal(normalizeTitle({...base,release_date:'2024-02-29'}).release_date,'2024-02-29');
 assert.equal(normalizeTitle(base).release_date,null);
 assert.throws(()=>normalizeTitle({...base,release_date:'2023-02-29'}),/valid release date/);
});
