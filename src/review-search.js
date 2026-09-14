import {enrichReviewIdentities} from './review-identity.js';
import {searchReviews} from '../backend/features/reviews/repository.js';
import {matchesReviewToken,taggedReview} from './review-tags.js';
export function mountReviewSearch(root,{db,catalog,library,esc,initial=''}){
 let query=initial,page=0,version=0;
 root.innerHTML=`<section class="review-search-page"><div class="eyebrow">FOLLOW THE CONVERSATION</div><h1>Find a voice. Follow a tag.</h1><p class="muted">Search Rewatch Reviews for a cast or crew mention, or a hashtag.</p><form class="review-tag-search"><label>Mention or hashtag<input name="q" type="search" maxlength="160" placeholder="@EmmaStone or #ComfortWatch" aria-label="Search Rewatch Review mentions and hashtags"></label><button class="primary">Search Rewatch Reviews</button></form><div class="review-tag-results" aria-live="polite"></div></section>`;
 const form=root.querySelector('form'),results=root.querySelector('.review-tag-results');form.elements.q.value=query;
 async function load(){const n=++version;if(!/^[@#][\p{L}\p{M}\p{N}_]+$/u.test(query)){results.innerHTML='<p class="muted">Enter a complete @Name or #Hashtag. Use underscores instead of spaces.</p>';return;}
  results.innerHTML='<p>Finding Rewatch Reviews…</p>';try{
   let rows=[];
   if(db){const r=await searchReviews(db,query,page);if(r.error)throw r.error;rows=r.data;}
   else rows=JSON.parse(localStorage.getItem('rewatch-demo-public-reviews')||'[]').filter(r=>r.review.toLowerCase().includes(query.toLowerCase())).slice(page*30,page*30+30);
   if(n!==version||!root.isConnected)return;
   const publicMatches=rows.filter(r=>matchesReviewToken(r.review,query));
   const mine=page===0?Object.entries(library).filter(([,v])=>matchesReviewToken(v.review,query)).map(([id,v])=>({...v,title_id:id,author_name:'Your private journal',private:true})):[];
   const all=[...mine,...publicMatches];
   results.innerHTML=`<p class="muted">Rewatch Reviews mentioning ${esc(query)}${mine.length?' · Your private journal matches are visible only to you.':''}</p>${all.map(r=>{const film=catalog.find(m=>m.id===r.title_id);return `<article class="public-review"><div class="eyebrow" ${r.private?'':`data-review-author="${esc(r.id)}"`}>${esc(r.author_name)}</div><h2>${esc(film?.title||'Rewatch Review')}</h2><p>${r.rating?`${r.rating}/5 stars`:'Not rated'}</p><p class="public-review-copy">${taggedReview(r.review,esc)}</p><a href="${r.private?'/review/'+encodeURIComponent(r.title_id):'/film/'+encodeURIComponent(r.title_id)+'?review='+encodeURIComponent(r.id)}">${r.private?'Open my Rewatch Review':'Read shared Rewatch Review'} →</a></article>`;}).join('')||'<div class="empty"><h2>No matching Rewatch Reviews on this page.</h2><p>Try another mention or hashtag.</p></div>'}<div class="public-pagination"><button data-prev ${page===0?'disabled':''}>Previous</button><button data-next ${rows.length<30?'disabled':''}>Next</button></div>`;
   enrichReviewIdentities(results,db);results.querySelector('[data-prev]').onclick=()=>{page--;load();};results.querySelector('[data-next]').onclick=()=>{page++;load();};
  }catch{if(n===version&&root.isConnected)results.innerHTML='<p role="alert">Rewatch Reviews could not load. Search again to retry.</p>';}
 }
 form.onsubmit=e=>{e.preventDefault();query=form.elements.q.value.trim();page=0;load();};load();
}
