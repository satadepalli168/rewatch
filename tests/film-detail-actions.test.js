import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fullDetailReviewAction} from '../src/film-detail-actions.js';

test('full detail review action labels writing and editing',()=>{
 assert.match(fullDetailReviewAction({}),/id="full-write-review"/);
 assert.match(fullDetailReviewAction({}),/Your Take · write a review/);
 assert.match(fullDetailReviewAction({review:'Loved it'}),/Edit Your Take/);
});

test('Your Take keeps clear-review and overlay save flow; Home keeps vibe entry points',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/id="quick-review-text"/);
 assert.match(source,/clear-review/);
 assert.match(source,/id="edit-take-review"/);
 assert.match(source,/await showTakeSaving\(\)/);
 assert.match(source,/await finishSaving\(\);\}if\(!saved\)return;dialog\.close/);
 assert.match(source,/openTitleStatus\(id\)/);
 assert.match(source,/homeFeed\(/);
 assert.match(source,/data-create-vibe/);
 assert.match(source,/openCreateChooser/);
});
