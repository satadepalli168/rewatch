import {escapeHtml as esc} from './profile-components.js';
import {profilePath,validUsername,normalizeUsername} from './profile-route.js';
import {imageUrl} from './catalog.js';

export function creatorPath(username,creator){
 const base=username?`${profilePath(username)}/creators`:'/insights';
 return creator?`${base}?creator=${encodeURIComponent(creator)}`:base;
}
export function parseCreatorRoute(path,search=''){
 const match=/^\/profile\/([^/]+)\/creators\/?$/.exec(path);
 if(!match&&path!=='/insights')return null;
 let username=null;
 try{if(match)username=normalizeUsername(decodeURIComponent(match[1]));}catch{return {invalid:true};}
 const params=new URLSearchParams(search),creator=params.get('creator'),page=Number(params.get('page')||0);
 if((match&&!validUsername(username))||(creator!==null&&(!creator.trim()||creator.trim().length>160))||!Number.isInteger(page)||page<0||page>10000)return {invalid:true};
 return {username,creator:creator===null?null:creator.trim(),page};
}
const countLine=c=>`${c.works} ${c.works===1?'work':'works'} · ${c.rated} rated · ${c.rewatch} rewatch favorites`;
export function creatorCards(creators,username){return `<div class="creator-grid">${creators.map(c=>`<a class="creator-card" href="${esc(creatorPath(username,c.name))}"><span class="creator-avatar" aria-hidden="true">${esc(c.name.split(' ').map(v=>v[0]).slice(0,2).join(''))}</span><h2>${esc(c.name)}</h2><p>${esc(countLine(c))}</p><span>Explore activity →</span></a>`).join('')}</div>`;}
export function creatorWork(work,{own=false}={}){
 return `<article class="creator-work"><a class="creator-work-poster" href="/film/${encodeURIComponent(work.id)}"><img src="${esc(imageUrl(work.poster)||'/poster-unavailable.svg')}" alt="${esc(work.title)} poster" width="150" height="225" loading="lazy"></a><div><h2><a href="/film/${encodeURIComponent(work.id)}">${esc(work.title)}</a></h2><p class="muted">${esc(work.year||'')}${work.rewatch?' · Rewatch favorite':''}${work.in_collection?' · In collection':''}</p>${work.editions.map(e=>`<section class="creator-edition" aria-label="${esc(e.language||'Title')} activity">${work.editions.length>1?`<a class="muted" href="/film/${encodeURIComponent(e.id)}">${esc(e.language||'Title')} edition</a>`:''}<div class="creator-labels">${e.rating>0?`<span>Rated ${Number(e.rating)} / 5</span>`:''}${e.status?`<span>${esc({watched:'Watched',watchlist:'Watchlist',watching:'Watching',never:'Not interested'}[e.status]||e.status)}</span>`:''}${e.interested?'<span>Interested</span>':''}${e.rewatch?'<span>Rewatch favorite</span>':''}</div>${e.review?`<h3>${own?'Your Rewatch Review':'Shared Rewatch Review'}</h3><p class="creator-review">${esc(e.review)}</p>`:''}${own&&e.music?.length?`<h3>Your favorite songs &amp; albums</h3><p class="small muted">Only visible to you</p><ul>${e.music.map(m=>`<li>${esc(m.type)} · ${esc(m.title)}${m.creator?' · '+esc(m.creator):''}</li>`).join('')}</ul>`:''}</section>`).join('')}</div></article>`;
}
export function mountCreatorPage(root,{db,user,route=parseCreatorRoute(location.pathname,location.search)}){
 let version=0,pending=false,timer,search='',searchVersion=0,allCreators=null;
 const alive=n=>root.isConnected&&n===version;
 function meta(data){
  const title=data?`${data.creator||'My Taste'} · ${data.profile.display_name} | Rewatch`:'Creator page unavailable | Rewatch';document.title=title;
  let robots=document.querySelector('meta[name=robots]');if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.append(robots);}robots.content=data?.public_profile?'index,follow':'noindex,follow';
  const description=document.querySelector('meta[name=description]');if(description)description.content=data?.public_profile?'Shared creator ratings, rewatch favorites and Rewatch Reviews on Rewatch.':'Rewatch · Personal Cinemate';
  const canonical=document.querySelector('link[rel=canonical]');if(canonical)canonical.href=location.origin+location.pathname+location.search;
 }
 const unavailable=()=>{meta(null);root.innerHTML='<section class="creator-page"><h1>Creator page unavailable</h1><p>This profile may be private or the link may be incorrect.</p><a href="/home">Home</a></section>';};
 async function load({quiet=false}={}){
  if(!root.isConnected)return cleanup();if(pending)return;pending=true;const n=++version;
  if(!quiet)root.innerHTML='<section class="creator-page" role="status">Loading creator activity…</section>';
  try{
   if(!route||route.invalid){unavailable();return;}
   if(!db)throw Error('Connection required');
   const {data,error}=await db.rpc('creator_activity',{target_username:route.username,creator_name:route.creator,page_number:route.page});
   if(error)throw error;if(!alive(n))return;if(!data){unavailable();return;}meta(data);
   const username=data.profile.username,publicRoute=!!route.username;
   const stats=data.stats,labels=[['works','Distinct works'],['rated','Rated works'],['rewatch','Rewatch favorites'],['reviewed','Reviewed works'],['in_collection','Collection works']];
   const shareUrl=username?location.origin+creatorPath(username,route.creator):null;
   const nav=publicRoute?`<a href="${profilePath(username)}">← ${esc(data.profile.display_name)}’s profile</a>`:'<a class="creator-journal-link" href="/profile?tab=journal"><span aria-hidden="true">←</span><span><small>YOUR CINEMA</small>My journal</span></a>';
   const content=route.creator?`<h1>${esc(route.creator)}</h1><p class="muted">${data.own?'Your':esc(data.profile.display_name)+'’s shared'} activity relating to this creator’s work.</p>${stats?`<div class="stats creator-stats">${labels.map(([k,l])=>`<article><strong>${stats[k]||0}</strong><span>${l}</span></article>`).join('')}</div>`:''}<div class="creator-works">${data.works.map(w=>creatorWork(w,data)).join('')||'<p class="empty">No visible activity for this creator. Entries appear according to profile sharing and title availability.</p>'}</div>`:`<div class="eyebrow">THE STORIES SAY SOMETHING ABOUT YOU</div><h1>${data.own?'My favorite creators':esc(data.profile.display_name)+'’s taste'}</h1><p class="muted">Explore directors and music directors through ratings, rewatch favorites, collections and Rewatch Reviews.</p><label>Search creators<input type="search" data-creator-search placeholder="Director or music director…" value="${esc(search)}"></label><div data-creator-results>${data.creators.length?creatorCards(data.creators,publicRoute?username:null):'<p class="empty">No creator activity to show yet. Rate a title, add one to your collection, or save a rewatch favorite.</p>'}</div>`;
   root.innerHTML=`<section class="creator-page">${nav}<div class="creator-actions">${route.creator?`<a href="${creatorPath(publicRoute?username:null)}">All creators</a>`:''}${shareUrl?'<button data-share-creator>Share page</button>':data.own?'<a href="/profile?edit-profile=1">Choose a profile username to share</a>':''}</div>${data.own?`<p class="small muted">You see your own activity. Shared links follow your <a href="/profile?edit-profile=1">profile privacy settings</a>${data.public_profile?'':'; public viewing is off'}.</p>`:''}${content}<p class="small muted">Rated means a saved rating above zero. Rewatch favorites count distinct flagged works, not viewings. Editions share one work count; saved edition ratings and Rewatch Reviews stay separate.</p><nav class="public-pagination" aria-label="Creator activity pages"><button data-page="${route.page-1}" ${route.page===0?'disabled':''}>Previous</button><span>Page ${route.page+1} · ${data.total} ${route.creator?'works':'creators'}</span><button data-page="${route.page+1}" ${(route.page+1)*24>=data.total?'disabled':''}>Next</button></nav><p role="status" data-share-status></p></section>`;
   const searchInput=root.querySelector('[data-creator-search]');if(searchInput){let debounce;const filter=async()=>{const sn=++searchVersion,host=root.querySelector('[data-creator-results]');if(!host)return;if(!search.trim()){host.innerHTML=creatorCards(data.creators,publicRoute?username:null);root.querySelector('.public-pagination').hidden=false;return;}root.querySelector('.public-pagination').hidden=true;host.textContent='Searching creators…';try{if(!allCreators){const rows=[];for(let page=0;page*24<data.total;page++){const r=await db.rpc('creator_activity',{target_username:route.username,creator_name:null,page_number:page});if(r.error)throw r.error;rows.push(...(r.data?.creators||[]));}allCreators=rows;}if(sn!==searchVersion||!host.isConnected)return;const found=allCreators.filter(c=>c.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));host.innerHTML=found.length?creatorCards(found,publicRoute?username:null):'<p>No matching creators.</p>';}catch{if(host.isConnected)host.textContent='Could not search creators. Please try again.';}};searchInput.oninput=()=>{search=searchInput.value;clearTimeout(debounce);debounce=setTimeout(filter,200);};if(search)void filter();}
   root.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{route.page=Number(b.dataset.page);const url=new URL(location.href);url.searchParams.set('page',route.page);history.pushState(null,'',url.pathname+url.search);load();window.scrollTo(0,0);});
   root.querySelector('[data-share-creator]')?.addEventListener('click',async()=>{try{if(navigator.share)await navigator.share({title:document.title,url:shareUrl});else{await navigator.clipboard.writeText(shareUrl);root.querySelector('[data-share-status]').textContent='Page link copied';}}catch(e){if(e.name!=='AbortError')root.querySelector('[data-share-status]').textContent='Copy the page address from your browser to share it.';}});
  }catch{if(alive(n)){meta(null);root.innerHTML='<section class="creator-page"><h1>Could not load creator activity</h1><p>Please check your connection and try again.</p><button data-retry>Retry</button><a href="/home">Home</a></section>';root.querySelector('[data-retry]').onclick=()=>load();}}
  finally{pending=false;}
 }
 const refresh=()=>load({quiet:true});
 function cleanup(){clearInterval(timer);window.removeEventListener('focus',refresh);}
 timer=setInterval(refresh,15000);window.addEventListener('focus',refresh);load();return cleanup;
}
