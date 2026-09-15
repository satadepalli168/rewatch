import {mountStories,mountArticleMedia} from './stories.js';
import {loadTitleById} from '../backend/features/catalog/repository.js';
import {titleVideoList,mediaPreview} from './title-videos.js';
import {mountPostComposer,bindPostControls,postLabels} from './post-controls.js';
import {popcorn} from './poster-frame.js';
import {matchesDiscoveryFilters} from './discovery-filters.js';
import {matchesLanguageAccess} from './language-access.js';
import {availableOn} from './streaming.js';
import {mixReviewDates} from './review-feed-order.js';
import {imageUrl} from './catalog.js';
export function reviewSlides(text,size=700){
 let remaining=String(text||'');const slides=[];
 while(remaining.length>size){let end=size;const boundary=remaining.slice(0,size+1).search(/\s+\S*$/);if(boundary>size*.75)end=boundary;slides.push(remaining.slice(0,end));remaining=remaining.slice(end);}
 if(remaining){if(slides.length&&remaining.trim().length<=80)slides[slides.length-1]+=remaining;else slides.push(remaining);}
 return slides;
}
export function mountFollowingFeed(root,{db,esc,filters={},languages=[],onTake=()=>{},targetUsername=null,composer=true,pinnedOnly=false}){
 let layout='list';try{layout=localStorage.getItem('rewatch-post-layout')==='grid'?'grid':'list';}catch{}
 let page=0;const seed=String(Math.random());const loaded=[];root.innerHTML=`${!targetUsername?'<section data-stories></section>':''}<h2>${pinnedOnly?'Profile highlights':targetUsername?'Posts':'Your Reviews &amp; your circle'}</h2>${composer?'<div data-composer></div>':''}<div class="post-layout-switch" role="group" aria-label="Post layout"><button data-layout="list">☰ Top to bottom</button><button data-layout="grid">▦ Side by side</button></div><div data-posts></div><button data-more>Load posts</button>`;
 if(!targetUsername)mountStories(root.querySelector('[data-stories]'),{db,esc});
 const posts=root.querySelector('[data-posts]'),more=root.querySelector('[data-more]');
 const applyLayout=()=>{posts.classList.toggle('posts-grid',layout==='grid');root.querySelectorAll('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===layout)));};
 root.querySelectorAll('[data-layout]').forEach(b=>b.onclick=()=>{layout=b.dataset.layout;try{localStorage.setItem('rewatch-post-layout',layout);}catch{}applyLayout();});applyLayout();
 async function load(){more.disabled=true;more.textContent='Loading posts…';try{if(!db){posts.innerHTML='<p>Sign in to follow movie lovers and see their Reviews here.</p>';more.remove();return;}const {data,error}=await db.rpc('community_feed',{target_username:targetUsername,page_number:page});if(error)throw error;if(!root.isConnected)return;
 loaded.push(...(data||[]));posts.innerHTML='';
 for(const p of (targetUsername?[...new Map(loaded.map(p=>[p.post_id,p])).values()].sort((a,b)=>(Date.parse(b.pinned_at)||0)-(Date.parse(a.pinned_at)||0)||(Date.parse(b.updated_at)||0)-(Date.parse(a.updated_at)||0)):mixReviewDates(loaded,seed)).filter(p=>(!pinnedOnly||p.pinned_at)&&(!p.id||(matchesDiscoveryFilters(p,filters)&&matchesLanguageAccess(p,languages)&&availableOn(p,filters.service,filters.region))))){
 const article=document.createElement('article');article.className='following-post';
 const titles=p.mentioned_titles?.length?p.mentioned_titles:[{id:p.id,title:p.title,poster:p.poster}];
 const textSlides=p.post_kind==='review'?reviewSlides(p.review):[];const total=titles.length+textSlides.length;
 const poster=t=>`<section class="post-poster">${t.poster?`<img class="post-color-backdrop" src="${esc(imageUrl(t.poster))}" alt="" aria-hidden="true" loading="lazy">`:''}<div class="post-poster-bar"><span class="post-kind"><strong>rewatch · ${p.post_kind==='review'?'review':p.content_format==='article'?'article':'vibe'}</strong>${p.post_kind==='review'?`<small>${p.rating>0?`★ ${Number(p.rating)} / 5`:'Not rated'}</small>`:''}</span>${t.id?`<button type="button" class="post-take-label" data-take-title="${esc(t.id)}" aria-label="Your Take on ${esc(t.title)}">${popcorn}</button>`:''}</div>${t.id?`<button type="button" class="post-take" data-take-title="${esc(t.id)}" aria-label="Your Take on ${esc(t.title)}">`:'<div class="post-take">'}${t.poster?`<img src="${esc(imageUrl(t.poster))}" alt="${esc(t.title)} poster" loading="lazy">`:`<span class="text-post-cover"><strong>${esc(t.id?t.title:(p.headline||p.body||t.title))}</strong></span>`}${t.id?'</button>':'</div>'}${t.id?`<button type="button" class="post-preview-button" data-post-preview="${esc(t.id)}">▶ Trailer &amp; music</button><div class="post-media-slot"></div>`:''}</section>`;
 article.innerHTML=`<header><a class="post-author" href="/profile/${encodeURIComponent(p.username)}"><span class="post-avatar" aria-hidden="true">${esc((p.display_name||p.username||'R')[0])}</span><strong>${esc(p.display_name||p.username)}</strong></a>${targetUsername&&p.pinned_at?'<span class="post-pin-label">Pinned</span>':''}</header><div class="post-carousel"><div class="review-slides" tabindex="0" aria-label="Post, ${total} slides">${titles.map(poster).join('')}${textSlides.map(t=>`<section><h3>${esc(p.title)}</h3>${p.rating>0?`<strong>★ ${Number(p.rating)} / 5</strong>`:''}<p>${esc(t)}</p><small>rewatch · @${esc(p.username)}</small></section>`).join('')}</div>${total>1?'<button class="slide-arrow previous" aria-label="Previous slide">‹</button><button class="slide-arrow next" aria-label="Next slide">›</button>':''}</div>${total>1?`<nav class="post-dots" aria-label="Post slides">${Array.from({length:total},(_,i)=>`<button aria-label="Slide ${i+1}" aria-current="${i===0?'true':'false'}" data-slide="${i}"></button>`).join('')}</nav>`:''}<footer><div class="post-mentions">${titles.filter(t=>t.id).map(t=>`<a href="/film/${encodeURIComponent(t.id)}">@${esc(t.title)}</a>`).join(' ')}</div>${p.post_kind!=='review'&&p.body&&p.id?`<p class="vibe-caption">${esc(p.body)}</p>`:''}</footer>`;
 if(p.content_format==='article'){const content=document.createElement('section');content.className='article-content';content.innerHTML=`<h2>${esc(p.headline)}</h2><p class="article-body">${esc(p.body)}</p><div class="article-media"></div>`;article.querySelector('footer').replaceWith(content);void mountArticleMedia(content.querySelector('.article-media'),p.media_paths,db,esc);}
 article.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{if(img.classList.contains('post-color-backdrop'))img.remove();else img.src='/poster-unavailable.svg';},{once:true}));
 article.querySelectorAll('[data-take-title]').forEach(button=>button.onclick=()=>onTake(button.dataset.takeTitle));
 article.querySelectorAll('[data-post-preview]').forEach(button=>button.onclick=async()=>{button.disabled=true;const slot=button.nextElementSibling;try{const title=await loadTitleById(db,button.dataset.postPreview);if(!button.isConnected)return;const clips=titleVideoList(title||{}).filter(v=>['Trailer','Teaser','Clip','Song','Jukebox','Background Score'].includes(v.type));slot.innerHTML=clips.length?clips.map(v=>mediaPreview(v,esc)).join(''):'<p>No preview is available for this title yet.</p>';button.closest('.post-poster').classList.add('show-post-media');button.hidden=true;}catch{slot.textContent='Could not load previews. Please try again.';}finally{button.disabled=false;}});

 const carousel=article.querySelector('.review-slides');let current=0;const go=i=>carousel.scrollTo({left:Math.max(0,Math.min(total-1,i))*carousel.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 const update=()=>{current=Math.round(carousel.scrollLeft/(carousel.clientWidth||1));article.querySelectorAll('[data-slide]').forEach(b=>b.setAttribute('aria-current',String(Number(b.dataset.slide)===current)));const prev=article.querySelector('.previous'),next=article.querySelector('.next');if(prev)prev.hidden=current===0;if(next)next.hidden=current===total-1;};
 carousel.addEventListener('scroll',update,{passive:true});carousel.addEventListener('keydown',e=>{if(e.target!==carousel)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1));}});
 article.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>go(Number(b.dataset.slide)));article.querySelector('.previous')?.addEventListener('click',()=>go(current-1));article.querySelector('.next')?.addEventListener('click',()=>go(current+1));update();
 bindPostControls(article,p,{db,esc,onChanged:()=>{article.closest('dialog')?.close();reload();}});
 const open=document.createElement('button');open.className='open-grid-post';open.textContent='Open post';open.onclick=()=>{const marker=document.createComment('post');article.before(marker);const dialog=document.createElement('dialog');dialog.className='expanded-post';dialog.setAttribute('aria-label','Post by '+(p.display_name||p.username));const close=document.createElement('button');close.className='close-post';close.textContent='Close post';close.onclick=()=>dialog.close();dialog.append(close,article);document.body.append(dialog);dialog.addEventListener('close',()=>{if(marker.isConnected)marker.replaceWith(article);dialog.remove();open.focus();},{once:true});dialog.showModal();};article.append(open);posts.append(article);
 }
 if(pinnedOnly&&!posts.children.length)posts.innerHTML='<p>No shared posts have been pinned yet.</p>';
 if(!pinnedOnly&&!data?.length&&page===0)posts.innerHTML='<p>Shared Reviews from public profiles and your circle will appear here.</p><a href="/browse">Find your cinema circle</a>';
 page++;more.hidden=pinnedOnly||(data?.length||0)<20;more.textContent='More posts';
 }catch{more.textContent='Retry loading posts';}finally{more.disabled=false;}}
 function reload(){if(!targetUsername)mountStories(root.querySelector('[data-stories]'),{db,esc});page=0;loaded.length=0;void load();}
 if(composer)mountPostComposer(root.querySelector('[data-composer]'),{db,esc,onCreated:reload});
 more.onclick=load;void load();
}
