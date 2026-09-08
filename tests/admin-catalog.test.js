import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deleteTitle} from '../backend/features/catalog/admin-repository.js';
import {refreshMusicCatalog,hydrateMusicMoment,persistMusicMoments} from '../backend/features/music/catalog.js';
test('permanent deletion uses only the checked Admin RPC and surfaces rejection',async()=>{
 const db={rpc:async(name,args)=>{assert.equal(name,'admin_delete_title');assert.deepEqual(args,{target_title_id:'title-1'});return {error:new Error('Admin access required')};}};
 await assert.rejects(deleteTitle(db,'title-1'),/Admin access/);
});
test('music stores a master ID while keeping personal notes and preferences separate',async()=>{
 const row={id:'master-1',title:'Song',creator:'Artist',url:'https://example.com/song',kind:'song',language:'Tamil'};
 const db={rpc:async()=>({data:row})};const stored=await persistMusicMoments(db,[{id:'personal-1',type:'Song',title:'Song',creator:'Artist',url:row.url,note:'My memory',starred:true}]);
 assert.equal(stored[0].master_music_id,row.id);assert.equal(stored[0].note,'My memory');assert.ok(!Object.hasOwn(stored[0],'title'));assert.equal(hydrateMusicMoment(stored[0]).title,'Song');
});
