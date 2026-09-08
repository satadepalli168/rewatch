export default async function handler(req,res){
 if(req.method!=='GET')return res.status(405).json({error:'Use GET.'});
 const q=new URL(req.url,'http://localhost').searchParams;
 const term=(q.get('q')||'').trim(),type=q.get('type');
 if(term.length<2||term.length>160||!['songs','albums'].includes(type))return res.status(400).json({error:'Enter an artist or title (2–160 characters).'});
 try{
  const url=new URL('https://itunes.apple.com/search');
  url.search=new URLSearchParams({term,media:'music',entity:type==='songs'?'song':'album',country:'IN',limit:'24',explicit:'No'});
  const response=await fetch(url,{signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw new Error('Provider unavailable');
  const data=await response.json();
  const items=(data.results||[]).map(r=>({id:String(type==='songs'?r.trackId:r.collectionId),title:type==='songs'?r.trackName:r.collectionName,creator:r.artistName,url:r.trackViewUrl||r.collectionViewUrl,genre:r.primaryGenreName})).filter(m=>m.title&&m.url?.startsWith('https://'));
  res.setHeader('Cache-Control','public, s-maxage=300');return res.status(200).json({items});
 }catch{return res.status(502).json({error:'Music discovery is temporarily unavailable. Try again shortly.'});}
}
