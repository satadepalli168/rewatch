import test from 'node:test';
import assert from 'node:assert/strict';
import {ensureCatalogTitle} from '../src/catalog-resolve.js';
import {canReviewTitle} from '../src/release-eligibility.js';

const now=new Date('2026-09-24T12:00:00');

test('ensureCatalogTitle loads a missing upcoming title into the shared catalog',async()=>{
 const catalog=[];
 const upcoming={id:'movie-upcoming',title:'Soon',release_date:'2026-12-01',visibility:'public',review_enabled:true};
 const movie=await ensureCatalogTitle(catalog,'movie-upcoming',{db:{},loadTitle:async()=>upcoming,canReview:m=>canReviewTitle(m,now)});
 assert.equal(movie.id,'movie-upcoming');
 assert.equal(catalog.length,1);
 assert.equal(canReviewTitle(catalog[0],now),true);
});

test('ensureCatalogTitle refreshes review_enabled after manual push to public',async()=>{
 const catalog=[{id:'movie-upcoming',title:'Soon',release_date:'2026-12-01',visibility:'public',review_enabled:false}];
 const movie=await ensureCatalogTitle(catalog,'movie-upcoming',{
  db:{},
  loadTitle:async()=>({id:'movie-upcoming',title:'Soon',release_date:'2026-12-01',visibility:'public',review_enabled:true}),
  canReview:m=>canReviewTitle(m,now),
  refreshLocked:true
 });
 assert.equal(movie.review_enabled,true);
 assert.equal(canReviewTitle(movie,now),true);
 assert.equal(catalog.length,1);
});

test('ensureCatalogTitle leaves released titles alone when already loaded',async()=>{
 const catalog=[{id:'movie-out',title:'Out',release_date:'2020-01-01',visibility:'public',review_enabled:false}];
 let loads=0;
 const movie=await ensureCatalogTitle(catalog,'movie-out',{
  db:{},
  loadTitle:async()=>{loads++;return {id:'movie-out',title:'Out',release_date:'2020-01-01',visibility:'public'};},
  canReview:m=>canReviewTitle(m,now),
  refreshLocked:true
 });
 assert.equal(loads,0);
 assert.equal(movie.id,'movie-out');
});
