import test from 'node:test';import assert from 'node:assert/strict';
import {parseProfileRoute,profilePath,validUsername,normalizeUsername,profileFilters} from '../src/profile-route.js';
import {profileStats,profilePoster,creatorBadge,profileName} from '../src/profile-components.js';
test('profile URLs use canonical usernames and four direct stat routes',()=>{
 for(const section of ['watched','reviews','following','followers']){const path=profilePath('Sai',section);assert.equal(path,`/profile/sai/${section}`);assert.deepEqual(parseProfileRoute(path),{username:'sai',section});assert.ok(profileStats({username:'sai'},{watched:7}).includes(`href="${path}"`));}
 assert.equal(parseProfileRoute('/profile/%zz').invalid,true);assert.equal(parseProfileRoute('/profile/sai/admin').invalid,true);assert.equal(parseProfileRoute('/other'),null);
});
test('usernames reject reserved names and unsafe paths',()=>{
 assert.equal(normalizeUsername(' Sai '),'sai');for(const name of ['admin','api','login','signup','profile','settings','a','../sai','user@email.com','User'])assert.equal(validUsername(name),false);assert.equal(validUsername('sai_16'),true);
});
test('watched URL state parses safely and preserves supported filters',()=>{
 assert.deepEqual(profileFilters('?genre=Drama&decade=2010&rating=4.5&sort=rating&page=2'),{filters:{genre:'Drama',decade:'2010',rating:'4.5',sort:'rating'},page:2});
 assert.equal(profileFilters('?page=-1&sort=private&rating=oops').page,0);
});
test('profile card output escapes user content and preserves quarter-star precision',()=>{
 const card=profilePoster({id:'film-1',title:'<script>',rating:4.25,poster:null});assert.match(card,/4.25/);assert.match(card,/&lt;script&gt;/);assert.ok(!profilePoster({id:'x',title:'Title',rating:0}).includes('Rated 0'));assert.match(profileName({display_name:'<img>',is_verified_creator:true}),/&lt;img&gt;/);assert.match(creatorBadge(true),/aria-label="Verified Creator"/);
});
