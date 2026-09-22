import {refreshLanguagePolicy,matchesLanguageAccess} from '../../../src/language-access.js';
// Keyset pagination avoids expensive exact counts and growing OFFSET scans.
const columns='mood_work_key,audio_language_source,music_directors,producers,studios,editors,show_discovery_links,id,tmdb_id,imdb_id,imdb_rating,imdb_votes,videos,trailer_url,push_to_announcement,weekly_featured,weekly_featured_until,review_enabled,premiere_date,visibility,title,release_date,year,kind,language,original_language,edition_type,edition_source,audio_languages,spoken_languages,runtime,genres,moods,director,cast,poster,backdrop,overview,source_url,providers,deleted_at';
export async function loadTitleCatalog(db,{firstPageOnly=false}={}){
 await refreshLanguagePolicy(db);
 const rows=[];let cursor=null;
 for(;;){
  let query=db.from('titles').select(columns).is('deleted_at',null).eq('visibility','public').order('id').limit(1000);
  if(cursor!==null)query=query.gt('id',cursor);
  const {data,error}=await query;
  if(error)throw error;
  rows.push(...data);
  if(firstPageOnly||data.length<1000)break;
  const next=data.at(-1).id;
  if(next===cursor)throw new Error('Catalog pagination did not advance. Please retry.');
  cursor=next;
 }
 return [...new Map(rows.map(row=>[row.id,row])).values()].filter(m=>matchesLanguageAccess(m));
}

export async function loadSavedTitles(db,ids){
 await refreshLanguagePolicy(db);
 const rows=[];for(let offset=0;offset<ids.length;offset+=100){const {data,error}=await db.from('titles').select(columns).in('id',ids.slice(offset,offset+100)).is('deleted_at',null).eq('visibility','public');if(error)throw error;rows.push(...data);}return rows.filter(m=>matchesLanguageAccess(m));
}
export async function loadTitleById(db,id){await refreshLanguagePolicy(db);const {data,error}=await db.from('titles').select(columns).eq('id',id).is('deleted_at',null).eq('visibility','public').maybeSingle();if(error)throw error;return data&&matchesLanguageAccess(data)?data:null;}

export async function loadCandidateBatch(db,filters,cursor=''){
 const {data,error}=await db.rpc('discovery_candidates',{selection:filters,after_id:cursor});if(error)throw error;
 return {rows:(data||[]).filter(m=>matchesLanguageAccess(m)),cursor:data?.at(-1)?.id||cursor,done:(data?.length||0)<400};
}

export async function searchCatalogPage(db,term,page=0){
 const text=String(term).trim().slice(0,100).replace(/[\\%_]/g,'\\$&');
 const {data,error}=await db.from('titles').select(columns).is('deleted_at',null).eq('visibility','public').ilike('title',`%${text}%`).order('title').order('id').range(page*200,page*200+199);if(error)throw error;return (data||[]).filter(m=>matchesLanguageAccess(m));
}

export async function loadReleaseTitles(db,start,end){
 const queries=[db.from('titles').select(columns).is('deleted_at',null).eq('visibility','public').gte('release_date',start).lte('release_date',end).order('release_date').limit(300),db.from('titles').select(columns).is('deleted_at',null).eq('visibility','public').eq('weekly_featured',true).gt('weekly_featured_until',new Date().toISOString()).limit(40)];
 const results=await Promise.all(queries);for(const r of results)if(r.error)throw r.error;
 // Undated and far-future admin announcements are not in the date window.
 const announcements=[];let cursor=null;
 for(;;){
  let query=db.from('titles').select(columns).is('deleted_at',null).eq('visibility','public').eq('push_to_announcement',true).order('id').limit(1000);
  if(cursor!==null)query=query.gt('id',cursor);
  const {data,error}=await query;if(error)throw error;
  announcements.push(...data);if(data.length<1000)break;cursor=data.at(-1).id;
 }
 results.push({data:announcements});
 return [...new Map(results.flatMap(r=>r.data||[]).map(m=>[m.id,m])).values()].filter(m=>matchesLanguageAccess(m));
}
