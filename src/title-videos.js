export const VIDEO_TYPES=['Trailer','Teaser','Interview','Song','Background Score','Jukebox','Clip','Behind the Scenes','Featurette','Other'];
const MUSIC_TYPES=new Set(['Song','Background Score','Jukebox']);
const TRAILER_TYPES=new Set(['Trailer','Teaser']);

export function youtubeId(value){
 try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password)return null;const host=u.hostname.replace(/^www\./,'');let id;if(host==='youtu.be')id=u.pathname.slice(1);else if(['youtube.com','m.youtube.com','youtube-nocookie.com'].includes(host)){id=u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)$/)?.[1];}return /^[A-Za-z0-9_-]{11}$/.test(id||'')?id:null;}catch{return null;}
}

export function normalizeVideo(input){
 const key=youtubeId(input.url||`https://youtu.be/${input.key||''}`);
 if(!key)throw Error('Use a valid HTTPS YouTube video link.');
 const title=String(input.title||'').trim();
 if(!title||title.length>160)throw Error('Give each video a title of up to 160 characters.');
 return {key,title,type:VIDEO_TYPES.includes(input.type)?input.type:'Other',start:0,hidden:input.hidden===true,mode:input.mode==='link'?'link':'embed'};
}

export function titleVideoList(movie){
 const rows=[];
 if(youtubeId(movie.trailer_url))rows.push({title:'Trailer',type:'Trailer',url:movie.trailer_url});
 rows.push(...(Array.isArray(movie.videos)?movie.videos:[]));
 const seen=new Set();
 return rows.flatMap(r=>{try{const v=normalizeVideo(r);if(v.hidden||seen.has(v.key))return [];seen.add(v.key);return [v];}catch{return [];}});
}

function posterThumb(key,title,esc,label='Trailer'){
 return `<button type="button" class="title-video-poster" data-play-youtube="${key}" aria-label="Play ${esc(title)}"><img src="https://i.ytimg.com/vi/${key}/hqdefault.jpg" alt="" loading="lazy"><span class="title-video-badge">${esc(label)}</span><span class="title-video-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28"><path fill="currentColor" d="M8 5.5v13l11-6.5z"/></svg></span></button><div class="title-video-player"></div>`;
}

function cardMarkup(v,esc,{showTitle=true}={}){
 const title=showTitle&&v.title&&v.title!==v.type?`<h4>${esc(v.title)}</h4>`:'';
 const player=v.mode==='embed'?posterThumb(v.key,v.title,esc,TRAILER_TYPES.has(v.type)?'Trailer':v.type):'';
 return `<article class="title-video">${title}${player}<a href="https://www.youtube.com/watch?v=${v.key}" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></article>`;
}

export function videoMarkup(movie,esc,{excludeTrailers=false,excludeMusic=false}={}){
 const rows=titleVideoList(movie).filter(v=>(!excludeTrailers||!TRAILER_TYPES.has(v.type))&&(!excludeMusic||!MUSIC_TYPES.has(v.type)));
 const groups=[['Trailer',rows.filter(v=>TRAILER_TYPES.has(v.type))],['Cast Interviews',rows.filter(v=>v.type==='Interview')],['Clips & extras',rows.filter(v=>!TRAILER_TYPES.has(v.type)&&v.type!=='Interview'&&!MUSIC_TYPES.has(v.type))]].filter(([,list])=>list.length);
 return groups.map(([heading,list])=>`<section class="title-videos"><h3>${heading}</h3><div class="title-video-grid">${list.map(v=>cardMarkup(v,esc,{showTitle:heading!=='Trailer'})).join('')}</div></section>`).join('');
}

export function previewMarkup(movie,esc){
 const clip=titleVideoList(movie).find(v=>v.mode==='embed'&&(v.type==='Clip'||TRAILER_TYPES.has(v.type)));
 if(!clip)return '';
 return `<article class="title-video recommendation-preview">${posterThumb(clip.key,movie.title,esc,'Trailer')}<a href="https://www.youtube.com/watch?v=${clip.key}" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></article>`;
}

