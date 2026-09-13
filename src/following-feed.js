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
export function mountFollowingFeed(root,{db,esc,filters={},languages=[],onTake=()=>{},targetUsername=null,composer=true}){
 let page=0;const seed=String(Math.random());const loaded=[];root.innerHTML=`<h2>${targetUsername?'Posts':'Your reviews &amp; your circle'}</h2>${composer?'<div data-composer></div>':''}<div data-posts></div><button data-more>Load posts</button>`;
 const posts=root.querySelector('[data-posts]'),more=root.querySelector('[data-more]');
 async function load(){more.disabled=true;more.textContent='Loading reviews…';try{if(!db){posts.innerHTML='<p>Sign in to follow movie lovers and see their reviews here.</p>';more.remove();return;}const {data,error}=await db.rpc('community_feed',{target_username:targetUsername,page_number:page});if(error)throw error;if(!root.isConnected)return;
 loaded.push(...(data||[]));posts.innerHTML='';
 for(const p of mixReviewDates(loaded,seed).filter(p=>!p.id||(matchesDiscoveryFilters(p,filters)&&matchesLanguageAccess(p,languages)&&availableOn(p,filters.service,filters.region)))){const article=document.createElement('article');article.className='following-post';const slides=reviewSlides(p.review);article.innerHTML=`<header><a href="/profile/${encodeURIComponent(p.username)}">${esc(p.display_name||p.username)}</a>${p.post_kind!=='review'?`<span>${esc(postLabels[p.post_kind]||'Update')}</span>`:''}</header><div class="review-slides" tabindex="0" aria-label="${esc(p.title)} review, ${slides.length+1} slides"><section class="post-poster">${p.poster?`<img class="post-color-backdrop" src="${esc(imageUrl(p.poster))}" alt="" aria-hidden="true" loading="lazy">`:''}<div class="post-poster-bar"><span>${p.post_kind==='review'?(p.rating>0?`★ ${Number(p.rating)} / 5`:'Not rated'):esc(postLabels[p.post_kind]||'Update')}</span><button type="button" class="post-take-label" aria-label="Your Take" title="Your Take">${popcorn}</button></div><button type="button" class="post-take" aria-label="Your Take on ${esc(p.title)}">${p.poster?`<img src="${esc(imageUrl(p.poster))}" alt="${esc(p.title)} poster" loading="lazy">`:`<span class="text-post-cover">${esc(postLabels[p.post_kind]||'Update')}<strong>${esc(p.title)}</strong></span>`}</button></section>${slides.map(t=>`<section><h3>${esc(p.title)}</h3>${p.rating>0?`<strong>★ ${Number(p.rating)} / 5</strong>`:''}<p>${esc(t)}</p><small>rewatch · @${esc(p.username)}</small></section>`).join('')}</div><footer>${p.id?`<a href="/film/${encodeURIComponent(p.id)}">${esc(p.title)}</a>`:`<span>${esc(p.title)}</span>`}<span>Swipe for review · ${slides.length+1} slides</span></footer>`;article.querySelectorAll('.post-take,.post-take-label').forEach(button=>button.onclick=()=>onTake(p.id));if(!p.id){article.querySelectorAll('.post-take,.post-take-label').forEach(b=>b.disabled=true);}bindPostControls(article,p,{db,esc,onChanged:reload});posts.append(article);}
 if(!data?.length&&page===0)posts.innerHTML='<p>Shared reviews from public profiles and your circle will appear here.</p><a href="/browse">Find your cinema circle</a>';
 page++;more.hidden=(data?.length||0)<20;more.textContent='More posts';
 }catch{more.textContent='Retry loading reviews';}finally{more.disabled=false;}}
 function reload(){page=0;loaded.length=0;void load();}
 if(composer)mountPostComposer(root.querySelector('[data-composer]'),{db,esc,onCreated:reload});
 more.onclick=load;void load();
}
