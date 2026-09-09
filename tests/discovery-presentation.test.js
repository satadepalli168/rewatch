import test from 'node:test';import assert from 'node:assert/strict';
import {hasRecordedTake,recommendationActionLabel,upcomingTitles} from '../src/discovery-presentation.js';
test('recommendation action distinguishes status and rating from interest alone',()=>{
 for(const entry of [{status:'watched'},{status:'watchlist'},{rating:0.25}]){assert.equal(hasRecordedTake(entry),true);assert.equal(recommendationActionLabel(entry),'More about the film');}
 for(const entry of [undefined,{}, {interested:true},{saved:true}])assert.equal(recommendationActionLabel(entry),'Your Take');
});
test('upcoming uses public master rows, dates, notable announcements, and stable chronological order',()=>{
 const now=new Date('2026-09-10T12:00:00');const rows=[{id:'far',title:'Far',release_date:'2027-04-07'},{id:'near',title:'Near',release_date:'2026-09-11'},{id:'done',title:'Done',release_date:'2026-09-10'},{id:'private',title:'Private',release_date:'2026-09-12',visibility:'private'},{id:'deleted',title:'Deleted',release_date:'2026-09-12',deleted_at:'2026-09-01'},{id:'unannounced',title:'Other',release_date:'2028-01-01'}];
 assert.deepEqual(upcomingTitles(rows,[{id:'far'},{id:'missing'}],now).map(m=>m.id),['near','far','unannounced']);
 assert.equal(upcomingTitles([{id:'near',title:'Near',release_date:'2026-09-11',premiere_date:'2026-09-10'}],[],now).length,0);
});
