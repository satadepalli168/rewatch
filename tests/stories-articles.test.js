import test from 'node:test';
import assert from 'node:assert/strict';
import {storyIsActive} from '../src/stories.js';
import {validateArticleMedia} from '../src/post-controls.js';
import {isFeedPost,feedPostLabel} from '../src/following-feed.js';
test('stories expire at the deadline, including an already open view',()=>{const now=Date.parse('2026-09-15T12:00:00Z');assert.equal(storyIsActive({expires_at:'2026-09-15T12:00:01Z'},now),true);assert.equal(storyIsActive({expires_at:'2026-09-15T12:00:00Z'},now),false);assert.equal(storyIsActive({expires_at:null},now),false);});
test('article uploads enforce type, count and size before uploading',()=>{assert.doesNotThrow(()=>validateArticleMedia([{type:'image/png',size:1024}]));assert.throws(()=>validateArticleMedia([{type:'image/svg+xml',size:100}]));assert.throws(()=>validateArticleMedia([{type:'video/mp4',size:20971521}]));assert.throws(()=>validateArticleMedia(Array(5).fill({type:'image/png',size:1})));});
test('stories stay out of the permanent feed and are not mislabeled as posts',()=>{
 assert.equal(isFeedPost({content_format:'story'}),false);
 assert.equal(isFeedPost({content_format:'article'}),true);
 assert.equal(isFeedPost({content_format:'post'}),true);
 assert.equal(isFeedPost({post_kind:'review'}),true);
 assert.equal(feedPostLabel({post_kind:'review'}),'review');
 assert.equal(feedPostLabel({content_format:'article'}),'article');
 assert.equal(feedPostLabel({content_format:'story'}),'story');
 assert.equal(feedPostLabel({content_format:'post',post_kind:'watching'}),'post');
});
