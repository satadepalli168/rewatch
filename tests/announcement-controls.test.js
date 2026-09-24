import test from 'node:test';import assert from 'node:assert/strict';
import {isReleased,canReviewTitle} from '../src/release-eligibility.js';
import {upcomingTitles} from '../src/discovery-presentation.js';
import {weeklySelection} from '../src/weekly-selection.js';
import {normalizeTitle} from '../src/catalog-validation.js';
import {adminPage} from '../src/admin-pages.js';
const now=new Date('2026-09-10T12:00:00');
test('manual upcoming picks override calendar placement but never privacy',()=>{
 const rows=[{id:'past',title:'Past',release_date:'2020-01-01'}, {id:'week',title:'Week',release_date:'2026-09-11'}, {id:'undated',title:'Undated'}, {id:'private',title:'Private',visibility:'private'}, {id:'deleted',title:'Deleted',deleted_at:'2026-09-01'}].map(m=>({...m,push_to_announcement:true}));
 assert.deepEqual(new Set(upcomingTitles(rows,[],now).map(m=>m.id)),new Set(['past','week','undated']));
});
test('undated announcements are previews even if their provisional year is old',()=>{
 const m={id:'ann',title:'Announcement',year:2020,push_to_announcement:true};
 assert.equal(isReleased(m,now),false);assert.equal(canReviewTitle(m,now),false);assert.deepEqual(upcomingTitles([m],[],now).map(m=>m.id),['ann']);
});
test('early review override does not rewrite release eligibility or expose private/deleted titles',()=>{
 const m={release_date:'2026-10-01',review_enabled:true};assert.equal(canReviewTitle(m,now),true);assert.equal(isReleased(m,now),false);
 assert.equal(canReviewTitle({...m,visibility:'private'},now),false);assert.equal(canReviewTitle({...m,deleted_at:'2026-09-01'},now),false);
 assert.equal(canReviewTitle({...m,review_enabled:false},now),false);
});
test('weekly picks lead automatic fill, exclusions apply, and clearing restores defaults',()=>{
 const a={id:'a',tmdb_id:1,kind:'movie',title:'A'},b={id:'b',tmdb_id:2,kind:'tv',title:'B',weekly_featured:true,weekly_featured_until:new Date(Date.now()+86400000).toISOString()};const auto=[{tmdb_id:1,title:'A'}];
 assert.deepEqual(weeklySelection([a,b],auto).map(r=>r.title),['B','A']);assert.deepEqual(weeklySelection([a,{...b,weekly_featured:null}],auto).map(r=>r.title),['A']);
 assert.deepEqual(weeklySelection([{...a,weekly_featured:false}],auto),[]);assert.deepEqual(weeklySelection([{...b,visibility:'private'}],auto),[]);
});
test('admin editor persists tri-state weekly choice and review settings',()=>{
 const input={title:'Premiere',language:'Telugu',kind:'movie',source_url:'https://example.com',push_to_announcement:'true',weekly_featured:'false',review_enabled:'true',premiere_date:'2026-09-09'};
 const row=normalizeTitle(input,'p');assert.equal(row.push_to_announcement,true);assert.equal(row.weekly_featured,false);assert.equal(row.review_enabled,true);assert.equal(row.release_date,null);assert.equal(row.premiere_date,'2026-09-09');assert.equal(normalizeTitle({...input,weekly_featured:''},'p').weekly_featured,null);assert.equal(adminPage('#admin/review-titles'),'review-titles');
 const manual=normalizeTitle({title:'Manual',language:'Telugu',kind:'movie',source_url:'https://example.com',visibility:'manual_public',release_date:'2026-12-01'},'m');
 assert.equal(manual.visibility,'public');assert.equal(manual.review_enabled,true);assert.equal(canReviewTitle(manual,now),true);
});
test('master dates automatically move this week titles out of upcoming and into weekly',()=>{
 const rows=[{id:'this',kind:'movie',tmdb_id:22,title:'This week',release_date:'2026-09-11'},{id:'later',title:'Later',release_date:'2026-10-01'},{id:'past',title:'Past',release_date:'2026-09-01'}];
 assert.deepEqual(weeklySelection(rows,[],now).map(r=>r.id),['this']);assert.deepEqual(upcomingTitles(rows,[],now).map(r=>r.id),['later']);
});
test('Endgame encore uses an event date without changing its original release',()=>{
 const m={id:'movie-299534',kind:'movie',tmdb_id:299534,title:'Avengers: Endgame',release_date:'2019-04-24'};
 assert.equal(isReleased(m,now),true);assert.equal(weeklySelection([m],[],new Date('2026-09-25T12:00:00'))[0].events[0].date,'2026-09-25');assert.equal(m.release_date,'2019-04-24');
});