export function bindVideoPlayback(){
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-play-youtube]');
  if(!button)return;
  const key=button.dataset.playYoutube;
  if(!/^[A-Za-z0-9_-]{11}$/.test(key))return;
  document.querySelectorAll('.title-video-player iframe').forEach(frame=>{
   const host=frame.closest('.title-video, .recommendation-preview');
   const play=host?.querySelector('[data-play-youtube]');
   if(play)play.hidden=false;
   frame.remove();
  });
  const player=button.nextElementSibling;
  if(!player?.classList.contains('title-video-player'))return;
  const iframe=document.createElement('iframe');
  iframe.src=`https://www.youtube-nocookie.com/embed/${key}?playsinline=1&autoplay=1`;
  iframe.title=button.getAttribute('aria-label')||'Trailer';
  iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  iframe.allowFullscreen=true;
  iframe.referrerPolicy='strict-origin-when-cross-origin';
  player.replaceChildren(iframe);
  button.hidden=true;
 });
}

export function mountVideoEditor(root,initial,esc,trailerUrl=''){
 let rows=(initial||[]).map(r=>({...r}));
 let trailer=trailerUrl||'';
 const music=VIDEO_TYPES.filter(t=>MUSIC_TYPES.has(t));
 const video=VIDEO_TYPES.filter(t=>!MUSIC_TYPES.has(t));
 const read=()=>{
  trailer=root.querySelector('[name=trailer_url]')?.value||'';
  rows=[...root.querySelectorAll('[data-video-row]')].map(row=>Object.fromEntries([...row.querySelectorAll('[data-field]')].map(el=>[el.dataset.field,el.type==='checkbox'?el.checked:el.value])));
 };
 const paint=()=>{
  const group=(label,types)=>`<div class="media-editor-group"><h4>${label}</h4>${types.map(type=>{
   const items=rows.filter(v=>(v.type||'Other')===type);
   return `<div class="media-editor-type"><h5>${type==='Interview'?'Cast interviews':type}</h5>${type==='Trailer'?`<label>Main trailer URL<input name="trailer_url" type="url" value="${esc(trailer)}" placeholder="https://www.youtube.com/watch?v=…"></label>`:''}${items.map((v,i)=>`<fieldset data-video-row><legend>${type} ${i+1}</legend><input type="hidden" data-field="type" value="${type}"><label>Title<input data-field="title" value="${esc(v.title||'')}" maxlength="160" required></label><label>YouTube URL<input data-field="url" type="url" value="${esc(v.url||(v.key?'https://youtu.be/'+v.key:''))}" required></label><label>Playback<select data-field="mode"><option value="embed">Play in Rewatch</option><option value="link" ${v.mode==='link'?'selected':''}>YouTube link only</option></select></label><label class="media-check"><input data-field="hidden" type="checkbox" ${v.hidden?'checked':''}> Hide this item</label><button type="button" data-remove-media>Remove</button></fieldset>`).join('')}<button type="button" data-add-media="${type}">Add ${type==='Interview'?'cast interview':type.toLowerCase()}</button></div>`;
  }).join('')}</div>`;
  root.innerHTML=`<section data-video-editor-panel><h3>Title media</h3><p class="small muted">Add trailers, interviews, songs, and clips. Trailer labels appear once on the poster.</p>${group('Music collection',music)}${group('Video collection',video)}</section>`;
  root.querySelectorAll('[data-add-media]').forEach(b=>b.onclick=()=>{read();rows.push({title:'',url:'',type:b.dataset.addMedia});paint();});
  root.querySelectorAll('[data-remove-media]').forEach(b=>b.onclick=()=>{b.closest('[data-video-row]').remove();read();paint();});
 };
 paint();
 return ()=>{
  read();
  if(rows.length>40)throw Error('Keep up to 40 media links per title.');
  return {trailer_url:trailer.trim(),videos:rows.map(normalizeVideo)};
 };
}
