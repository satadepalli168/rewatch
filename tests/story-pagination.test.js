import {test} from 'node:test';
import assert from 'node:assert/strict';
import {paginateStoryText,wrapStoryText} from '../src/story-share.js';
test('long reviews retain every wrapped line across numbered pages',()=>{
 const review=Array.from({length:60},(_,i)=>`Paragraph ${i}: a complete thought.`).join('\n');
 const pages=paginateStoryText(review,s=>s.length,24);
 assert.ok(pages.length>1);assert.ok(pages.every(p=>p.length<=11));
 assert.deepEqual(pages.flat(),wrapStoryText(review,s=>s.length,24,Infinity).lines);
 assert.match(pages.at(-1).join(' '),/complete thought/);
});
test('unbroken text and blank paragraphs continue without losing characters',()=>{
 const text='x'.repeat(250)+'\n\nEnd';const pages=paginateStoryText(text,s=>s.length,10);
 assert.equal(pages.flat().join(''),'x'.repeat(250)+'End');
 assert.ok(pages.flat().includes(''));
});
