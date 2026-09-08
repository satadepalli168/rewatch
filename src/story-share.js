import {imageUrl} from './catalog.js';

export function storyLink(id) {
 const url=new URL('https://rewatch-opal.vercel.app/');
 url.searchParams.set('utm_source','instagram');
 url.searchParams.set('utm_medium','story');
 url.searchParams.set('utm_campaign','review_share');
 url.searchParams.set('utm_content',id);
 url.hash='home';
 return url.href;
}

// Preserve paragraphs, including unbroken text, and visibly mark overflow.
export function wrapStoryText(text,measure,width,maxLines) {
 const lines=[];
 for(const paragraph of String(text).split('\n')){
  let line='';
  for(const char of Array.from(paragraph)){
   if(line&&measure(line+char)>width){const split=line.lastIndexOf(' ');if(split>0){lines.push(line.slice(0,split).trimEnd());line=line.slice(split+1)+char;}else{lines.push(line.trimEnd());line=char.trimStart();}}
   else line+=char;
  }
  lines.push(line.trimEnd());
 }
 const truncated=lines.length>maxLines;
 const visible=lines.slice(0,maxLines);
 if(truncated){let last=visible.at(-1)||'';while(last&&measure(last+'…')>width)last=Array.from(last).slice(0,-1).join('');visible[visible.length-1]=last+'…';}
 return {lines:visible,truncated};
}
function loadImage(src){return new Promise(resolve=>{
 if(!src){resolve(null);return;}
 const img=new Image();img.crossOrigin='anonymous';
 const timer=setTimeout(()=>{img.src='';resolve(null);},15000);
 img.onload=()=>{clearTimeout(timer);resolve(img);};img.onerror=()=>{clearTimeout(timer);resolve(null);};// Use a separate cache entry from ordinary poster <img> requests, which omit CORS headers.
 if(src.startsWith('https://image.tmdb.org/')){const url=new URL(src);url.searchParams.set('rewatch-story','1');src=url.href;}
 img.src=src;
});}
export function drawStory({movie,entry,excerpt,theme,poster,logo}){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
 const c=canvas.getContext('2d'),dark=theme==='dark';
 const bg=dark?'#141519':'#f4efe7',panel=dark?'#202228':'#fffdf9',ink=dark?'#f7f3eb':'#262322',muted=dark?'#b8b5b0':'#69615c',accent=dark?'#ff9868':'#a94724';
 c.fillStyle=bg;c.fillRect(0,0,1080,1920);
 const rounded=(x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
 rounded(64,176,952,1548,44,panel);
 if(logo)c.drawImage(logo,112,232,68,68);
 c.fillStyle=ink;c.font='bold 60px sans-serif';c.fillText('rewatch.',200,286);
 c.font='22px sans-serif';c.fillStyle=muted;c.fillText('PERSONAL CINEMATE',200,324);
 c.fillStyle=accent;c.fillRect(112,369,856,3);
 rounded(112,420,322,483,20,dark?'#30333b':'#e8e0d6');
 if(poster){c.save();c.beginPath();c.roundRect(112,420,322,483,20);c.clip();const scale=Math.max(322/poster.width,483/poster.height),w=poster.width*scale,h=poster.height*scale;c.drawImage(poster,112+(322-w)/2,420+(483-h)/2,w,h);c.restore();}
 else {c.fillStyle=muted;c.font='24px sans-serif';c.fillText('POSTER UNAVAILABLE',134,665);}
 c.fillStyle=accent;c.font='bold 23px sans-serif';c.fillText('FROM MY WATCH JOURNAL',478,445);
 c.fillStyle=ink;c.font='bold 48px sans-serif';wrapStoryText(movie.title,t=>c.measureText(t).width,460,5).lines.forEach((l,i)=>c.fillText(l,478,513+i*59));
 c.fillStyle=muted;c.font='25px sans-serif';wrapStoryText(`${movie.year||''} · ${movie.language||''}${movie.edition_type==='dubbed'?' · Dubbed':''}`,t=>c.measureText(t).width,458,2).lines.forEach((l,i)=>c.fillText(l,478,828+i*34));
 c.fillStyle=accent;c.font='42px sans-serif';const rating=Math.max(0,Math.min(5,Number(entry.rating)||0));c.fillText(rating?'★'.repeat(rating)+'☆'.repeat(5-rating):'Not rated yet',112,978);
 c.font='25px sans-serif';c.fillStyle=muted;c.fillText({watched:'Watched',watching:'Watching',watchlist:'Want to watch'}[entry.status]||'In my journal',650,974);
 c.fillStyle=ink;c.font='40px sans-serif';const review=wrapStoryText(excerpt.trim()||'A story for my next movie night.',t=>c.measureText(t).width,856,11);review.lines.forEach((l,i)=>c.fillText(l,112,1070+i*47));
 c.fillStyle=accent;c.fillRect(112,1624,72,4);c.font='bold 28px sans-serif';c.fillText('Find your next favorite on Rewatch',112,1682);
 c.fillStyle=muted;c.font='24px sans-serif';c.textAlign='center';c.fillText('rewatch-opal.vercel.app',540,1786);c.textAlign='left';
 return {canvas,truncated:review.truncated};
}

export async function openStoryShare({movie,entry,theme='dark'}){
 const dialog=document.createElement('dialog');dialog.className='story-share-dialog';dialog.setAttribute('aria-labelledby','story-share-heading');
 dialog.innerHTML=`<button class="close" aria-label="Close story sharing">×</button><div class="eyebrow">YOUR CINEMA, SHARED</div><h2 id="story-share-heading">Make it a story.</h2><div class="story-share-layout"><div class="story-preview"><img alt="Your Rewatch story image preview" hidden><p role="status">Preparing your poster…</p></div><div class="story-share-options"><fieldset><legend>Story theme</legend><div class="story-theme"><button type="button" data-theme="light">Light</button><button type="button" data-theme="dark">Dark</button></div></fieldset><label for="story-excerpt">Review excerpt</label><textarea id="story-excerpt" rows="7" maxlength="600" placeholder="Your thoughts on this film…"></textarea><p class="small muted">Edit what appears on this image. Your journal review stays unchanged. Long reviews use an excerpt.</p><p class="story-export-status small" role="status"></p><button class="primary" data-share disabled>Share image…</button><button data-download disabled>Download story image</button><label for="story-link">Link back to Rewatch</label><input id="story-link" readonly><button data-copy>Copy story link</button><p class="small muted">Add this image to your Instagram Story, then add a <strong>Link sticker</strong> and paste this link. The logo in the image is not clickable. On phones, Instagram may appear in your share menu; otherwise use the download.</p></div></div>`;
 document.body.append(dialog);dialog.showModal();
 let currentTheme=theme==='light'?'light':'dark',version=0,file=null,objectUrl=null,closed=false;
 const preview=dialog.querySelector('.story-preview img'),loading=dialog.querySelector('.story-preview p'),status=dialog.querySelector('.story-export-status'),area=dialog.querySelector('textarea'),share=dialog.querySelector('[data-share]'),download=dialog.querySelector('[data-download]'),link=dialog.querySelector('#story-link');
 area.value=String(entry.review||'').slice(0,600);link.value=storyLink(movie.id);
 const cleanup=()=>{closed=true;version++;if(objectUrl)URL.revokeObjectURL(objectUrl);dialog.remove();};
 dialog.addEventListener('close',cleanup,{once:true});dialog.querySelector('.close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
 const images=Promise.all([loadImage(imageUrl(movie.poster)),loadImage('/favicon.svg')]);
 const update=async()=>{
  const request=++version;file=null;share.disabled=download.disabled=true;
  dialog.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===currentTheme)));
  try{
   const [poster,logo]=await images;if(closed||request!==version)return;
   const {canvas,truncated}=drawStory({movie,entry,excerpt:area.value,theme:currentTheme,poster,logo});
   const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Could not create image.')),'image/png'));
   if(closed||request!==version)return;
   file=new File([blob],`rewatch-${String(movie.title).replace(/[^a-z0-9]+/gi,'-').slice(0,70)}-${currentTheme}.png`,{type:'image/png'});
   if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(blob);preview.src=objectUrl;preview.hidden=false;loading.hidden=true;share.disabled=download.disabled=false;
   status.textContent=`1080 × 1920 PNG${!poster?' · Poster unavailable; using a placeholder.':''}${truncated?' · Excerpt shortened to fit.':''}`;
  }catch{status.textContent='Image could not be prepared. Try another poster or reopen sharing.';loading.hidden=true;}
 };
 dialog.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{currentTheme=b.dataset.theme;update();});area.oninput=update;
 download.onclick=()=>{if(!file||!objectUrl)return;const a=document.createElement('a');a.href=objectUrl;a.download=file.name;a.click();status.textContent='Image downloaded. Add it to your Instagram Story and use the Link sticker.';};
 share.onclick=async()=>{
  if(!file)return;
  if(!navigator.canShare?.({files:[file]})){status.textContent='Image sharing is unavailable in this browser. Use Download story image, then add it in Instagram.';return;}
  share.disabled=true;try{await navigator.share({files:[file]});status.textContent='Image handed to your share menu. Add the copied link with Instagram’s Link sticker.';}catch(e){if(e.name!=='AbortError')status.textContent='Sharing could not open. Download the image instead.';}finally{if(!closed)share.disabled=false;}
 };
 dialog.querySelector('[data-copy]').onclick=async()=>{try{await navigator.clipboard.writeText(link.value);status.textContent='Link copied. Paste it into Instagram’s Link sticker.';}catch{link.focus();link.select();status.textContent='Select and copy the link above, then paste it into Instagram’s Link sticker.';}};
 update();
}
