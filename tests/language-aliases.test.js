import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LANGUAGE_ALIASES,languageKey,languageChoices,languageLabel} from '../src/language-names.js';
import {availableAudio,matchesLanguageAccess,setLanguagePolicy} from '../src/language-access.js';
import {mountLanguageAccess} from '../src/admin-language-access.js';
const migration=readFileSync(new URL('../supabase/migrations/20260913064243_language_aliases.sql',import.meta.url),'utf8');
test('names/codes parity: every JS alias has the identical SQL canonical key',()=>{
 const sqlAliases=[...migration.matchAll(/when '([^']+)' then '([^']+)'/g)].map(([,code,key])=>[code,key]);
 assert.deepEqual(sqlAliases,LANGUAGE_ALIASES.flatMap(([name,...codes])=>codes.map(code=>[code,name.toLowerCase()])));
 for(const [name,...codes] of LANGUAGE_ALIASES)for(const code of [name,...codes]){
  assert.equal(languageKey(` ${code.toUpperCase()} `),name.toLowerCase());
  assert.deepEqual(availableAudio({audio_languages:[code,name]}),[name.toLowerCase()]);
 }
});
test('false unknown: unknown audio never satisfies restricted or personal choices',()=>{
 for(const value of ['unknown','xx','und','zxx','',null]){
  const title={original_language:value,audio_languages:[value]};
  assert.deepEqual(availableAudio(title),[]);
  assert.equal(matchesLanguageAccess(title,[],{all:false,languages:[value]}),false);
  assert.equal(matchesLanguageAccess(title,['English'],{all:true,languages:[]}),false);
  assert.equal(matchesLanguageAccess(title,[],{all:true,languages:[]}),true);
 }
});
test('global/personal intersections resolve aliases on both boundaries without overgrant',()=>{
 const title={original_language:'te',audio_languages:['te','Hindi','ta','eng']};
 for(const global of ['te','Telugu','tel'])for(const personal of ['te','Telugu','tel']){
  assert.equal(matchesLanguageAccess(title,[personal],{all:false,languages:[global]}),true);
 }
 assert.equal(matchesLanguageAccess(title,['hi'],{all:false,languages:['English']}),false);
 assert.equal(matchesLanguageAccess(title,['en'],{all:false,languages:['eng']}),true);
 assert.equal(matchesLanguageAccess(title,[],{all:false,languages:[]}),false);
 assert.deepEqual(setLanguagePolicy({all:false,languages:['TE','Hindi']}).languages,['telugu','hindi']);
 setLanguagePolicy({all:true,languages:[]});
});
test('ordered audio, fallback rules, and input metadata are preserved',()=>{
 const title={original_language:'te',language:'Telugu',audio_languages:['te','Telugu','hi','ta','en']};
 const before=structuredClone(title);
 assert.deepEqual(availableAudio(title),['telugu','hindi','tamil','english']);
 assert.deepEqual(title,before);
 assert.deepEqual(availableAudio({original_language:'te',audio_languages:['xx']}),[]);
 assert.deepEqual(availableAudio({original_language:'te'}),['telugu']);
 assert.deepEqual(availableAudio({language:'hi',edition_type:'dubbed'}),[]);
 assert.equal(languageKey('new language'),'new language');
 assert.notEqual(languageKey('yue'),languageKey('zh'));
});
test('display uniqueness: admin choices and existing saved aliases show one checked friendly label',async()=>{
 const values=['te','Telugu','hi','Hindi','ta','Tamil','ml','Malayalam','en','English','cn','Chinese','xx','und','zxx','unknown'];
 assert.deepEqual(languageChoices(values).map(languageLabel),['Chinese','English','Hindi','Malayalam','Tamil','Telugu']);
 const fieldset={};const form={elements:{all:{checked:false}},querySelector:()=>fieldset};
 const root={querySelector:()=>form};
 await mountLanguageAccess(root,{db:{rpc:async name=>({data:name==='catalog_languages'?values:{all:false,languages:['te','cn','und']}})},esc:s=>s,onChange:async()=>{}});
 assert.equal((root.innerHTML.match(/name="languages"/g)||[]).length,6);
 assert.match(root.innerHTML,/value="telugu" checked> Telugu/);
 assert.match(root.innerHTML,/value="chinese" checked> Chinese/);
 assert.doesNotMatch(root.innerHTML,/value="(?:xx|und|zxx|unknown)"/);
});

// Included in the existing authorization fixture's DO block; execute in BEGIN/ROLLBACK.
export const aliasRollbackChecks=String.raw`
 -- Legacy policy rows stay in their original spelling, and match at read time.
 update private.language_access set allow_all=false,languages=array['TE'];
 if not private.language_allowed(array['Telugu'],'te','Telugu','original',array['tel']) then raise exception 'legacy policy alias denied';end if;
 if (select languages from private.language_access where id)<>array['TE'] then raise exception 'legacy policy rewritten';end if;
 if private.language_allowed(array['Telugu','Hindi'],'te','Telugu','original',array['hi']) then raise exception 'alias intersection overgrant';end if;
 if private.available_audio(array['te','Telugu','hi','Hindi','ta','ml','en','cn','xx','und','zxx'],'te','Telugu','original')<>array['telugu','hindi','tamil','malayalam','english','chinese'] then raise exception 'ordered audio aliases failed';end if;
 if private.available_audio(array['xx','und','zxx','unknown'],null,null,'original')<>'{}' then raise exception 'unknown audio accepted';end if;
 if private.language_allowed(array['xx','und','zxx'],null,null,'original',array['xx']) then raise exception 'unknown restriction matched';end if;
 -- Original aliases need no dub evidence, and remain stored verbatim.
 insert into public.titles(id,title,kind,language,original_language,audio_languages,source_url) values(title_id||'-alias','Alias fixture','movie','Telugu','te',array['Telugu'],'https://example.com/title');
 if not exists(select 1 from public.titles where id=title_id||'-alias' and original_language='te' and audio_languages=array['Telugu'] and audio_language_source is null) then raise exception 'original metadata rewritten';end if;
 begin update public.titles set audio_languages=array['Telugu','Hindi'] where id=title_id||'-alias';raise exception 'unverified additional alias accepted';exception when raise_exception then if sqlerrm='unverified additional alias accepted' then raise;end if;end;
 update public.titles set audio_languages=array['Telugu','Hindi'],audio_language_source='https://example.com/audio' where id=title_id||'-alias';
 update public.titles set audio_languages=array['tel'],audio_language_source=null where id=title_id||'-alias';
 if not exists(select 1 from public.titles where id=title_id||'-alias' and audio_languages=array['Telugu','Hindi'] and audio_language_source='https://example.com/audio') then raise exception 'alias import erased verified audio';end if;
 perform set_config('request.jwt.claim.sub',admin_id::text,true);execute 'set local role authenticated';
 perform public.set_language_access(false,array['te','Telugu','tel','hi']);
 if public.get_language_access()->'languages'<>'["hindi","telugu"]'::jsonb then raise exception 'setter alias dedup failed';end if;
 begin perform public.set_language_access(false,array['und']);raise exception 'unknown setter accepted';exception when raise_exception then if sqlerrm='unknown setter accepted' then raise;end if;end;
 perform public.set_language_access(true,'{}');
 execute 'reset role';
 perform set_config('request.jwt.claim.sub','',true);
`;
