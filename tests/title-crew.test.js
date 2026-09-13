import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildTasteProfile} from '../src/recommendation/taste-profile.js';
import {normalizeTitle} from '../src/catalog-validation.js';
for(const field of ['music_directors','producers','studios','editors'])test(`${field} responds to positive and negative feedback`,()=>{
 const source={id:'source',[field]:['Crew member']},match={id:'match',[field]:['Crew member']},other={id:'other',[field]:['Other']};
 const liked=buildTasteProfile([source,match,other],{source:{rating:5}});
 const rejected=buildTasteProfile([source,match,other],{source:{status:'never'}});
 assert.ok(liked.affinity(match)>liked.affinity(other));
 assert.ok(rejected.affinity(match)<rejected.affinity(other));
});
test('crew form supports multiple names and removes duplicates',()=>{
 const title=normalizeTitle({title:'Film',language:'Telugu',kind:'movie',source_url:'https://example.com',music_directors:'A, B, A',producers:'P',studios:'S',editors:'E'},'test');
 assert.deepEqual(title.music_directors,['A','B']);assert.deepEqual(title.editors,['E']);
});
