import test from 'node:test';
import assert from 'node:assert/strict';
import {wrapStoryText,storyLink,storyCaption} from './story-share.js';
test('story link sends traffic to production without journal text or identity',()=>{
 const url=new URL(storyLink('movie-123-hi'));
 assert.equal(url.origin,'https://rewatch.world');
 assert.equal(url.searchParams.get('utm_source'),'instagram');
 assert.equal(url.searchParams.get('utm_content'),'movie-123-hi');
 assert.equal(url.pathname,'/film/movie-123-hi');
 assert.equal(new URL(storyLink('movie-123-hi','review-456')).searchParams.get('review'),'review-456');
 assert.equal(url.searchParams.has('review'),false);
});
test('story excerpt preserves paragraphs and visibly truncates overflow',()=>{
 const measure=t=>Array.from(t).length;
 assert.deepEqual(wrapStoryText('First\n\nSecond',measure,20,5),{lines:['First','','Second'],truncated:false});
 const result=wrapStoryText('A'.repeat(200),measure,10,3);
 assert.equal(result.lines.length,3);assert.ok(result.lines.every(l=>measure(l)<=10));assert.ok(result.lines.at(-1).endsWith('…'));assert.equal(result.truncated,true);
});

test('story caption includes title, quarter rating, paragraphs and canonical links',()=>{
 const text=storyCaption({id:'movie-1',title:'Example'},{rating:3.75},'First paragraph.\n\nSecond paragraph.');
 assert.ok(text.startsWith('Here is my rewatch review of this film\n\nExample\n\nRating: 3.75/5'));
 assert.ok(text.includes('First paragraph.\n\nSecond paragraph.'));
 assert.ok(text.includes('Rewatch · https://rewatch.world'));
 assert.ok(text.includes('https://rewatch.world/film/movie-1?'));
});
