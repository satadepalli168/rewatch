import test from 'node:test';import assert from 'node:assert/strict';
import {QueueBuffer} from '../src/queue-buffer.js';
import {effectiveFilters} from '../src/discovery-state.js';
import {reviewSlides} from '../src/following-feed.js';
import {titleMoodFit} from '../src/title-mood-evidence.js';
const filters={kind:'movie',genre:'Any genre',language:'Any language',service:'Any service',region:'IN'};
const rows=['a','b','c'].map(id=>({id,title:id,kind:'movie',year:2020,genres:['Drama'],language:'English'}));
test('ready buffer advances synchronously and excludes newly saved or hidden titles',()=>{const q=new QueueBuffer();q.replace(rows,filters);q.consume('a');assert.deepEqual(q.visible(rows,{},[],filters).map(m=>m.id),['b','c']);assert.deepEqual(q.visible(rows,{b:{feed_hidden:true},c:{rating:4}},[],filters),[]);});
test('different filters cannot reuse the old queue',()=>{const q=new QueueBuffer();q.replace(rows,filters);assert.deepEqual(q.visible(rows,{},[],{...filters,language:'Hindi'}),[]);});
test('Not rated does not count as a completed take',()=>{const q=new QueueBuffer();q.replace(rows,filters);assert.equal(q.visible(rows,{a:{rating:0}},[],filters).length,3);});
test('empty swipe overrides inherit global settings',()=>{assert.deepEqual(effectiveFilters({language:'Hindi',genre:'Drama'},{language:'Any language',genre:'',kind:'movie'}),{language:'Hindi',genre:'Drama',kind:'movie'});});
test('review slides retain the complete text without HTML conversion',()=>{const text='A'.repeat(1600);assert.equal(reviewSlides(text).join(''),text);assert.ok(reviewSlides(text).every(p=>p.length<=700));});
test('moods use title tags or a median with at least five responses',()=>{const m={moods:['Relaxed'],mood_evidence:{Relaxed:{responses:4,median_response:0}}};assert.equal(titleMoodFit(m,'Relaxed'),1);m.mood_evidence.Relaxed.responses=5;assert.equal(titleMoodFit(m,'Relaxed'),0);assert.equal(titleMoodFit({genres:['Comedy']},'Relaxed'),0);});

test('tiny final review fragment joins the previous slide without losing text',()=>{const text='A'.repeat(1400)+'ic.';const slides=reviewSlides(text);assert.equal(slides.length,2);assert.equal(slides.join(''),text);});
