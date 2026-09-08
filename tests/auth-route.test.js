import {test} from 'node:test';
import assert from 'node:assert/strict';
import {authEntryRoute} from '../src/auth-route.js';
test('approved Google sign-in and restored sessions go directly home',()=>{for(const hash of ['', '#', '#login'])assert.equal(authEntryRoute(hash,true),'#home');});
test('signed-out or unapproved accounts stay at login',()=>{for(const hash of ['', '#', '#login'])assert.equal(authEntryRoute(hash,false),'#login');});
test('sign-in preserves the return route to a shared review or browse',()=>{for(const hash of ['#film/movie-522402?review=example','#browse','#library'])assert.equal(authEntryRoute(hash,true),hash);});
