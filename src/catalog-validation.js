export function normalizeTitle(input,id){
 const text=(key,max=500)=>{const v=String(input[key]||'').trim();if(v.length>max)throw new Error(`${key} is too long.`);return v;};
 const number=(key,min,max)=>{const v=text(key);if(!v)return null;const n=Number(v);if(!Number.isInteger(n)||n<min||n>max)throw new Error(`Invalid ${key}.`);return n;};
 const url=(v)=>{if(!v)return null;let u;try{u=new URL(v);}catch{throw new Error('Enter a valid HTTPS source or image URL.');}if(u.protocol!=='https:'||u.username||u.password)throw new Error('Use HTTPS URLs without embedded credentials.');return u.href;};
 const image=k=>{const v=text(k,2000);return !v?null:/^\/?[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(v)?v.replace(/^\//,''):url(v);};
 const list=k=>[...new Set(text(k,3000).split(',').map(s=>s.trim()).filter(Boolean))].slice(0,50);
 const title=text('title',300),language=text('language',100);if(!title||!language)throw new Error('Title and language are required.');if(!['movie','tv'].includes(input.kind))throw new Error('Choose Movie or Show.');
 const source_url=url(text('source_url',2000));if(!source_url)throw new Error('A source URL is required.');
 const edition_type=input.edition_type||'original';if(!['original','dubbed'].includes(edition_type))throw new Error('Choose an original or dubbed edition.');const original_language=text('original_language',100)||language,edition_source=url(text('edition_source',2000));if(edition_type==='dubbed'&&(!edition_source||original_language===language))throw new Error('Dubbed editions need a different original language and a verification source URL.');
 const release_date=text('release_date')||null;if(release_date&&(!/^\d{4}-\d{2}-\d{2}$/.test(release_date)||Number.isNaN(Date.parse(release_date))||new Date(release_date).toISOString().slice(0,10)!==release_date))throw new Error('Enter a valid release date.');
 if(input.visibility&&!['public','private'].includes(input.visibility))throw new Error('Choose Public or Private.');
 return {visibility:input.visibility||'public',release_date,original_language,edition_type,edition_source,audio_languages:[language],id:id||`manual-${crypto.randomUUID()}`,title,kind:input.kind,year:number('year',1888,2200),language,runtime:number('runtime',1,10000),tmdb_id:number('tmdb_id',1,2147483647),director:text('director'),genres:list('genres'),moods:list('moods'),cast:list('cast'),source_url,poster:image('poster'),backdrop:image('backdrop'),overview:text('overview',10000)};
}
