import test from 'node:test';import assert from 'node:assert/strict';
import {recentRecommendationKeys} from '../src/recommendation-freshness.js';
test('recent exposure rotates across editions without treating searches as impressions',()=>{
 const now=Date.parse('2026-09-09T12:00:00Z'),catalog=[{id:'a',kind:'movie',tmdb_id:1},{id:'b',kind:'movie',tmdb_id:2}];
 const e=(id,date,context={})=>({title_id:id,type:'recommendation',created_at:date,context});
 assert.deepEqual([...recentRecommendationKeys(catalog,[e('a','2026-09-08'),e('b','2026-09-08',{interaction:'browse_search'})],now)],['movie:1']);
 assert.equal(recentRecommendationKeys(catalog,[e('a','2026-08-01'),e('b','invalid')],now).size,0);
});
import {recommend} from '../src/recommend.js';
import {clearRecommendationSelections} from '../src/review-queue.js';
test('unseen recommendations precede recent favorites and never-watch stays excluded',()=>{
 const now=Date.parse('2026-09-09T12:00:00Z');const film=id=>({id,kind:'movie',title:id,year:2024,language:'English',genres:['Drama'],moods:[],cast:[],providers:{},runtime:90});
 const movies=['seen','new','blocked'].map(film),library={seen:{saved:true},blocked:{status:'never'}};
 const events=[{type:'recommendation',title_id:'seen',created_at:'2026-09-09T11:00:00Z',context:{placement:'home'}}];
 assert.deepEqual(recommend(movies,clearRecommendationSelections('IN'),library,events,[],now).map(m=>m.id),['new','seen']);
});
