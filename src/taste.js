import {validRating} from './rating.js';
export const rewatchLevels = [
 'Will never rewatch',
 'Probably not again',
 'Maybe one more time',
 'Yes, I’d watch again',
 'Save in my gallery',
];
export const momentTypes = ['Song', 'Album', 'Scene', 'Dialogue', 'Other moment'];
export function safeMomentUrl(value) {
 const input=String(value||'').trim();
 if(!input)return '';
 let url;try{url=new URL(input);}catch{throw new Error('Enter a complete https:// link.');}
 if(url.protocol!=='https:'||url.username||url.password)throw new Error('Use an https:// link without embedded credentials.');
 if(input.length>2000)throw new Error('That link is too long.');
 return url.href;
}
export function normalizeMoment(input,id) {
 const title=String(input.title||'').trim();
 if(!title||title.length>160)throw new Error('Give this moment a name (up to 160 characters).');
 if(!momentTypes.includes(input.type))throw new Error('Choose a moment type.');
 const creator=String(input.creator||'').trim(),note=String(input.note||'').trim();
 if(creator.length>160||note.length>2000)throw new Error('Keep the artist under 160 characters and notes under 2,000.');
 const tags=[...new Set(String(input.tags||'').split(',').map(t=>t.trim().toLowerCase()).filter(Boolean))];
 if(tags.length>8||tags.some(t=>t.length>40))throw new Error('Use up to 8 short tags.');
 return {id,...(input.master_music_id?{master_music_id:String(input.master_music_id)}:{}),type:input.type,title,creator,note,tags,url:safeMomentUrl(input.url),starred:input.starred===true};
}
export function applyTastePatch(previous,patch) {
 if(Object.hasOwn(patch,'rating')&&!validRating(patch.rating))throw new Error('Choose a rating from 0.25 to 5 in quarter-point steps.');
 const result={...previous,...patch};
 if(Object.hasOwn(patch,'rewatch_meter')){
  const meter=patch.rewatch_meter;
  if(meter!==null&&(!Number.isInteger(meter)||meter<1||meter>5))throw new Error('Choose a rewatch level from 1 to 5.');
  if(meter!==null&&result.status!=='watched')throw new Error('Mark the film watched before setting its rewatch meter.');
  if(meter!==null)result.rewatch=meter>=4;
 }
 if(patch.status&&patch.status!=='watched')result.rewatch_meter=null;
 if(Object.hasOwn(patch,'director_cuts')&&(!Array.isArray(patch.director_cuts)||patch.director_cuts.length>100))throw new Error('You can save up to 100 moments per film.');
 return result;
}
