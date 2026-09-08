import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cleanRoute,currentRoute,normalizeLegacyRoute} from '../src/navigation.js';
test('routes use paths, including old shared links and admin pages',()=>{
 for(const [from,to] of [['#home','/home'],['/#login','/login'],['#admin/creators','/admin/creators'],['#film/movie-1?review=a','/film/movie-1?review=a'],['/swipe','/swipe']])assert.equal(cleanRoute(from),to);
});
test('legacy links normalize without consuming OAuth token fragments',()=>{
 let replaced=null;globalThis.history={replaceState:(_a,_b,url)=>replaced=url};
 globalThis.location={pathname:'/',search:'?edit-profile=1',hash:'#profile'};normalizeLegacyRoute();assert.equal(replaced,'/profile?edit-profile=1');
 replaced=null;globalThis.location.hash='#access_token=secret';normalizeLegacyRoute();assert.equal(replaced,null);
 delete globalThis.history;delete globalThis.location;
});
test('path routes preserve film review query parameters and ignore display-only query flags',()=>{
 globalThis.location={pathname:'/film/movie-1',search:'?review=abc'};assert.equal(currentRoute(),'#film/movie-1?review=abc');
 globalThis.location={pathname:'/profile',search:'?edit-profile=1'};assert.equal(currentRoute(),'#profile');delete globalThis.location;
});
