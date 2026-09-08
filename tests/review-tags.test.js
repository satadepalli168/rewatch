import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mentionHandle,reviewTokens,matchesReviewToken,taggedReview,peopleForReview,activeReviewToken} from '../src/review-tags.js';
test('mentions and tags support Unicode while ignoring email addresses',()=>{
 assert.deepEqual(reviewTokens('Loved @EmmaStone! #ComfortWatch #సినిమా email@example.com').map(t=>t.value),['@EmmaStone','#ComfortWatch','#సినిమా']);
 assert.equal(mentionHandle('S. S. Rajamouli'),'SSRajamouli');
});
test('search matches complete tokens rather than prefixes',()=>{
 assert.ok(matchesReviewToken('@EmmaStone #ComfortWatch','@emmastone'));
 assert.ok(!matchesReviewToken('@EmmaStoneFan #ComfortWatch','#Comfort'));
 assert.ok(!matchesReviewToken('@EmmaStoneFan','@EmmaStone'));
});
test('tag rendering escapes all content and encodes links',()=>{
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const html=taggedReview('<script>bad</script> @EmmaStone\n\n#Good',escape);
 assert.ok(!html.includes('<script>'));assert.match(html,/\/review-search\?q=%40EmmaStone/);assert.ok(html.includes('\n\n'));assert.match(html,/q=%23Good/);
});
test('autocomplete targets only token at the caret',()=>{
 assert.deepEqual(activeReviewToken('Great @Em',9),{prefix:'@',query:'Em',start:6,end:9});
 assert.equal(activeReviewToken('email@Em',8),null);
 assert.equal(activeReviewToken('A paragraph\n',12),null);
 assert.deepEqual(activeReviewToken('#',1),{prefix:'#',query:'',start:0,end:1});
});
test('people suggestions prioritize film credits and deduplicate handles',()=>{
 const people=peopleForReview({cast:['Emma Stone'],director:'Damien Chazelle',crew:[{name:'Justin Hurwitz',job:'Composer'}]},[{cast:['Emma Stone','Ryan Gosling']}]);
 assert.deepEqual(people.map(p=>p.name),['Emma Stone','Damien Chazelle','Justin Hurwitz','Ryan Gosling']);
 assert.equal(people[2].role,'Composer');assert.equal(people[3].local,false);
});
