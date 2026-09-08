import {ratingSlider,bindRatingSlider} from './rating.js';
import {bindReviewTags} from './review-tags.js';
import {rewatchLevels} from './taste.js';
import {imageUrl} from './catalog.js';

export function storyLink(id,reviewId=null) {
 const url=new URL('https://rewatch-opal.vercel.app/');
 url.searchParams.set('utm_source','instagram');
 url.searchParams.set('utm_medium','story');
 url.searchParams.set('utm_campaign','review_share');
 url.searchParams.set('utm_content',id);
 url.hash=`film/${encodeURIComponent(id)}${reviewId?'?review='+encodeURIComponent(reviewId):''}`;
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
 c.fillStyle=accent;c.font='bold 23px sans-serif';wrapStoryText('Here is my rewatch review of this film',t=>c.measureText(t).width,460,2).lines.forEach((line,i)=>c.fillText(line,478,430+i*30));
 c.fillStyle=ink;c.font='bold 48px sans-serif';wrapStoryText(movie.title,t=>c.measureText(t).width,460,5).lines.forEach((l,i)=>c.fillText(l,478,513+i*59));
 c.fillStyle=muted;c.font='25px sans-serif';wrapStoryText(`${movie.year||''} · ${movie.language||''}${movie.edition_type==='dubbed'?' · Dubbed':''}`,t=>c.measureText(t).width,458,2).lines.forEach((l,i)=>c.fillText(l,478,828+i*34));
 c.fillStyle=accent;c.font='bold 34px sans-serif';c.fillText(entry.rating?`Rating: ${entry.rating}/5 stars`:'Rating: Not rated',112,970);
 c.fillStyle=ink;c.font='40px sans-serif';const review=wrapStoryText(excerpt.trim()||'A story for my next movie night.',t=>c.measureText(t).width,856,11);review.lines.forEach((l,i)=>c.fillText(l,112,1070+i*47));
 c.fillStyle=accent;c.fillRect(112,1624,72,4);c.font='bold 28px sans-serif';c.fillText('My thoughts. My rewatch review.',112,1682);
 c.fillStyle=muted;c.font='24px sans-serif';c.textAlign='center';c.fillText('rewatch-opal.vercel.app',540,1786);c.textAlign='left';
 return {canvas,truncated:review.truncated};
}

