import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matchingSongs,postTitleIds,vibePrompts} from '../src/post-controls.js';

test('vibe prompts cover listening, watching and watched',()=>{
 assert.deepEqual(Object.keys(vibePrompts),['listening','watching','watched']);
 for(const prompt of Object.values(vibePrompts))assert.match(prompt,/@$/);
});

test('Create Story and Article options share the same left-aligned card layout',()=>{
 const source=readFileSync(new URL('../src/post-controls.js',import.meta.url),'utf8');
 const css=readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
 assert.match(source,/data-format="story"/);
 assert.match(source,/data-format="article"/);
 assert.match(css,/\.create-options .create-option\{[^}]*justify-items:start/);
 assert.match(css,/\.create-options .create-option\{[^}]*text-align:left/);
 assert.match(css,/\.create-chooser>header\{[^}]*display:flex/);
 const markup=readFileSync(new URL('../src/post-controls.js',import.meta.url),'utf8');
 assert.match(markup,/class="create-option"[^>]*data-format="story"/);
 assert.match(markup,/class="create-option"[^>]*data-format="article"/);
});

test('song mentions search title and creator and retain their linked title',()=>{
 const records=[
  {id:'song-1',kind:'song',title:'Samajavaragamana',creator:'Sid Sriram',title_id:'movie-1',deleted_at:null},
  {id:'album-1',kind:'album',title:'Ala Vaikunthapurramuloo',creator:'Thaman',title_id:'movie-1',deleted_at:null},
  {id:'song-2',kind:'song',title:'Hidden',creator:'Sid Sriram',title_id:'movie-2',deleted_at:'2026-01-01'}
 ];
 assert.deepEqual(matchingSongs(records,'sId'),[{id:'music:song-1',kind:undefined,title:'Samajavaragamana',creator:'Sid Sriram',title_id:'movie-1',entity:'song'}].map(({kind,...row})=>row));
});

test('song mentions create one poster slide per linked title',()=>{
 const selected=[
  {id:'music:a',entity:'song',title_id:'movie-1'},
  {id:'music:b',entity:'song',title_id:'movie-1'},
  {id:'music:c',entity:'song',title_id:null},
  {id:'movie-2',entity:'title'}
 ];
 assert.deepEqual(postTitleIds(selected),['movie-1','movie-2']);
});
