import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fullDetailReviewAction} from '../src/film-detail-actions.js';

test('full detail offers Your Take so members can write a review after saving status',()=>{
 assert.match(fullDetailReviewAction({}),/id="full-write-review"/);
 assert.match(fullDetailReviewAction({}),/Your Take · write a review/);
 assert.match(fullDetailReviewAction({review:'Loved it'}),/Edit Your Take/);
});

test('Your Take dialog keeps a review field and More about the film reopens it',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/id="quick-review-text"/);
 assert.match(source,/clear-review/);
 assert.match(source,/fullDetailReviewAction/);
 assert.match(source,/querySelector\('#full-write-review'\)\.onclick/);
 assert.match(source,/openTitleStatus\(id\)/);
 assert.match(source,/\[data-poster-take\].*openTitleStatus/s);
 assert.match(source,/await showTakeSaving\(\)/);
 assert.match(source,/await finishSaving\(\);\}if\(!saved\)return;dialog\.close/);
});
