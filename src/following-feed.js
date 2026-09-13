import {popcorn} from './poster-frame.js';
import {matchesDiscoveryFilters} from './discovery-filters.js';
import {matchesLanguageAccess} from './language-access.js';
import {availableOn} from './streaming.js';
import {mixReviewDates} from './review-feed-order.js';
import {imageUrl} from './catalog.js';
export function reviewSlides(text,size=700){const paragraphs=String(text||'').split(/\n\s*\n/);const slides=[];let page='';for(const paragraph of paragraphs){for(let i=0;i<paragraph.length;i+=size){const part=paragraph.slice(i,i+size);if(page.length+part.length>size){slides.push(page);page='';}page+=(page?'\n\n':'')+part;}}if(page)slides.push(page);return slides;}
export function mountFollowingFeed(root,{db,esc,filters={},languages=[],onTake=()=>{}}){
 let page=0;const seed=String(Math.random());const loaded=[];root.innerHTML='<h2>Your reviews &amp; your circle</h2><div data-posts></div><button data-more>Load reviews</button>';
 const posts=root.querySelector('[data-posts]'),more=root.querySelector('[data-more]');
 async function load(){more.disabled=true;more.textContent='Loading reviews…';try{if(!db){posts.innerHTML='<p>Sign in to follow movie lovers and see their reviews here.</p>';more.remove();return;}const {data,error}=await db.rpc('following_review_feed',{page_number:page});if(error)throw error;if(!root.isConnected)return;
 loaded.push(...(data||[]));posts.innerHTML='';
 for(const p of mixReviewDates(loaded,seed).filter(p=>matchesDiscoveryFilters(p,filters)&&matchesLanguageAccess(p,languages)&&availableOn(p,filters.service,filters.region))){const article=document.createElement('article');article.className='following-post';const slides=reviewSlides(p.review);article.innerHTML=`<header><a href="/profile/${encodeURIComponent(p.username)}">${esc(p.display_name||p.username)}</a><span>${p.own?'Your review · ':''}${p.updated_at?esc(new Date(p.updated_at).toLocaleDateString()):'rewatch ↻'}</span></header><div class="review-slides" tabindex="0" aria-label="${esc(p.title)} review, ${slides.length+1} slides"><section class="post-poster">${p.poster?`<img class="post-color-backdrop" src="${esc(imageUrl(p.poster))}" alt="" aria-hidden="true" loading="lazy">`:''}<div class="post-poster-bar"><span>${p.rating>0?`★ ${Number(p.rating)} / 5`:'Not rated'}</span><button type="button" class="post-take-label" aria-label="Your Take" title="Your Take">${popcorn}</button></div><button type="button" class="post-take" aria-label="Your Take on ${esc(p.title)}"><img src="${esc(imageUrl(p.poster))}" alt="${esc(p.title)} poster" loading="lazy"></button></section>${slides.map(t=>`<section><h3>${esc(p.title)}</h3>${p.rating>0?`<strong>★ ${Number(p.rating)} / 5</strong>`:''}<p>${esc(t)}</p><small>rewatch · @${esc(p.username)}</small></section>`).join('')}</div><footer><a href="/film/${encodeURIComponent(p.id)}">${esc(p.title)}</a><span>Swipe for review · ${slides.length+1} slides</span></footer>`;article.querySelectorAll('.post-take,.post-take-label').forEach(button=>button.onclick=()=>onTake(p.id));posts.append(article);}
 if(!data?.length&&page===0)posts.innerHTML='<p>Shared reviews from public profiles and your circle will appear here.</p><a href="/browse">Find your cinema circle</a>';
 page++;more.hidden=(data?.length||0)<20;more.textContent='More reviews';
 }catch{more.textContent='Retry loading reviews';}finally{more.disabled=false;}}
 more.onclick=load;void load();
}
