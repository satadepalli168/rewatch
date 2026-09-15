import {test} from 'node:test';
import assert from 'node:assert/strict';
import {availableAudio,matchesLanguageAccess,setLanguagePolicy,refreshLanguagePolicy} from '../src/language-access.js';
import {matchesDiscoveryFilters} from '../src/discovery-filters.js';
import {searchMovies} from '../src/movie-search.js';
const movie={id:'verified',title:'Verified',kind:'movie',year:2020,original_language:'Telugu',language:'Telugu',audio_languages:['Telugu','Hindi','Tamil','English'],genres:[]};
test('ordered verified audio supports original, dubbed, third and fourth language',()=>{
 assert.deepEqual(availableAudio(movie),['telugu','hindi','tamil','english']);
 for(const language of movie.audio_languages)assert.ok(matchesLanguageAccess(movie,[],{all:false,languages:[language]}));
 assert.equal(matchesLanguageAccess(movie,[],{all:false,languages:['French']}),false);
});
test('original fallback only for absent audio; no spoken, translated, subtitle or country inference',()=>{
 assert.deepEqual(availableAudio({original_language:'Japanese',spoken_languages:['English'],subtitles:['Hindi'],country:'IN'}),['japanese']);
 assert.deepEqual(availableAudio({original_language:'Japanese',audio_languages:['English']}),['english']);
 assert.deepEqual(availableAudio({language:'Hindi',edition_type:'dubbed'}),[]);
 assert.equal(matchesLanguageAccess({language:'Unknown'},[],{all:false,languages:['Unknown']}),false);
});
test('default all, explicit empty, and personal/global intersection use the same audio',()=>{
 assert.equal(matchesLanguageAccess({},[],{all:true,languages:[]}),true);
 assert.equal(matchesLanguageAccess(movie,[],{all:false,languages:[]}),false);
 assert.equal(matchesLanguageAccess(movie,['Hindi'],{all:false,languages:['English']}),false);
 assert.equal(matchesLanguageAccess(movie,['English'],{all:false,languages:['English']}),true);
});
test('discovery and search match available audio and reject disallowed personal languages',()=>{
 setLanguagePolicy({all:false,languages:['English']});
 assert.ok(matchesDiscoveryFilters(movie,{language:'English'}));
 assert.equal(matchesDiscoveryFilters(movie,{language:'Hindi'}),false);
 assert.equal(searchMovies([movie],'Verified',{language:'English'}).length,1);
 assert.equal(searchMovies([movie],'Verified',{language:'Hindi'}).length,0);
 setLanguagePolicy({all:true,languages:[]});
});
test('remote error and malformed response fail closed, then recovery succeeds',async()=>{
 await assert.rejects(refreshLanguagePolicy({rpc:async()=>({error:Error('offline')})}));
 assert.equal(matchesLanguageAccess(movie),false);
 await assert.rejects(refreshLanguagePolicy({rpc:async()=>({data:null})}));
 assert.equal(matchesLanguageAccess(movie),false);
 await refreshLanguagePolicy({rpc:async()=>({data:{all:true,languages:[],revision:2}})});
 assert.equal(matchesLanguageAccess(movie),true);
});
test('admin add/edit retains ordered audio and original/edition identity, with provenance',async()=>{
 const {normalizeTitle}=await import('../src/catalog-validation.js');
 const input={title:'Verified',kind:'movie',language:'Hindi',original_language:'Telugu',edition_type:'dubbed',edition_source:'https://example.com/hindi',source_url:'https://example.com/title',audio_languages:'Telugu, Hindi, Tamil, English',audio_language_source:'https://example.com/audio'};
 const row=normalizeTitle(input,'existing-edition');
 assert.equal(row.id,'existing-edition');assert.equal(row.language,'Hindi');assert.equal(row.original_language,'Telugu');assert.equal(row.edition_type,'dubbed');
 assert.deepEqual(row.audio_languages,['Telugu','Hindi','Tamil','English']);
 assert.throws(()=>normalizeTitle({...input,edition_type:'original',edition_source:'',audio_language_source:''}),/verification source/);
});
