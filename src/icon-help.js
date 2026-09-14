const descriptions={
 'Refresh catalog and journal':'Reload your catalog, journal, and saved preferences.',
 'Switch theme':'Switch between light and dark appearance.',
 'Account':'View your account options.',
 'Write a Rewatch Review':'Write or edit your Rewatch Review in the full-page editor.',
 'Toggle rewatch':'Add or remove this title from your rewatch favorites.',
 'Rate this title':'Choose a rating from 0.25 to 5 and update your watch status.',
 'Save to my journal':'Save this title to your collection and journal.',
 'Close movie actions':'Close this window and return to browsing.',
 'Close details':'Close movie details.',
 'Recommend later':'Set this title aside for seven days.',
};
export function iconHelpText(control){const label=control.getAttribute('aria-label')||control.textContent.trim();return descriptions[label]||label;}
export function installIconHelp(root=document.body){
 const tip=document.createElement('div');tip.className='icon-help-tooltip';tip.id='rewatch-icon-help';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);
 let active=null;
 const hide=()=>{if(active){const ids=(active.getAttribute('aria-describedby')||'').split(' ').filter(id=>id&&id!==tip.id);if(ids.length)active.setAttribute('aria-describedby',ids.join(' '));else active.removeAttribute('aria-describedby');}active=null;tip.hidden=true;};
 const target=event=>{const control=event.target.closest?.('button,a');if(control?.matches('.swipe-film-poster'))return null;if(control?.closest('.sidebar')&&(document.documentElement.dataset.sidebarCollapsed!=='true'||matchMedia('(max-width:640px)').matches))return null;return control&&root.contains(control)&&(control.querySelector('svg')||control.hasAttribute('aria-label'))?control:null;};
 const show=control=>{if(!control){hide();return;}const text=iconHelpText(control);if(!text)return;hide();active=control;const host=control.closest('dialog')||document.body;if(tip.parentElement!==host)host.append(tip);tip.textContent=text;tip.hidden=false;const ids=(control.getAttribute('aria-describedby')||'').split(' ').filter(Boolean);control.setAttribute('aria-describedby',[...new Set([...ids,tip.id])].join(' '));const rect=control.getBoundingClientRect();tip.style.left=`${Math.max(8,Math.min(rect.left+rect.width/2-tip.offsetWidth/2,innerWidth-tip.offsetWidth-8))}px`;tip.style.top=`${rect.bottom+tip.offsetHeight+12<innerHeight?rect.bottom+8:Math.max(8,rect.top-tip.offsetHeight-8)}px`;};
 root.addEventListener('pointerover',event=>{if(event.pointerType==='touch')return;const control=target(event);if(control!==active)show(control);});
 root.addEventListener('pointerout',event=>{if(active&&!active.contains(event.relatedTarget))hide();});
 root.addEventListener('focusin',event=>show(target(event)));
 root.addEventListener('focusout',hide);
 root.addEventListener('click',hide);
 document.addEventListener('keydown',event=>{if(event.key==='Escape')hide();});
 window.addEventListener('scroll',hide,true);window.addEventListener('resize',hide);
}
