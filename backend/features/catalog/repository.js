// Fetch bounded pages concurrently; avoid unused video payloads in the main feed.
const columns='id,tmdb_id,visibility,title,release_date,year,kind,language,original_language,edition_type,edition_source,audio_languages,spoken_languages,runtime,genres,moods,director,cast,poster,backdrop,overview,source_url,providers,deleted_at';
export async function loadTitleCatalog(db){
 const page=async offset=>{const result=await db.from('titles').select(columns,offset===0?{count:'exact'}:{}).is('deleted_at',null).eq('visibility','public').order('id').range(offset,offset+999);if(result.error)throw result.error;return result;};
 const first=await page(0),rows=[...first.data];
 if(Number.isInteger(first.count)){
  for(let offset=1000;offset<first.count;offset+=6000){const pages=await Promise.all([offset,offset+1000,offset+2000,offset+3000,offset+4000,offset+5000].filter(n=>n<first.count).map(page));for(const result of pages)rows.push(...result.data);}
 }else if(first.data.length===1000){for(let offset=1000;;offset+=1000){const result=await page(offset);rows.push(...result.data);if(result.data.length<1000)break;}}
 return [...new Map(rows.map(row=>[row.id,row])).values()];
}
