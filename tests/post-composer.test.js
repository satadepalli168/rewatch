import test from 'node:test';
import assert from 'node:assert/strict';
import {matchingSongs,postTitleIds,vibePrompts} from '../src/post-controls.js';

test('vibe prompts cover listening, watching and watched',()=>{
 assert.deepEqual(Object.keys(vibePrompts),['listening','watching','watched']);
 for(const prompt of Object.values(vibePrompts))assert.match(prompt,/@$/);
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
