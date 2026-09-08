import test from 'node:test';
import assert from 'node:assert/strict';
import {inJournal,removeJournalPatch,journalSavePatch} from '../src/journal.js';
test('legacy saves and unrated watch entries appear in journal',()=>{for(const e of [{saved:true},{status:'watchlist'},{rating:4},{storyboard:{notes:'Memory'}}])assert.equal(inJournal(e),true);assert.equal(inJournal({feed_hidden:true}),false);assert.equal(inJournal(),false);});
test('removal is reversible and keeps reviews, moments and feed exclusions',()=>{const old={saved:true,review:'My memory',director_cuts:[{title:'Song'}],feed_hidden:true};const removed={...old,...removeJournalPatch()};assert.equal(inJournal(removed),false);assert.equal(removed.review,old.review);assert.deepEqual(removed.director_cuts,old.director_cuts);assert.equal(removed.feed_hidden,true);assert.equal(inJournal({...removed,...journalSavePatch()}),true);});
