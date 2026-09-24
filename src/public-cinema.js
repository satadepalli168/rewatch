import {titleSearchSections,musicSearchSection} from './search-sections.js';
import {mountProfileSearch} from './member-profiles.js';
import {searchCatalogPage,loadCandidateBatch} from '../backend/features/catalog/repository.js';
import {titleVideoList} from './title-videos.js';
import {posterFrame} from './poster-frame.js';
import {loadTitleById} from '../backend/features/catalog/repository.js';
import {discoveryFilterFields,matchesDiscoveryFilters} from './discovery-filters.js';
import {searchMovies} from './movie-search.js';
import {recommendationActionLabel} from './discovery-presentation.js';
import {createIcons} from './icons.js';
import {isReleased,canReviewTitle} from './release-eligibility.js';
import {currentRoute,goRoute} from './navigation.js';
import {enrichReviewIdentities} from './review-identity.js';
import {titleMetadata} from './title-metadata.js';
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
 try{return {id:decodeURIComponent(path),review:new URLSearchParams(query).get('review'),...(new URLSearchParams(query).get('preview')==='1'?{preview:true}:{})};}catch{return {id:'',review:null};}
}
export function publishedPayload({id,userId,author,review,meter,rating}){
 if(!String(review||'').trim())throw new Error('Write a review before publishing.');
 if(String(review).length>5000)throw new Error('Keep the public review under 5,000 characters.');
 if(!Number.isInteger(Number(meter))||Number(meter)<1||Number(meter)>5)throw new Error('Choose your rewatch verdict first.');
 const stars=rating==null||rating===''||Number(rating)===0?null:Number(rating);
 if(!validRating(stars))throw new Error('Choose a rating from 0.25 to 5 in quarter-point steps.');
 return {user_id:userId,title_id:id,author_name:String(author||'Rewatch member').trim().slice(0,60)||'Rewatch member',review:String(review).trim(),rewatch_meter:Number(meter),rating:stars};
}
export function mountPublicCinema(root,{db,catalog,user,allowed,library,save,login,esc,toast,onShare,onWrite,onManage,onRecommend,onTitle=null,onInteraction=()=>{},embedded=false,globalFilters={}}){
 root.onclick=event=>{const link=event.target.closest('a[href^="/film/"]');if(link)onInteraction('browse_open',decodeURIComponent(new URL(link.href).pathname.slice(6)),{});};
 let discoveryFilters={...globalFilters},candidateCursor='',candidateDone=false;
 let version=0,timer=null,page=0,search='',language='',reviewPage=0,reviewVersion=0,recommendMode=true,seenTitles=new Set(),visibleTitles=[];
 const historyKey='rewatch-browse-seen:'+(user?.id||'demo');
 let previous=[];try{previous=JSON.parse(sessionStorage.getItem(historyKey)||'[]');if(!Array.isArray(previous))previous=[];}catch{}
 const recent=new Set(previous);
 const route=publicRoute(currentRoute());
 document.title=route?'Reviews | Rewatch':'Browse films | Rewatch';
 const navigate=hash=>goRoute(hash);
 const signIn=(id=null)=>{const prompt=document.createElement('dialog');prompt.className='guest-access-dialog';prompt.innerHTML='<button class="close" aria-label="Close">×</button><h2>Log in to Rewatch</h2><p>Sign in and get access to write Your Take and receive personal recommendations.</p><button data-login class="primary">Log in and request access</button>';document.body.append(prompt);prompt.showModal();prompt.querySelector('.close').onclick=()=>prompt.close();prompt.addEventListener('close',()=>prompt.remove(),{once:true});prompt.querySelector('[data-login]').onclick=()=>{sessionStorage.setItem('rewatch-login-return',currentRoute());sessionStorage.removeItem('rewatch-login-save');prompt.close();navigate('#login');};};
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
  body.innerHTML=`<div class="browse-discovery-heading"><section class="public-intro"><div class="eyebrow">SOME STORIES DESERVE ANOTHER WATCH</div><h1>Find your next<br><em>great story.</em></h1><p>Fresh recommendations each visit, shaped by the titles you explore and search for. Open Your Take to rate or save a title.</p></section><a class="find-movie-link" href="/profile?tab=recommend">✧ Find your movie</a></div><form id="public-search-form" class="public-search discovery-search"><label>Find a movie or show<input type="search" name="title" placeholder="Search for a movie or show…" aria-label="Search movies and shows"></label><button class="primary" type="submit">Search →</button></form><div id="public-results" aria-live="polite"></div>`;
  const form=body.querySelector('form'),results=body.querySelector('#public-results');
  async function load(){const n=++version;results.innerHTML='<p>Finding stories…</p>';try{
   let titles;
   if(db){if(search){const found=await searchCatalogPage(db,search,page);catalog=[...new Map([...catalog,...found].map(m=>[m.id,m])).values()];}else if(!candidateDone&&allowed){const batch=await loadCandidateBatch(db,discoveryFilters,candidateCursor);candidateCursor=batch.cursor;candidateDone=batch.done;catalog=[...new Map([...catalog,...batch.rows].map(m=>[m.id,m])).values()];}}
   titles=searchMovies(catalog,search,{language,titlesOnly:true}).filter(m=>matchesDiscoveryFilters(m,discoveryFilters));if(!search&&onRecommend)titles=(await onRecommend(titles)).filter(m=>!seenTitles.has(m.id));if(!search)titles.sort((a,b)=>Number(recent.has(a.id))-Number(recent.has(b.id)));titles=titles.slice(page*24,page*24+24);visibleTitles=titles.map(m=>m.id);if(!search){try{sessionStorage.setItem(historyKey,JSON.stringify([...previous.filter(id=>!visibleTitles.includes(id)),...visibleTitles].slice(-500)));}catch{}}
   if(!current(n))return;
   results.innerHTML=`${search?'<section id="browse-profile-results"></section>':''}${(search?titleSearchSections:(rows,render)=>'<div class="movie-grid">'+rows.map(render).join('')+'</div>')(titles,m=>`<article class="movie-card browse-film-card">${posterFrame(m,library[m.id],`<button class="poster" data-poster-take="${esc(m.id)}" aria-label="Your Take on ${esc(m.title)}">${poster(m)}</button>`,esc)}<a class="card-title" href="/film/${encodeURIComponent(m.id)}">${esc(m.title)}</a><p class="small muted">${m.year} · ${esc(m.language)} · ${m.edition_type==='dubbed'?'Dubbed':'Original'}</p></article>`)}${search?musicSearchSection(search,catalog,esc):''}${!titles.length?'<p>No more matching titles. Change your search or language to explore more.</p>':''}<div class="public-pagination"><button data-prev ${page===0?'disabled':''}>Previous</button><span>Page ${page+1}</span><button data-next ${titles.length<24?'disabled':''}>Next</button><button class="primary" data-browse-more>Recommend more</button></div>`;
   results.querySelectorAll('[data-browse-review]').forEach(button=>button.onclick=()=>allowed?onManage(button.dataset.browseReview):signIn(button.dataset.browseReview));
   if(search)mountProfileSearch(results.querySelector('#browse-profile-results'),{db,query:search,esc});
   results.querySelector('[data-browse-more]').onclick=()=>{onInteraction('browse_impression',null,{title_ids:visibleTitles});visibleTitles.forEach(id=>seenTitles.add(id));recommendMode=true;search='';form.elements.title.value='';page=0;load();};
   results.querySelector('[data-prev]').onclick=()=>{page--;load();};results.querySelector('[data-next]').onclick=()=>{page++;load();};bindImages();
  }catch{if(current(n))results.innerHTML='<p role="alert">The catalog could not load. Please try searching again.</p>';}}
  const update=()=>{clearTimeout(timer);page=0;recommendMode=false;seenTitles.clear();search=form.elements.title.value.trim();language='';discoveryFilters={...globalFilters};if(search.length>=2){const ids=searchMovies(catalog,search,{language,titlesOnly:true}).slice(0,5).map(m=>m.id);if(ids.length)onInteraction('browse_search',null,{title_ids:ids});}load();};
  form.onsubmit=e=>{e.preventDefault();update();};form.elements.title.oninput=()=>{clearTimeout(timer);timer=setTimeout(update,250);};form.querySelectorAll('[data-discovery-filter]').forEach(select=>select.onchange=update);load();
 }
 async function film(){
  const n=++version;body.innerHTML='<p>Loading this story…</p>';
  try{
   let movie=catalog.find(m=>m.id===route.id);if(!movie&&db){movie=await loadTitleById(db,route.id);if(movie&&!catalog.some(m=>m.id===movie.id))catalog.push(movie);}
   if(movie)onTitle?.(movie);
   if(!current(n))return;if(!movie){body.innerHTML='<h1>This title is unavailable.</h1><a href="/browse">Search movies and shows</a>';return;}
   const preview=!canReviewTitle(movie);
   const playable=titleVideoList(movie).filter(v=>v.mode==='embed');
   const trailer=playable.find(v=>v.type==='Clip')||playable.find(v=>['Trailer','Teaser'].includes(v.type));
   document.title=`${movie.title} · Reviews | Rewatch`;
   const sourceProfile=sessionStorage.getItem('rewatch-source-profile');const backProfile=sourceProfile&&/^\/profile\/[a-z][a-z0-9_]{2,29}(?:\/[a-z]+)?$/.test(sourceProfile)?sourceProfile:'/login';
   body.innerHTML=`<div class="review-navigation">${user?'<a href="/browse">← Back to Browse Movies</a><a href="/home">Home</a>':`<a href="${backProfile}">← Back to profile</a>`}</div><section class="public-film film-showcase">${movie.backdrop||movie.poster?`<img class="film-showcase-backdrop" src="${esc(imageUrl(movie.backdrop||movie.poster))}" alt="">`:''}<div class="public-film-poster">${poster(movie)}${trailer?'<button class="film-preview-button" data-film-preview aria-label="Play scene preview" title="Play scene preview"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/></svg></button>':''}</div>${trailer?'<button class="scene-preview-trigger" data-scene-preview aria-label="Play 30-second scene preview" title="Play 30-second preview">▶ <span>Scene preview · 30 sec</span></button><div class="scene-inline-player" hidden></div>':''}<div class="film-showcase-copy"><div class="eyebrow">EXPLORE THIS STORY</div><h1>${esc(movie.title)}</h1>${preview?'':personalRating(library[movie.id]?.rating)}<p class="film-facts">${movie.runtime?movie.runtime+' min · ':''}${esc((movie.genres||[]).join(' / '))}</p><p>${esc(movie.language)} · ${esc(movie.release_date||movie.year||'Release date to be announced')}</p><div class="film-showcase-actions">${'<button class="film-your-take primary" data-public-write aria-label="Your Take" title="Your Take"><i data-lucide="popcorn" aria-hidden="true"></i><span>Your Take</span></button>'}</div></div></section><section class="film-about" id="about-the-movie"><h2>About the ${movie.kind==='tv'?'show':'movie'}</h2><p>${esc(movie.overview||'Plot details have not been announced yet.')}</p><p><strong>${movie.kind==='tv'?'Creator':'Director'}</strong> · ${esc(movie.director||'Not announced yet')}</p>${titleMetadata(movie,esc,{filmPage:true})}${movie.show_discovery_links?`<section class="film-discovery-links"><h3>Find something worth saving</h3><a href="https://music.youtube.com/search?q=${encodeURIComponent(movie.title+' soundtrack')}" target="_blank" rel="noopener noreferrer">Find the soundtrack ↗</a><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title+' cast interview')}" target="_blank" rel="noopener noreferrer">Find cast interviews ↗</a></section>`:''}</section>${movie.kind==='tv'?'<div id="public-episodes"></div>':''}<section class="next-films"><div class="eyebrow">BECAUSE YOU CHOSE ${esc(movie.title)}</div><h2>What to watch next</h2><p class="muted">Stories matched to this film and your taste.</p><div class="movie-grid"><p role="status">Finding your next story…</p></div></section><section class="public-reviews"><h2>Reviews</h2><p class="muted">Ratings and Reviews from the people who watched it.</p><div id="public-review-list" aria-live="polite"></div></section>`;
   const about=body.querySelector('.film-about'),music=about.querySelector('.film-music-table');
   if(music){const layout=document.createElement('div');layout.className='film-detail-columns';about.before(layout);layout.append(about,music);}
   const hasReview=!!String(library[movie.id]?.review||'').trim();
   if(user&&(!preview||hasReview)){
    const shareReview=document.createElement('button');shareReview.type='button';shareReview.className='film-share-review';shareReview.textContent='Share Review';about.querySelector('h2').after(shareReview);
    shareReview.onclick=()=>{if(!allowed){signIn(movie.id);return;}if(!hasReview){toast('Write and save your Review first, then share it.');onManage(movie.id);return;}onShare?.(movie.id);};
   }
   const clips=about.querySelector('.title-videos');
   const median=document.createElement('section');median.className='film-rating-median';median.innerHTML='<h3>Rewatch users’ rating median</h3><p role="status">Loading rating…</p>';if(clips)clips.before(median);else about.append(median);
   if(db)db.rpc('title_rating_median',{target_title:movie.id}).then(({data,error})=>{if(!median.isConnected)return;median.querySelector('p').textContent=error?'Rating unavailable.':data?.count?`${Number(data.median).toFixed(2)} / 5 · ${Number(data.count)} member${Number(data.count)===1?'':'s'}`:'No shared ratings yet.';});else median.querySelector('p').textContent='Rating unavailable.';

   {
    const take=document.createElement('button');take.type='button';take.dataset.publicWrite='';take.className='film-about-take';take.innerHTML='<i data-lucide="popcorn" aria-hidden="true"></i><span>Your Take</span>';
    if(clips)clips.before(take);else about.append(take);
   }
   if(!clips){const reviews=body.querySelector('.public-reviews');about.append(reviews);}
   const nextSection=body.querySelector('.next-films');if(nextSection)body.append(nextSection);
   createIcons();
   if(new URLSearchParams(location.search).get('section')==='about')requestAnimationFrame(()=>about.scrollIntoView({behavior:'smooth',block:'start'}));
   const playTrailer=short=>{
    if(!trailer)return;const dialog=document.createElement('dialog');dialog.className='film-trailer-dialog';
    dialog.innerHTML=`<button class="close" aria-label="Close trailer">×</button><h2>${esc(movie.title)} · ${short?'30-second preview':'Trailer'}</h2><iframe src="https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&playsinline=1&start=${trailer.start}${short?'&end='+(trailer.start+30):''}" title="${esc(movie.title)} trailer" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    document.body.append(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close();};dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();
   };
   body.querySelector('.film-showcase')?.addEventListener('click',event=>{if(matchMedia('(max-width:640px)').matches||event.target.closest('button,a,iframe,.public-film-poster,.scene-inline-player'))return;body.querySelector('[data-scene-preview]')?.click();});
   body.querySelector('[data-scene-preview]')?.addEventListener('click',()=>{
    if(!trailer)return;
    const stage=body.querySelector('.scene-inline-player'),hero=body.querySelector('.film-showcase');
    stage.innerHTML=`<button class="scene-preview-close" aria-label="Close scene preview">×</button><iframe src="https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&playsinline=1&start=${trailer.start}&end=${trailer.start+30}" title="${esc(movie.title)} · 30-second scene preview" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    stage.hidden=false;hero.classList.add('scene-playing');
    stage.querySelector('button').onclick=()=>{stage.replaceChildren();stage.hidden=true;hero.classList.remove('scene-playing');body.querySelector('[data-scene-preview]')?.focus();};
   });
   body.querySelector('[data-film-preview]')?.addEventListener('click',()=>playTrailer(true));
   body.querySelector('[data-film-trailer]')?.addEventListener('click',()=>playTrailer(false));
   if(!user||!allowed)body.querySelector('.next-films')?.remove();
   const nextGrid=body.querySelector('.next-films .movie-grid');
   const related=similarTitles(catalog,movie.id,library);
   if(nextGrid)Promise.resolve(onRecommend?onRecommend(catalog):catalog.filter(m=>isReleased(m))).then(ranked=>{
    if(!current(n)||!nextGrid.isConnected)return;
    const eligible=new Set(ranked.map(m=>m.id));
    const chosen=[],identities=new Set([movie.tmdb_id?`${movie.kind}:${movie.tmdb_id}`:movie.id]);
    for(const candidate of [...related.filter(m=>eligible.has(m.id)),...ranked]){
     const key=candidate.tmdb_id?`${candidate.kind}:${candidate.tmdb_id}`:candidate.id;
     if(identities.has(key)||!isReleased(candidate)||library[candidate.id]?.status==='never'||library[candidate.id]?.feed_hidden)continue;
     identities.add(key);chosen.push(candidate);if(chosen.length===6)break;
    }
    nextGrid.innerHTML=chosen.map(m=>`<article class="movie-card">${posterFrame(m,library[m.id],`<button class="poster" data-poster-take="${esc(m.id)}" aria-label="Your Take on ${esc(m.title)}">${poster(m)}</button>`,esc)}<a class="card-title" href="/film/${encodeURIComponent(m.id)}">${esc(m.title)}</a><p class="small muted">${esc(m.reason||m.reasons?.[0]||'Explore another released story')}</p></article>`).join('')||'<p>No eligible titles right now. Check back as the catalog grows.</p>';
    bindImages();createIcons();
   }).catch(()=>{if(current(n)&&nextGrid.isConnected)nextGrid.innerHTML='<p>Recommendations could not load. <a href="/browse">Explore Browse films</a></p>';});
   if(movie.kind==='tv')mountEpisodes(body.querySelector('#public-episodes'),{db,titleId:movie.id,esc});
   bindImages();body.querySelectorAll('[data-public-write]').forEach(b=>b.addEventListener('click',()=>allowed?onManage(movie.id):signIn(movie.id)));
   await reviews(movie.id);
  }catch{if(current(n))body.innerHTML='<h1>This page could not load.</h1><p>Please refresh and try again.</p><a href="/browse">Search the catalog</a>';}
 }
 async function reviews(id){
  const list=body.querySelector('#public-review-list');if(!list)return;list.innerHTML='<p>Loading Reviews…</p>';const n=version,reviewTicket=++reviewVersion;
  try{
   let rows,featured=null;if(db){const result=await listReviews(db,id,reviewPage);if(result.error)throw result.error;rows=result.data;
    if(route.review&&reviewPage===0){const r=await readPublicReview(db,id,route.review);if(r.error)throw r.error;featured=r.data;}
   }else{rows=localReviews().filter(r=>r.title_id===id);featured=rows.find(r=>r.id===route.review);}
   if(!current(n)||reviewTicket!==reviewVersion)return;const count=rows.length;if(featured)rows=[featured,...rows.filter(r=>r.id!==featured.id)];
   list.innerHTML=`${route.review&&reviewPage===0&&!featured?'<p class="muted">This shared Review is no longer available. You can still explore the title below.</p>':''}${rows.map(r=>`<article class="public-review ${r.id===route.review?'featured-review':''}"><div class="eyebrow">${r.id===route.review?'SHARED REVIEW':'REVIEW'}</div><h3>${r.rating?`${r.rating}/5 stars`:'Not rated'}</h3><div hidden class="public-meter" aria-label="Rewatch meter ${r.rewatch_meter} of 5">${[1,2,3,4,5].map(v=>`<span class="${v<=r.rewatch_meter?'filled':''}"></span>`).join('')}</div><p class="public-review-copy">${taggedReview(r.review,esc)}</p><p class="small muted"><span data-review-author="${esc(r.id)}">${r.author_username?`<a href="/profile/${encodeURIComponent(r.author_username)}">${esc(r.author_name)}</a>`:esc(r.author_name)}</span>${r.rating?` · ${r.rating}/5 ★`:''} · ${r.published_at?esc(new Date(r.published_at).toLocaleDateString()):'Rewatch member'}</p></article>`).join('')||'<div class="empty"><h3>No public Reviews yet.</h3><p>Be the first to say whether this story deserves another watch.</p></div>'}<div class="public-pagination"><button data-review-prev ${reviewPage===0?'disabled':''}>Previous Reviews</button><button data-review-next ${count<20?'disabled':''}>More Reviews</button></div>`;
   enrichReviewIdentities(list,db);list.querySelector('[data-review-prev]').onclick=()=>{reviewPage--;reviews(id);};list.querySelector('[data-review-next]').onclick=()=>{reviewPage++;reviews(id);};
  }catch{if(current(n))list.innerHTML='<p role="alert">Reviews could not load. Refresh to try again.</p>';}
 }
 if(route)film();else browse();
}
