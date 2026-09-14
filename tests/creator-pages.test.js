import test from 'node:test';
import assert from 'node:assert/strict';
import {creatorPath,parseCreatorRoute,creatorCards,creatorWork} from '../src/creator-pages.js';
test('member-specific creator routes round trip names and reject malformed input',()=>{
 const path=creatorPath('Member','S. S. / A&B');const u=new URL(path,'https://rewatch.world');
 assert.deepEqual(parseCreatorRoute(u.pathname,u.search),{username:'member',creator:'S. S. / A&B',page:0});
 for(const [p,q] of [['/profile/%XX/creators',''],['/profile/admin/creators',''],['/insights','?creator='],['/insights','?page=-1'],['/insights','?page=0.5'],['/insights','?creator='+ 'x'.repeat(161)]])assert.equal(parseCreatorRoute(p,q).invalid,true);
 assert.equal(parseCreatorRoute('/profile/member/reviews'),null);
 assert.deepEqual(parseCreatorRoute('/insights','?creator=Director&page=2'),{username:null,creator:'Director',page:2});
});
test('each creator card is a real escaped link with explicit counts',()=>{
 const html=creatorCards([{name:'<Director>',works:2,rated:1,rewatch:1}], 'member');
 assert.match(html,/href="\/profile\/member\/creators\?creator=%3CDirector%3E"/);
 assert.match(html,/2 works · 1 rated · 1 rewatch favorites/);assert.ok(!html.includes('<Director>'));
 assert.ok(!html.includes('Like')&&!html.includes('loved'));
});
test('work rendering preserves separate edition ratings and escapes reviews, no private notes or music for visitors',()=>{
 const work={id:'film',title:'<Film>',rewatch:true,in_collection:true,editions:[{id:'film',rating:0.25,language:'Telugu',status:'watched',review:'<script>bad</script>',music:[{type:'Song',title:'My song',note:'PRIVATE NOTE'}]},{id:'dub',rating:4.75,language:'Hindi',status:'watchlist',music:[]}]};
 const html=creatorWork(work);assert.match(html,/Rated 0.25 \/ 5/);assert.match(html,/Rated 4.75 \/ 5/);assert.match(html,/Shared Rewatch Review/);assert.ok(!html.includes('<script>'));assert.ok(!html.includes('My song'));
 const own=creatorWork(work,{own:true});assert.match(own,/My song/);assert.ok(!own.includes('PRIVATE NOTE'));
 assert.ok(!creatorWork({...work,editions:[{id:'film',rating:0,music:[]}]}).includes('Rated 0'));
});
