export function parseMusicQuery(url){
 const params=new URL(url,'http://localhost').searchParams;
 const term=(params.get('q')||'').trim(),type=params.get('type');
 if(term.length<2||term.length>160||!['songs','albums'].includes(type))throw new Error('Enter an artist or title (2–160 characters).');
 return {term,type};
}
export async function discoverMusic({term,type},fetcher=fetch){
 const url=new URL('https://itunes.apple.com/search');
 url.search=new URLSearchParams({term,media:'music',entity:type==='songs'?'song':'album',country:'IN',limit:'24',explicit:'No'});
 const response=await fetcher(url,{signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw new Error('Provider unavailable');
 const data=await response.json();
 return (data.results||[]).map(r=>({id:String(type==='songs'?r.trackId:r.collectionId),title:type==='songs'?r.trackName:r.collectionName,creator:r.artistName,url:r.trackViewUrl||r.collectionViewUrl,genre:r.primaryGenreName})).filter(m=>m.title&&m.url?.startsWith('https://'));
}
