import {readDeviceCache,writeDeviceCache} from '../../../src/device-cache.js';
export let musicCatalog=[];
export async function refreshMusicCatalog(db,{userId,useCache=false}={}){
 if(useCache&&userId){const cached=await readDeviceCache(userId,'music',300000);if(Array.isArray(cached)){musicCatalog=cached;return cached;}}
 const rows=[];for(let offset=0;;offset+=1000){const {data,error}=await db.from('music_catalog').select('*').is('deleted_at',null).order('id').range(offset,offset+999);if(error)throw error;rows.push(...data);if(data.length<1000)break;}
 musicCatalog=rows;if(userId)void writeDeviceCache(userId,'music',rows);return rows;
}
export function hydrateMusicMoment(moment){
 if(!moment.master_music_id)return moment;
 const record=musicCatalog.find(m=>m.id===moment.master_music_id);
 return record?{...moment,title:record.title,creator:record.creator,url:record.youtube_url||record.url,language:record.language,poster:record.poster,album_id:record.album_id,catalog_unavailable:false}:{...moment,title:'Unavailable music',creator:'',url:'',catalog_unavailable:true};
}
export async function persistMusicMoments(db,moments,language='Unknown'){
 const result=[];
 for(const moment of moments){
  if(!['Song','Album'].includes(moment.type)){result.push(moment);continue;}
  let id=moment.master_music_id;
  if(!id){const {data,error}=await db.rpc('register_music',{payload:{kind:moment.type==='Song'?'song':'album',title:moment.title,creator:moment.creator||'',language:moment.language||language,url:moment.url||''}});if(error)throw error;id=data.id;if(!musicCatalog.some(m=>m.id===id))musicCatalog.push(data);}
  const {title,creator,url,language:ignoredLanguage,poster,album_id,catalog_unavailable,...personal}=moment;
  result.push({...personal,master_music_id:id});
 }
 return result;
}
