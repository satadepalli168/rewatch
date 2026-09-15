const kernels=Array.from({length:12},(_,i)=>`<span class="popcorn-kernel" style="--i:${i}"></span>`).join('');

export function takeSavingMarkup(){
 return `<div class="popcorn-stage" aria-hidden="true"><div class="popcorn-bowl">${kernels}</div></div><h1>Saving your take…</h1><p>Popcorn’s popping while we keep your rating and review together.</p>`;
}

function paint(){
 return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
}

/** Opens the full-viewport popcorn overlay and waits a frame so it paints before save work continues. */
export async function showTakeSaving({minMs=720}={}){
 const started=Date.now();
 const overlay=document.createElement('dialog');
 overlay.className='take-saving';
 overlay.setAttribute('role','status');
 overlay.setAttribute('aria-live','polite');
 overlay.setAttribute('aria-label','Saving your take');
 overlay.innerHTML=takeSavingMarkup();
 const blockClose=e=>e.preventDefault();
 overlay.addEventListener('cancel',blockClose);
 document.body.append(overlay);
 overlay.showModal();
 await paint();
 return async()=>{
  const wait=minMs-(Date.now()-started);
  if(wait>0)await new Promise(resolve=>setTimeout(resolve,wait));
  overlay.removeEventListener('cancel',blockClose);
  if(overlay.open)overlay.close();
  overlay.remove();
 };
}
