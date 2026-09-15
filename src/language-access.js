// One eligibility rule. Array order is editorial release metadata, never ranking.
import {languageKey as key,isKnownAudio} from './language-names.js';
export function availableAudio(title){
 const audio=Array.isArray(title.audio_languages)?title.audio_languages:[];
 const values=audio.length?audio:[title.original_language|| (title.edition_type==='dubbed'?'':title.language)];
 return [...new Set(values.map(key).filter(isKnownAudio))];
}
let policy={all:true,languages:[]};
export const languagePolicy=()=>policy;
export function setLanguagePolicy(value){
 if(!value||typeof value.all!=='boolean'||!Array.isArray(value.languages)||value.languages.some(l=>typeof l!=='string')){policy={all:false,languages:[]};throw Error('Language access could not be verified.');}
 policy={all:value.all,languages:value.languages.map(key),revision:value.revision};return policy;
}
export async function refreshLanguagePolicy(db){
 if(!db)return policy;
 try{const {data,error}=await db.rpc('get_language_access');if(error)throw error;return setLanguagePolicy(data);}
 catch(error){policy={all:false,languages:[]};throw error;}
}
export function matchesLanguageAccess(title,personal=[],rule=policy){
 const wanted=(Array.isArray(personal)?personal:[personal]).map(key).filter(v=>v&&v!=='any language');
 if(rule.all&&!wanted.length)return true;
 return availableAudio(title).some(l=>(rule.all||rule.languages.map(key).includes(l))&&(!wanted.length||wanted.includes(l)));
}