export async function openStoryShare({movie,entry,catalog=[],theme='dark',publish,getPublication,unpublish}){
 const dialog=document.createElement('dialog');dialog.className='story-share-dialog';dialog.setAttribute('aria-labelledby','story-share-heading');
 dialog.innerHTML=`<button class="close" aria-label="Close story sharing">×</button><div class="eyebrow">YOUR CINEMA, SHARED</div><h2 id="story-share-heading">Make it a story.</h2><div class="story-share-layout"><div class="story-preview"><img alt="Your Rewatch story image preview" hidden><p role="status">Preparing your poster…</p></div><div class="story-share-options"><fieldset><legend>Story theme</legend><div class="story-theme"><button type="button" data-theme="light">Light</button><button type="button" data-theme="dark">Dark</button></div></fieldset>${entry.status==='watched'?ratingSlider(entry.rating??null):'<p class="muted small">Mark this film watched in your journal to add a rating.</p>'}<fieldset class="share-rewatch"><legend>Your rewatch verdict</legend><div class="share-rewatch-options">${rewatchLevels.map((label,i)=>`<button type="button" data-meter="${i+1}" aria-label="${label}">${i+1}. ${label}</button>`).join('')}</div></fieldset><label for="story-excerpt">Your public rewatch review</label><textarea id="story-excerpt" rows="7" maxlength="5000" placeholder="Your thoughts on this film…"></textarea><p class="small muted">Only this review and verdict will be published when you press Publish. Your journal, memories, and Storyboard notes stay unchanged. The image uses an excerpt if needed.</p><p class="story-export-status small" role="status"></p><button class="primary" data-share disabled>Share image…</button><button data-download disabled>Download story image</button><button data-publish class="primary">Publish review &amp; create link</button><button data-unpublish hidden>Unpublish review</button><label for="story-link">Public title / review link</label><input id="story-link" readonly><button data-copy>Copy story link</button><p class="small muted">Add this image to your Instagram Story, then add a <strong>Link sticker</strong> and paste this link. The logo in the image is not clickable. On phones, Instagram may appear in your share menu; otherwise use the download.</p></div></div>`;
 document.body.append(dialog);dialog.showModal();
 let rating=entry.status==='watched'?(entry.rating??null):null;
 let edited=false,publishedId=null,meter=Number(entry.rewatch_meter)||0;
 let currentTheme=theme==='light'?'light':'dark',version=0,file=null,objectUrl=null,closed=false;
 const preview=dialog.querySelector('.story-preview img'),loading=dialog.querySelector('.story-preview p'),status=dialog.querySelector('.story-export-status'),area=dialog.querySelector('textarea'),share=dialog.querySelector('[data-share]'),download=dialog.querySelector('[data-download]'),link=dialog.querySelector('#story-link');
 area.value=String(entry.review||'').slice(0,5000);link.value=storyLink(movie.id);
 const cleanup=()=>{closed=true;version++;if(objectUrl)URL.revokeObjectURL(objectUrl);dialog.remove();};
 dialog.addEventListener('close',cleanup,{once:true});dialog.querySelector('.close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
 const images=Promise.all([loadImage(imageUrl(movie.poster)),loadImage('/favicon.svg')]);
 const update=async()=>{
  const request=++version;file=null;
  dialog.querySelectorAll('[data-meter]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.meter)===meter)));share.disabled=download.disabled=true;
  dialog.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===currentTheme)));
  try{
   const [poster,logo]=await images;if(closed||request!==version)return;
   const {canvas,truncated}=drawStory({movie,entry:{...entry,rating,rewatch_meter:meter},excerpt:area.value,theme:currentTheme,poster,logo});
   const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Could not create image.')),'image/png'));
   if(closed||request!==version)return;
   file=new File([blob],`rewatch-${String(movie.title).replace(/[^a-z0-9]+/gi,'-').slice(0,70)}-${currentTheme}.png`,{type:'image/png'});
   if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(blob);preview.src=objectUrl;preview.hidden=false;loading.hidden=true;share.disabled=download.disabled=false;
   status.textContent=`1080 × 1920 PNG${!poster?' · Poster unavailable; using a placeholder.':''}${truncated?' · Excerpt shortened to fit.':''}`;
  }catch{status.textContent='Image could not be prepared. Try another poster or reopen sharing.';loading.hidden=true;}
 };
 bindRatingSlider(dialog,value=>{rating=value;edited=true;update();});
 dialog.querySelectorAll('[data-meter]').forEach(b=>b.onclick=()=>{edited=true;meter=Number(b.dataset.meter);update();});
 dialog.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{currentTheme=b.dataset.theme;update();});area.oninput=()=>{edited=true;update();};bindReviewTags(area,{movie,catalog,reviews:[entry.review||'']});
 download.onclick=()=>{if(!file||!objectUrl)return;const a=document.createElement('a');a.href=objectUrl;a.download=file.name;a.click();status.textContent='Image downloaded. Add it to your Instagram Story and use the Link sticker.';};
 share.onclick=async()=>{
  if(!file)return;
  if(!navigator.canShare?.({files:[file]})){status.textContent='Image sharing is unavailable in this browser. Use Download story image, then add it in Instagram.';return;}
  share.disabled=true;try{await navigator.share({files:[file]});status.textContent='Image handed to your share menu. Add the copied link with Instagram’s Link sticker.';}catch(e){if(e.name!=='AbortError')status.textContent='Sharing could not open. Download the image instead.';}finally{if(!closed)share.disabled=false;}
 };
 dialog.querySelector('[data-copy]').onclick=async()=>{try{await navigator.clipboard.writeText(link.value);status.textContent='Link copied. Paste it into Instagram’s Link sticker.';}catch{link.focus();link.select();status.textContent='Select and copy the link above, then paste it into Instagram’s Link sticker.';}};
 const publishButton=dialog.querySelector('[data-publish]'),unpublishButton=dialog.querySelector('[data-unpublish]');
 publishButton.disabled=!publish;
 publishButton.onclick=async()=>{publishButton.disabled=true;unpublishButton.disabled=true;try{const r=await publish({review:area.value,meter,rating});if(closed)return;publishedId=r.id;link.value=storyLink(movie.id,publishedId);unpublishButton.hidden=false;publishButton.textContent='Update published review';status.textContent='Review published. Copy the link for your Instagram Link sticker.';}catch(e){status.textContent=e.message;}finally{publishButton.disabled=false;unpublishButton.disabled=false;}};
 unpublishButton.onclick=async()=>{if(!publishedId||!unpublish)return;unpublishButton.disabled=publishButton.disabled=true;try{await unpublish(publishedId);publishedId=null;link.value=storyLink(movie.id);unpublishButton.hidden=true;publishButton.textContent='Publish review & create link';status.textContent='Review unpublished. Your journal and downloaded images are unchanged.';}catch(e){status.textContent=e.message;}finally{unpublishButton.disabled=publishButton.disabled=false;}};
 if(getPublication)getPublication().then(r=>{if(closed||!r)return;publishedId=r.id;link.value=storyLink(movie.id,r.id);unpublishButton.hidden=false;publishButton.textContent='Update published review';if(!edited){if(!area.value)area.value=r.review||'';if(!meter)meter=Number(r.rewatch_meter)||0;if(entry.status==='watched'&&rating===null&&r.rating!=null){rating=Number(r.rating);const slider=dialog.querySelector('.rating-slider');slider.querySelector('[type=range]').value=rating;slider.querySelector('[name=rating]').value=rating;slider.querySelector('output').textContent=`${rating} / 5`;}update();}}).catch(()=>{if(!closed)status.textContent='Could not check for an existing public review. Reopen sharing to try again.';});
 update();
}
