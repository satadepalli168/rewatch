import {recommendationActionLabel} from './discovery-presentation.js';
import {createIcons} from './icons.js';
import {isReleased} from './release-eligibility.js';
import {currentRoute,goRoute} from './navigation.js';
import {enrichReviewIdentities} from './review-identity.js';
import {titleMetadata} from './title-metadata.js';
import {mountProfileSearch} from './member-profiles.js';
import {mountEpisodes} from './show-episodes.js';
import {personalRating} from './rating.js';
import {listReviews,readPublicReview} from '../backend/features/reviews/repository.js';
import {similarTitles} from './similar-titles.js';
import {validRating} from './rating.js';
import {taggedReview} from './review-tags.js';
import {imageUrl} from './catalog.js';
import {rewatchLevels} from './taste.js';
export {publicReviewColumns} from '../backend/features/reviews/repository.js';
export function publicRoute(hash){
 if(!hash.startsWith('#film/'))return null;
 const [path,query='']=hash.slice(6).split('?');
 try{return {id:decodeURIComponent(path),review:new URLSearchParams(query).get('review')};}catch{return {id:'',review:null};}
}
export function publishedPayload({id,userId,author,review,meter,rating}){
 if(!String(review||'').trim())throw new Error('Write a review before publishing.');
 if(String(review).length>5000)throw new Error('Keep the public review under 5,000 characters.');
 if(!Number.isInteger(Number(meter))||Number(meter)<1||Number(meter)>5)throw new Error('Choose your rewatch verdict first.');
 const stars=rating==null||rating===''||Number(rating)===0?null:Number(rating);
 if(!validRating(stars))throw new Error('Choose a rating from 0.25 to 5 in quarter-point steps.');
 return {user_id:userId,title_id:id,author_name:String(author||'Rewatch member').trim().slice(0,60)||'Rewatch member',review:String(review).trim(),rewatch_meter:Number(meter),rating:stars};
}
export function mountPublicCinema(root,{db,catalog,user,allowed,library,save,login,esc,toast,onWrite,onManage,onRecommend,onInteraction=()=>{},embedded=false}){
 root.onclick=event=>{const link=event.target.closest('a[href^="/film/"]');if(link)onInteraction('browse_open',decodeURIComponent(link.getAttribute('href').slice(6)),{});};
 let version=0,timer=null,page=0,search='',language='',reviewPage=0,recommendMode=true,seenTitles=new Set(),visibleTitles=[];
 const historyKey='rewatch-browse-seen:'+(user?.id||'demo');
 let previous=[];try{previous=JSON.parse(sessionStorage.getItem(historyKey)||'[]');if(!Array.isArray(previous))previous=[];}catch{}
 const recent=new Set(previous);
 const route=publicRoute(currentRoute());
 document.title=route?'Rewatch review | Rewatch':'Browse films | Rewatch';
 const navigate=hash=>goRoute(hash);
 const signIn=(id=null)=>{sessionStorage.setItem('rewatch-login-return',currentRoute());if(id)sessionStorage.setItem('rewatch-login-save',id);else sessionStorage.removeItem('rewatch-login-save');navigate('#login');};
 const poster=m=>m.poster?`<img src="${esc(imageUrl(m.poster))}" alt="${esc(m.title)} poster" loading="lazy">`:'<div class="poster-fallback">Poster unavailable</div>';
 if(embedded)root.innerHTML='<div class="public-cinema embedded-cinema"><div id="public-body"></div></div>';
 else {root.innerHTML=`<div class="public-cinema"><header class="public-header"><a class="brand" href="/browse">↻ rewatch<span class="brand-dot">.</span></a><div><button data-public-theme>Light / dark</button><button data-public-login>${allowed?'My home':'Log in to Rewatch'}</button></div></header><main><div id="public-body"></div></main><footer>Rewatch · Personal Cinemate <span>Catalog: TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</span></footer></div>`;
 root.querySelector('[data-public-login]').onclick=()=>allowed?navigate('#home'):signIn();
 root.querySelector('[data-public-theme]').onclick=()=>{const theme=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=theme;localStorage.setItem('rewatch-theme',theme);};}
 const body=root.querySelector('#public-body');
 const current=n=>root.contains(body)&&root.isConnected&&n===version;
 const localReviews=()=>JSON.parse(localStorage.getItem('rewatch-demo-public-reviews')||'[]');
 const bindImages=()=>createIcons(); // Global capture handler covers asynchronous posters too.
 async function browse(){
  body.innerHTML=`<section class="public-intro"><div class="eyebrow">SOME STORIES DESERVE ANOTHER WATCH</div><h1>Find your next<br><em>great story.</em></h1><p>Fresh recommendations each visit, shaped by the titles you explore and search for. Open Your Take to rate or save a title.</p></section><form id="public-search-form" class="public-search"><label>Find a movie, show or profile<input type="search" name="title" placeholder="Search for a film, show or member…" aria-label="Search movies, shows and profiles"></label><label>Language<select name="language"><option value="">All languages</option>${['Telugu','Hindi','English','Tamil','Malayalam','Kannada','Japanese','Korean'].map(l=>`<option>${l}</option>`).join('')}</select></label><button class="primary" type="submit">Search →</button></form><div id="public-results" aria-live="polite"></div>`;
  const form=body.querySelector('form'),results=body.querySelector('#public-results');
  async function load(){const n=++version;results.innerHTML='<p>Finding stories…</p>';try{
   let titles;
   titles=catalog.filter(m=>isReleased(m)&&m.title.toLowerCase().includes(search.toLowerCase())&&(!language||m.language===language)).sort((a,b)=>a.title.localeCompare(b.title)||a.id.localeCompare(b.id));if(onRecommend)titles=(onRecommend?onRecommend(titles):titles).filter(m=>!seenTitles.has(m.id));if(!search)titles.sort((a,b)=>Number(recent.has(a.id))-Number(recent.has(b.id)));titles=titles.slice(page*24,page*24+24);visibleTitles=titles.map(m=>m.id);if(!search){try{sessionStorage.setItem(historyKey,JSON.stringify([...previous.filter(id=>!visibleTitles.includes(id)),...visibleTitles].slice(-500)));}catch{}}
   if(!current(n))return;
   results.innerHTML=`${allowed&&search?'<section id="browse-profile-results"></section><h2>Movies &amp; shows</h2>':''}<div class="movie-grid">${titles.map(m=>`<article class="movie-card"><a class="poster" href="/film/${encodeURIComponent(m.id)}">${poster(m)}</a>${personalRating(library[m.id]?.rating)}<a class="card-title" href="/film/${encodeURIComponent(m.id)}">${esc(m.title)}</a><p class="small muted">${m.year} · ${esc(m.language)} · ${m.edition_type==='dubbed'?'Dubbed':'Original'}</p><button type="button" class="your-take-icon" data-browse-review="${esc(m.id)}" aria-label="${recommendationActionLabel(library[m.id])}" title="${recommendationActionLabel(library[m.id])}"><i data-lucide="popcorn" aria-hidden="true"></i></button></article>`).join('')}</div>${!titles.length?'<p>No more matching titles. Change your search or language to explore more.</p>':''}<div class="public-pagination"><button data-prev ${page===0?'disabled':''}>Previous</button><span>Page ${page+1}</span><button data-next ${titles.length<24?'disabled':''}>Next</button><button class="primary" data-browse-more>Recommend more</button></div>`;
   results.querySelectorAll('[data-browse-review]').forEach(button=>button.onclick=()=>allowed?onManage(button.dataset.browseReview):signIn(button.dataset.browseReview));
   const profiles=results.querySelector('#browse-profile-results');if(profiles)mountProfileSearch(profiles,{db,query:search,esc});
   results.querySelector('[data-browse-more]').onclick=()=>{onInteraction('browse_impression',null,{title_ids:visibleTitles});visibleTitles.forEach(id=>seenTitles.add(id));recommendMode=true;search='';form.elements.title.value='';page=0;load();};
   results.querySelector('[data-prev]').onclick=()=>{page--;load();};results.querySelector('[data-next]').onclick=()=>{page++;load();};bindImages();
  }catch{if(current(n))results.innerHTML='<p role="alert">The catalog could not load. Please try searching again.</p>';}}
  const update=()=>{clearTimeout(timer);page=0;recommendMode=false;seenTitles.clear();search=form.elements.title.value.trim();language=form.elements.language.value;if(search.length>=2){const ids=catalog.filter(m=>m.title.toLowerCase().includes(search.toLowerCase())).slice(0,5).map(m=>m.id);if(ids.length)onInteraction('browse_search',null,{title_ids:ids});}load();};
  form.onsubmit=e=>{e.preventDefault();update();};form.elements.title.oninput=()=>{clearTimeout(timer);timer=setTimeout(update,250);};form.elements.language.onchange=update;load();
 }
 async function film(){
  const n=++version;body.innerHTML='<p>Loading this story…</p>';
  try{
   const movie=catalog.find(m=>m.id===route.id);
   if(!current(n))return;if(!movie){body.innerHTML='<h1>This title is unavailable.</h1><a href="/browse">Search movies and shows</a>';return;}
   document.title=`${movie.title} · Rewatch review | Rewatch`;
   body.innerHTML=`<div class="review-navigation"><a href="/browse">← Back to Browse Movies</a><a href="/home">Home</a></div><section class="public-film"><div class="public-film-poster">${poster(movie)}</div><div><div class="eyebrow">EXPLORE THIS STORY</div><h1>${esc(movie.title)}</h1>${personalRating(library[movie.id]?.rating)}<p>${movie.runtime?movie.runtime+' min'+(movie.kind==='tv'?' / episode':''):'Duration unavailable'}</p><p>${movie.year} · ${esc(movie.language)} · ${movie.edition_type==='dubbed'?`Dubbed · Original: ${esc(movie.original_language)}`:'Original'}</p><p class="muted">${esc(movie.overview)}</p>${titleMetadata(movie,esc)}<button class="primary" data-public-write>Your Take</button></div></section>${movie.kind==='tv'?'<div id="public-episodes"></div>':''}<section class="next-films"><div class="eyebrow">BECAUSE YOU CHOSE ${esc(movie.title)}</div><h2>What to watch next</h2><p class="muted">Related stories, matched by cast, director, and genre.</p><div class="movie-grid">${similarTitles(catalog,movie.id,library).slice(0,6).map(m=>`<article class="movie-card"><a class="poster" href="/film/${encodeURIComponent(m.id)}">${poster(m)}</a>${personalRating(library[m.id]?.rating)}<a class="card-title" href="/film/${encodeURIComponent(m.id)}">${esc(m.title)}</a><p class="small muted">${esc(m.reason)}</p></article>`).join('')||'<p>No related titles yet. Try another film from Browse.</p>'}</div></section><section class="public-reviews"><h2>Rewatch reviews</h2><p class="muted">Ratings and reviews from the people who watched it.</p><div id="public-review-list" aria-live="polite"></div></section>`;
   if(movie.kind==='tv')mountEpisodes(body.querySelector('#public-episodes'),{db,titleId:movie.id,esc});
   bindImages();body.querySelector('[data-public-write]').onclick=()=>allowed?onManage(movie.id):signIn(movie.id);
   await reviews(movie.id);
  }catch{if(current(n))body.innerHTML='<h1>This page could not load.</h1><p>Please refresh and try again.</p><a href="/browse">Search the catalog</a>';}
 }
 async function reviews(id){
  const list=body.querySelector('#public-review-list');if(!list)return;list.innerHTML='<p>Loading reviews…</p>';const n=++version;
  try{
   let rows,featured=null;if(db){const result=await listReviews(db,id,reviewPage);if(result.error)throw result.error;rows=result.data;
    if(route.review&&reviewPage===0){const r=await readPublicReview(db,id,route.review);if(r.error)throw r.error;featured=r.data;}
   }else{rows=localReviews().filter(r=>r.title_id===id);featured=rows.find(r=>r.id===route.review);}
   if(!current(n))return;const count=rows.length;if(featured)rows=[featured,...rows.filter(r=>r.id!==featured.id)];
   list.innerHTML=`${route.review&&reviewPage===0&&!featured?'<p class="muted">This shared review is no longer available. You can still explore the title below.</p>':''}${rows.map(r=>`<article class="public-review ${r.id===route.review?'featured-review':''}"><div class="eyebrow">${r.id===route.review?'SHARED REWATCH REVIEW':'REWATCH VERDICT'}</div><h3>${r.rating?`${r.rating}/5 stars`:'Not rated'}</h3><div hidden class="public-meter" aria-label="Rewatch meter ${r.rewatch_meter} of 5">${[1,2,3,4,5].map(v=>`<span class="${v<=r.rewatch_meter?'filled':''}"></span>`).join('')}</div><p class="public-review-copy">${taggedReview(r.review,esc)}</p><p class="small muted"><span data-review-author="${esc(r.id)}">${esc(r.author_name)}</span>${r.rating?` · ${r.rating}/5 ★`:''} · ${esc(new Date(r.published_at).toLocaleDateString())}</p></article>`).join('')||'<div class="empty"><h3>No public rewatch reviews yet.</h3><p>Be the first to say whether this story deserves another watch.</p></div>'}<div class="public-pagination"><button data-review-prev ${reviewPage===0?'disabled':''}>Previous reviews</button><button data-review-next ${count<20?'disabled':''}>More reviews</button></div>`;
   enrichReviewIdentities(list,db);list.querySelector('[data-review-prev]').onclick=()=>{reviewPage--;reviews(id);};list.querySelector('[data-review-next]').onclick=()=>{reviewPage++;reviews(id);};
  }catch{if(current(n))list.innerHTML='<p role="alert">Reviews could not load. Refresh to try again.</p>';}
 }
 if(route)film();else browse();
}
