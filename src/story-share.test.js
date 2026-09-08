import test from 'node:test';
import assert from 'node:assert/strict';
import {wrapStoryText,storyLink} from './story-share.js';
test('story link sends traffic to production without journal text or identity',()=>{
 const url=new URL(storyLink('movie-123-hi'));
 assert.equal(url.origin,'https://rewatch-opal.vercel.app');
 assert.equal(url.searchParams.get('utm_source'),'instagram');
 assert.equal(url.searchParams.get('utm_content'),'movie-123-hi');
 assert.equal(url.hash,'#film/movie-123-hi');
 assert.equal(new URL(storyLink('movie-123-hi','review-456')).hash,'#film/movie-123-hi?review=review-456');
 assert.equal(url.searchParams.has('review'),false);
});
test('story excerpt preserves paragraphs and visibly truncates overflow',()=>{
 const measure=t=>Array.from(t).length;
 assert.deepEqual(wrapStoryText('First\n\nSecond',measure,20,5),{lines:['First','','Second'],truncated:false});
 const result=wrapStoryText('A'.repeat(200),measure,10,3);
 assert.equal(result.lines.length,3);assert.ok(result.lines.every(l=>measure(l)<=10));assert.ok(result.lines.at(-1).endsWith('…'));assert.equal(result.truncated,true);
});
