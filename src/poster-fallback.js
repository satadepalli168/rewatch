// Capture also covers posters inserted later by dialogs, search and pagination.
export function installPosterFallbacks(root=document){
 root.addEventListener('error',event=>{
  const img=event.target;
  if(img.tagName!=='IMG'||img.dataset.posterFallback==='true')return;
  img.dataset.posterFallback='true';
  img.src='/poster-unavailable.svg';
  img.removeAttribute('srcset');
  img.alt=img.alt?`${img.alt} — image unavailable`:'Poster unavailable';
 },true);
}
