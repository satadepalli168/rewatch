import {test} from 'node:test';
import assert from 'node:assert/strict';
import {authEntryRoute} from '../src/auth-route.js';
test('approved Google sign-in and restored sessions go directly home',()=>{for(const hash of ['', '#', '#login'])assert.equal(authEntryRoute(hash,true),'#home');});
test('signed-out or unapproved accounts stay at login',()=>{for(const hash of ['', '#', '#login'])assert.equal(authEntryRoute(hash,false),'#login');});
test('sign-in preserves the return route to a shared review or browse',()=>{for(const hash of ['#film/movie-522402?review=example','#browse','#library'])assert.equal(authEntryRoute(hash,true),hash);});

test('sign-in return preserves local screens and rejects external destinations',async()=>{
 const {safeSignInReturn}=await import('../src/auth-route.js');
 for(const route of ['/#library','/#swipe','/profile/cinemate/watched?rating=4'])assert.equal(safeSignInReturn(route),route.replace('/#','/'));
 for(const route of [null,'https://evil.example','//evil.example','/\\evil.example','/login','/#login','/'])assert.equal(safeSignInReturn(route),'/home');
});

test('login return state cannot override a directly loaded app page',async()=>{
 const {shouldRestoreSignIn}=await import('../src/auth-route.js');
 for(const route of ['/home','/swipe','/browse','/admin/settings','/profile/cinemate'])assert.equal(shouldRestoreSignIn(route),false);
 for(const route of ['/','/login'])assert.equal(shouldRestoreSignIn(route),true);
});
