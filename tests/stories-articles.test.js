import test from 'node:test';import assert from 'node:assert/strict';
import {storyIsActive} from '../src/stories.js';
import {validateArticleMedia} from '../src/post-controls.js';
test('stories expire at the deadline, including an already open view',()=>{const now=Date.parse('2026-09-15T12:00:00Z');assert.equal(storyIsActive({expires_at:'2026-09-15T12:00:01Z'},now),true);assert.equal(storyIsActive({expires_at:'2026-09-15T12:00:00Z'},now),false);assert.equal(storyIsActive({expires_at:null},now),false);});
test('article uploads enforce type, count and size before uploading',()=>{assert.doesNotThrow(()=>validateArticleMedia([{type:'image/png',size:1024}]));assert.throws(()=>validateArticleMedia([{type:'image/svg+xml',size:100}]));assert.throws(()=>validateArticleMedia([{type:'video/mp4',size:20971521}]));assert.throws(()=>validateArticleMedia(Array(5).fill({type:'image/png',size:1})));});
