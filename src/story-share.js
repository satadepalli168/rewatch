import {bindReviewTags} from './review-tags.js';
import {imageUrl} from './catalog.js';

export function storyLink(id,reviewId=null) {
 const url=new URL('https://rewatch.world/');
 url.searchParams.set('utm_source','instagram');
 url.searchParams.set('utm_medium','story');
 url.searchParams.set('utm_campaign','review_share');
 url.searchParams.set('utm_content',id);
 url.pathname=`/film/${encodeURIComponent(id)}`;
 if(reviewId)url.searchParams.set('review',reviewId);
 return url.href;
}

export function storyCaption(movie,entry,review=entry.review||'') {
 return ['Here is my review of this film',movie.title,entry.rating?`Rating: ${entry.rating}/5`:'Rating: Not rated',String(review).trim(),'Rewatch · https://rewatch.world',storyLink(movie.id)].filter(Boolean).join('\n\n');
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
export function loadImage(src){return new Promise(resolve=>{
 if(!src){resolve(null);return;}
 const img=new Image();img.crossOrigin='anonymous';
 const timer=setTimeout(()=>{img.src='';resolve(null);},15000);
 img.onload=()=>{clearTimeout(timer);resolve(img);};img.onerror=()=>{clearTimeout(timer);resolve(null);};// Use a separate cache entry from ordinary poster <img> requests, which omit CORS headers.
 if(src.startsWith('https://image.tmdb.org/')){const url=new URL(src);url.searchParams.set('rewatch-story','1');src=url.href;}
 img.src=src;
});}
export function paginateStoryText(text,measure,width,linesPerPage=11){
 const lines=wrapStoryText(text,measure,width,Infinity).lines;
 return Array.from({length:Math.max(1,Math.ceil(lines.length/linesPerPage))},(_,i)=>lines.slice(i*linesPerPage,(i+1)*linesPerPage));
}
export function drawStory({movie,entry,excerpt,theme,poster,logo,reviewLines,page=1,total=1,profileUrl}){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
 const c=canvas.getContext('2d'),dark=theme==='dark';
 const bg=dark?'#141519':'#f4efe7',panel=dark?'#202228':'#fffdf9',ink=dark?'#f7f3eb':'#262322',muted=dark?'#b8b5b0':'#69615c',accent=dark?'#ff9868':'#a94724';
 c.fillStyle=bg;c.fillRect(0,0,1080,1920);
 const rounded=(x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
 rounded(64,176,952,1548,44,panel);
 if(logo)c.drawImage(logo,112,232,68,68);
 c.fillStyle=ink;c.font='bold 59px sans-serif';c.fillText('rewatch.',200,286);
 c.font='21px sans-serif';c.fillStyle=muted;c.fillText('PERSONAL CINEMATE',200,324);
 c.fillStyle=accent;c.fillRect(112,369,856,3);
 rounded(112,420,322,483,20,dark?'#30333b':'#e8e0d6');
 if(poster){c.save();c.beginPath();c.roundRect(112,420,322,483,20);c.clip();const scale=Math.max(322/poster.width,483/poster.height),w=poster.width*scale,h=poster.height*scale;c.drawImage(poster,112+(322-w)/2,420+(483-h)/2,w,h);c.restore();}
 else {c.fillStyle=muted;c.font='23px sans-serif';c.fillText('POSTER UNAVAILABLE',134,665);}
 c.fillStyle=accent;c.font='bold 22px sans-serif';wrapStoryText('Here is my review of this film',t=>c.measureText(t).width,460,2).lines.forEach((line,i)=>c.fillText(line,478,430+i*30));
 c.fillStyle=ink;c.font='bold 47px sans-serif';wrapStoryText(movie.title,t=>c.measureText(t).width,460,3).lines.forEach((l,i)=>c.fillText(l,478,513+i*59));
 c.fillStyle=muted;c.font='23px sans-serif';
 const metadata=[
  [movie.language||'Language unavailable',675,1],
  [`Genre: ${(movie.genres||[]).join(' · ')||'Unavailable'}`,716,2],
  [`Cast: ${(movie.cast||[]).map(person=>typeof person==='string'?person:person.name).filter(Boolean).join(', ')||'Unavailable'}`,791,2],
  [`Release: ${movie.release_date||movie.year||'Unavailable'}`,880,1]
 ];
 for(const [text,y,maxLines] of metadata)wrapStoryText(text,t=>c.measureText(t).width,458,maxLines).lines.forEach((line,i)=>c.fillText(line,478,y+i*30));
 c.fillStyle=accent;c.font='bold 33px sans-serif';c.fillText(entry.rating?`Rating: ${entry.rating}/5 stars`:'Rating: Not rated',112,970);
 c.fillStyle=ink;c.font='38px sans-serif';const review=reviewLines?{lines:reviewLines,truncated:false}:wrapStoryText(excerpt.trim()||'A story for my next movie night.',t=>c.measureText(t).width,856,11);review.lines.forEach((l,i)=>c.fillText(l,112,1070+i*47));
 c.fillStyle=accent;c.fillRect(112,1624,72,4);c.font='bold 27px sans-serif';c.fillText(`Part ${page} of ${total}${page>1?" · Continued": ""}${page<total?" · Cont. →":""}`,112,1682);
 c.fillStyle=muted;c.font='bold 31px sans-serif';c.textAlign='center';c.fillText('rewatch.world',540,1786);c.font='23px sans-serif';c.fillText('Read the full Review'+(profileUrl?' on my profile':''),540,1832);c.font='21px sans-serif';c.fillText((profileUrl||storyLink(movie.id)).replace('https://','').split('?')[0],540,1872,952);c.textAlign='left';
 return {canvas,truncated:review.truncated};
}

export async function openStoryShare({movie,entry,catalog=[],theme='dark',profileUrl=null,onShared=()=>{}}){
 const dialog=document.createElement('dialog');dialog.className='story-share-dialog';dialog.setAttribute('aria-labelledby','story-share-heading');
 dialog.innerHTML=`<button class="close" aria-label="Close story sharing">×</button><div class="eyebrow">YOUR CINEMA, SHARED</div><h2 id="story-share-heading">Share your story.</h2><div class="story-share-layout"><div class="story-preview"><img alt="Your Rewatch story image preview" hidden><p role="status">Preparing your poster…</p></div><div class="story-share-options"><fieldset><legend>Story theme</legend><div class="story-theme"><button type="button" data-theme="light">Light</button><button type="button" data-theme="dark">Dark</button></div></fieldset><p class="small muted">Sharing your saved Review. To change it, close this window and edit Your Take.</p><p class="story-export-status small" role="status"></p><button class="primary" data-native-share disabled>Share story</button><button data-download disabled>Download image</button><button data-download-all disabled>Download all parts</button><p class="small muted">Share one part at a time. After sharing, return here and select its Part button to share the next part.</p><p><a href="https://rewatch.world" target="_blank" rel="noopener noreferrer">rewatch.world</a></p><button type="button" data-copy-story>Copy Review &amp; link</button><button type="button" data-copy-link>Copy story link</button><p class="small muted">Add the copied link as a link sticker in your story. Links inside a downloaded image are not clickable.</p></div></div>`;
 document.body.append(dialog);dialog.showModal();
 const readUrl=profileUrl||storyLink(movie.id);
 let currentTheme=theme==='light'?'light':'dark',version=0,files=[],objectUrls=[],pageIndex=0,closed=false;
 const preview=dialog.querySelector('.story-preview img'),loading=dialog.querySelector('.story-preview p'),status=dialog.querySelector('.story-export-status'),download=dialog.querySelector('[data-download]'),share=dialog.querySelector('[data-native-share]');
 const savedReview=String(entry.review||'');
 dialog.addEventListener('close',()=>{closed=true;version++;objectUrls.forEach(url=>URL.revokeObjectURL(url));dialog.remove();},{once:true});dialog.querySelector('.close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
 const images=Promise.all([loadImage(imageUrl(movie.poster)),loadImage('/favicon.svg')]);
 const partPanel=document.createElement('section');partPanel.className='story-part-panel';preview.parentElement.before(partPanel);partPanel.append(preview.parentElement);
 const pager=document.createElement('div');pager.className='story-page-controls';pager.setAttribute('aria-label','Review parts');partPanel.prepend(pager);
 const actions=document.createElement('div');actions.className='story-part-actions';partPanel.append(actions);actions.append(share,download);
 const allDownload=dialog.querySelector('[data-download-all]');dialog.append(allDownload);
 function showPage(){preview.src=objectUrls[pageIndex];preview.alt=`Review image · Part ${pageIndex+1} of ${files.length}`;pager.innerHTML=files.map((_,i)=>`<button type="button" data-part="${i}" aria-pressed="${i===pageIndex}">Part ${i+1}</button>`).join('');pager.querySelectorAll('[data-part]').forEach(button=>button.onclick=()=>{pageIndex=Number(button.dataset.part);showPage();});download.textContent=`Download part ${pageIndex+1}`;share.textContent=`Share part ${pageIndex+1}`;}
 async function update(){const request=++version;files=[];download.disabled=true;share.disabled=true;dialog.querySelector('[data-download-all]').disabled=true;pager.innerHTML='';dialog.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===currentTheme)));
 try{const [poster,logo]=await images;if(closed||request!==version)return;
 const measure=document.createElement('canvas').getContext('2d');measure.font='38px sans-serif';const pages=paginateStoryText(savedReview.trim()||'A story for my next movie night.',t=>measure.measureText(t).width,856);const generated=[];
 for(let i=0;i<pages.length;i++){
 const {canvas}=drawStory({movie,entry,excerpt:savedReview,theme:currentTheme,poster,logo,reviewLines:pages[i],page:i+1,total:pages.length,profileUrl});
 const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Image failed')),'image/png'));if(closed||request!==version)return;
 generated.push(new File([blob],`rewatch-${String(movie.title).replace(/[^a-z0-9]+/gi,'-').slice(0,70)}-${i+1}-of-${pages.length}.png`,{type:'image/png'}));}
 objectUrls.forEach(url=>URL.revokeObjectURL(url));files=generated;objectUrls=files.map(file=>URL.createObjectURL(file));pageIndex=0;showPage();preview.hidden=false;loading.hidden=true;download.disabled=false;share.disabled=false;dialog.querySelector('[data-download-all]').disabled=false;status.textContent=`${files.length} image${files.length===1?'':'s'} · Complete Review · 1080 × 1920 PNG`;
 }catch{status.textContent='Images could not be prepared. Please reopen sharing to retry.';loading.hidden=true;}}
 dialog.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{currentTheme=b.dataset.theme;update();});
 share.onclick=async()=>{
  if(!files.length)return;
  const caption=storyCaption(movie,entry,savedReview),url=readUrl;
  try{
   if(!navigator.share){status.textContent='Sharing is not supported in this browser. Download the image and copy the review & link, then open your preferred app.';return;}
   const payload={title:`${movie.title} · Rewatch`,text:caption,url};
   if(navigator.canShare?.({files:[files[pageIndex]]}))payload.files=[files[pageIndex]];
   await navigator.share(payload);
   onShared('native');
   status.textContent=payload.files?`Part ${pageIndex+1} shared. ${pageIndex+1<files.length?"Return here, select the next Part button, and share it.":"You’ve reached the final part."}`:'Review and link shared. Download the image separately to add it to a story.';
  }catch(error){if(error.name!=='AbortError')status.textContent='Sharing could not open. Download the image and copy the review & link instead.';}
 };
 dialog.querySelector('[data-download-all]').onclick=()=>{objectUrls.forEach((url,i)=>{const a=document.createElement('a');a.href=url;a.download=files[i].name;document.body.append(a);a.click();a.remove();});onShared('download');status.textContent='Downloading all parts. If your browser blocks multiple downloads, use Download part for each image.';};
 const copy=async text=>{try{await navigator.clipboard.writeText(text);status.textContent='Copied. Ready to paste into your story.';}catch{status.textContent='Could not copy automatically. Open rewatch.world using the link above.';}};
 dialog.querySelector('[data-copy-story]').onclick=()=>copy(storyCaption(movie,entry,savedReview)+'\n\nRead the full Review: '+readUrl);
 dialog.querySelector('[data-copy-link]').onclick=()=>copy(readUrl);
 download.onclick=()=>{if(!files.length)return;const a=document.createElement('a');a.href=objectUrls[pageIndex];a.download=files[pageIndex].name;document.body.append(a);a.click();a.remove();onShared('download');status.textContent='Download started. Your image is ready to add to a story.';};update();
}

export function promptStoryShare({onShare}){
 const dialog=document.createElement('dialog');dialog.className='review-saved-dialog';
 dialog.setAttribute('aria-labelledby','review-saved-heading');
 dialog.innerHTML='<button type="button" class="close" aria-label="Close sharing prompt">×</button><div class="eyebrow">REVIEW SAVED</div><h2 id="review-saved-heading">Make it a story?</h2><p class="muted">Your Review is saved. Share it with your friends.</p><div class="dialog-secondary-actions"><button type="button" class="primary" data-share-saved>Share story</button><button type="button" data-later>Not now</button></div>';
 document.body.append(dialog);dialog.showModal();
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.querySelector('[data-later]').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
 dialog.querySelector('[data-share-saved]').onclick=()=>{dialog.close();onShare();};
}
