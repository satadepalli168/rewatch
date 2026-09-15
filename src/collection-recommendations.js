import {languageChoices,languageLabel,languageKey} from './language-names.js';
import {matchesLanguageAccess,availableAudio} from './language-access.js';
import {recommendationActionLabel} from './discovery-presentation.js';
import {personalRating} from './rating.js';
import {hiddenTitleKeys,titleKey} from './recommendation-feedback.js';
import {imageUrl} from './catalog.js';
import {mountMusicDiscovery} from './music-discovery.js';
import {feedEligible} from './feed.js';
import {inJournal} from './journal.js';
import {recommend} from './recommend.js';
import {safeMomentUrl,normalizeMoment} from './taste.js';

const isFilmType=type=>['films','movies','shows'].includes(type);
export function collectionItems(catalog,library,type='films') {
 const films=catalog.filter(m=>inJournal(library[m.id]));
 if(isFilmType(type))return films.filter(m=>type==='films'||m.kind===(type==='shows'?'tv':'movie'));
 return films.flatMap(film=>(library[film.id].director_cuts||[]).filter(m=>!m.removed&&!m.catalog_unavailable&&m.type===(type==='songs'?'Song':'Album')).map(m=>({...m,id:`${film.id}:${m.id}`,filmId:film.id,filmTitle:film.title,poster:m.poster||film.poster,language:m.language||film.language,genres:m.tags||[]})));
}
export function collectionPicks(catalog,library,{type='films',search='',language='',mood='',seed='',excluded=[]}={}) {
 const items=collectionItems(catalog,library,type);
 const source=items.find(m=>m.id===seed);
 const eligible=items.filter(m=>m.id!==seed&&!m.do_not_recommend&&!excluded.includes(m.id)&&matchesLanguageAccess(m,language)&&[m.title,m.creator,m.filmTitle,...(m.cast||[])].filter(Boolean).join(' ').toLowerCase().includes(search.toLowerCase()));
 if(isFilmType(type)){
  const hidden=hiddenTitleKeys(catalog,library);
  const taste=source?{[source.id]:{rating:5}}:library;
  const ranked=recommend(catalog,{genre:'Any genre',language:language||'Any language',kind:'all',mood:mood||'Relaxed',company:'Alone'},taste,[],excluded);
  return ranked.filter(m=>!hidden.has(titleKey(m))&&eligible.some(e=>e.id===m.id)&&feedEligible(library[m.id])&&library[m.id]?.rewatch_meter!==1).map(m=>({...m,reasons:source?m.reasons.map(r=>r.replace('a story you loved','your selected film').replace('because you loved','because you chose')):m.reasons}));
 }
 const norm=s=>String(s||'').trim().toLowerCase();
 return eligible.map(m=>{
  const reasons=[];let score=0;
  if(source&&norm(source.creator)&&norm(source.creator)===norm(m.creator)){score+=5;reasons.push(`More from ${m.creator}`);}
  if(source&&(source.tags||[]).some(t=>(m.tags||[]).includes(t))){score+=3;reasons.push(`Shares the mood of ${source.title}`);}
  if(mood&&(m.tags||[]).some(t=>norm(t)===norm(mood))){score+=4;reasons.push(`Fits your ${mood.toLowerCase()} mood`);}
  if(m.starred){score+=2;reasons.push('A favorite from your collection');}
  return {...m,score,reasons:reasons.length?reasons:['Rediscover something you saved']};
 }).sort((a,b)=>b.score-a.score);
}

export function mountCollectionRecommendations(root,{catalog,library,save,esc,photo,detail,toast,rejectPick,initialType='movies',showTypeTabs=true}) {
 let type=initialType,search='',language='',mood='',seed='',seen=[],picked=null;
 const types=[['movies','Movies'],['shows','Shows'],['songs','Songs'],['albums','Albums']];
 const art=m=>isFilmType(type)?photo(m):m.poster?`<img src="${esc(imageUrl(m.poster))}" alt="${esc(m.title)} artwork" loading="lazy">`:`<div class="music-art"><span>${type==='songs'?'♪':'◎'}</span><small>${esc(m.creator||m.filmTitle)}</small></div>`;
 function render(){
  const items=collectionItems(catalog,library,type);
  const visible=items.filter(m=>matchesLanguageAccess(m,language)&&[m.title,m.creator,m.filmTitle,...(m.cast||[])].filter(Boolean).join(' ').toLowerCase().includes(search.toLowerCase()));
  root.innerHTML=`<section class="collection-discovery"><a class="collection-back" href="/library">← My collection</a><div class="collection-intro"><div><div class="eyebrow">ALREADY YOURS. WORTH ANOTHER MOMENT.</div><h1>Your next favorite.<br><em>In your collection.</em></h1><p>Rediscover a film, find the right song, or settle into an album. Start with what you’ve saved.</p></div><div class="collection-emblem" aria-hidden="true">↻</div></div>${showTypeTabs?`<div class="collection-kind" aria-label="Collection type">${types.map(([key,label])=>`<button data-collection-kind="${key}" aria-pressed="${type===key}">${label}<span>${collectionItems(catalog,library,key).length}</span></button>`).join('')}</div>`:''}<form class="collection-search"><label class="collection-query"><span>Search your ${isFilmType(type)?'films and shows':type}</span><input name="search" type="search" value="${esc(search)}" placeholder="${isFilmType(type)?'Title, actor, or creator…':'Title, artist, or film…'}"></label><label>Language<select name="language"><option value="">All languages</option>${languageChoices(items.map(m=>m.language)).map(languageLabel).map(l=>`<option ${l===language?'selected':''}>${esc(l)}</option>`).join('')}</select></label><label>Mood<select name="mood"><option value="">Any mood</option>${['Relaxed','Happy','Romantic','High energy','Alone','Recovery'].map(v=>`<option ${v===mood?'selected':''}>${v}</option>`).join('')}</select></label><button type="submit">Search</button></form><div class="collection-pick-bar"><div><strong>${seed?`Inspired by ${esc(items.find(m=>m.id===seed)?.title||'your selection')}`:'Let your collection surprise you'}</strong><p>${seed?'We’ll look for something related in your collection.':'Choose a starting point below, or let us choose for you.'}</p></div><button class="primary" data-pick ${items.length?'':'disabled'}>✦ Recommend ${isFilmType(type)?'something to watch':type==='songs'?'a song':'an album'}</button>${seed?'<button data-clear>Clear selection</button>':''}</div><div class="collection-result" aria-live="polite"></div><div class="section-heading"><h2>Your ${isFilmType(type)?'films & shows':type}</h2><span class="muted small">${visible.length} saved ${visible.length===1?'item':'items'}</span></div>${visible.length?`<div class="collection-grid">${visible.map(m=>`<article class="collection-choice ${seed===m.id?'is-selected':''}"><button class="${isFilmType(type)?'poster':'music-cover'}" data-seed="${esc(m.id)}" aria-label="Recommend from ${esc(m.title)}" aria-pressed="${seed===m.id}">${art(m)}<span class="collection-select">${seed===m.id?'✓ Selected':'Find my next pick'}</span></button>${isFilmType(type)?personalRating(library[m.id]?.rating):''}<h3>${esc(m.title)}</h3><p>${esc(isFilmType(type)?`${m.year||''} · ${m.language}`:m.creator||m.filmTitle)}</p>${isFilmType(type)?`<button class="quiet" data-manage-film="${esc(m.id)}">Manage collection &amp; recommendations</button>`:`<div class="music-item-actions"><button data-remove-music="${esc(m.id)}">Remove</button><button data-hide-music="${esc(m.id)}">${m.do_not_recommend?'Allow recommendations':'Do not recommend'}</button></div>`}</article>`).join('')}</div>`:`<div class="empty"><h2>${items.length?'No matches in your collection.':`Make room for your ${isFilmType(type)?'favorite stories':type}.`}</h2><p>${items.length?'Try another title or language.':isFilmType(type)?'Save a film or show to your journal, then come back for a recommendation.':'Add songs and albums below.'}</p>${isFilmType(type)?'<a class="primary" href="/home">Find a film to save →</a>':''}</div>`}${!isFilmType(type)?'<div id="new-music"></div>'+musicForm():''}</section>`;
  root.querySelectorAll('[data-collection-kind]').forEach(b=>b.onclick=()=>{type=b.dataset.collectionKind;search='';language='';seed='';seen=[];picked=null;render();});
  const form=root.querySelector('.collection-search');form.onsubmit=e=>{e.preventDefault();search=form.elements.search.value.trim();language=form.elements.language.value;mood=form.elements.mood.value;seen=[];picked=null;render();};
  root.querySelectorAll('[data-seed]').forEach(b=>b.onclick=()=>{seed=b.dataset.seed;seen=[];picked=null;render();});
  root.querySelector('[data-clear]')?.addEventListener('click',()=>{seed='';seen=[];picked=null;render();});
  root.querySelector('[data-pick]').onclick=()=>{
   picked=collectionPicks(catalog,library,{type,search,language,mood,seed,excluded:seen})[0]||null;
   showPick(true);
  };
  root.querySelectorAll('[data-manage-film]').forEach(b=>b.onclick=()=>detail(b.dataset.manageFilm));
  for(const [attribute,field] of [['data-remove-music','removed'],['data-hide-music','do_not_recommend']])root.querySelectorAll(`[${attribute}]`).forEach(b=>b.onclick=async()=>{b.disabled=true;try{const item=items.find(m=>m.id===b.getAttribute(attribute));await save(item.filmId,{director_cuts:library[item.filmId].director_cuts.map(m=>`${item.filmId}:${m.id}`===item.id?{...m,[field]:!item[field]}:m)});picked=null;seen=[];render();toast(field==='removed'?'Removed from your music collection.':'Music recommendation preference saved.');}catch(error){toast(error.message);b.disabled=false;}});
  const discovery=root.querySelector('#new-music');if(discovery)mountMusicDiscovery(discovery,{type,items,esc,onSave:m=>{const details=root.querySelector('.collection-add');details.open=true;const f=details.querySelector('form');f.dataset.masterMusicId=m.canonical_key?m.id:'';f.elements.title.value=m.title;f.elements.creator.value=m.creator||'';f.elements.url.value=m.url;f.elements.tags.value=m.genre||'';details.scrollIntoView({behavior:'smooth',block:'center'});f.elements.film.focus();toast('Choose the film to keep this music with, then save.');}});
  const music=root.querySelector('#collection-music-form');if(music)for(const key of ['title','creator','url'])music.elements[key].addEventListener('input',()=>{music.dataset.masterMusicId='';});if(music)music.onsubmit=async e=>{e.preventDefault();const button=e.submitter;button.disabled=true;try{
   const data=new FormData(music),id=data.get('film');
   const moment=normalizeMoment({master_music_id:music.dataset.masterMusicId,title:data.get('title'),creator:data.get('creator'),tags:data.get('tags'),url:data.get('url'),type:type==='songs'?'Song':'Album',starred:true},crypto.randomUUID());
   await save(id,{saved:true,journal_removed:false,director_cuts:[...(library[id]?.director_cuts||[]),moment]});toast(`${moment.type} saved to your collection.`);render();
  }catch(error){toast(error.message);button.disabled=false;}};
 }
 function musicForm(){return `<details class="collection-add"><summary>Add ${type==='songs'?'a song':'an album'} to your collection</summary><p class="muted small">Keep it with a film in your journal. Your artist and mood tags help choose what to revisit.</p><form id="collection-music-form"><label>Film / soundtrack<select name="film" required><option value="" disabled selected>Choose a film / soundtrack</option>${catalog.map(m=>`<option value="${esc(m.id)}">${esc(m.title)}</option>`).join('')}</select></label><label>${type==='songs'?'Song':'Album'} name<input name="title" required maxlength="160"></label><label>Artist / composer<input name="creator" maxlength="160"></label><label>Mood tags<input name="tags" placeholder="relaxed, romantic" maxlength="327"></label><label>Listening link (optional)<input name="url" type="url" placeholder="https://…"></label><button class="primary">Save ${type==='songs'?'song':'album'}</button></form></details>`;}
 function showPick(scroll=false){
  const result=root.querySelector('.collection-result');
  if(!picked){result.innerHTML='<div class="empty"><h2>No more matching picks.</h2><p>Try another mood, clear your selection, or add more to your collection.</p><button data-restart>Start again</button></div>';result.querySelector('button').onclick=()=>{seen=[];result.innerHTML='';};return;}
  seen.push(picked.id);
  let url='';try{url=safeMomentUrl(picked.url);}catch{}
  result.innerHTML=`<article class="collection-feature"><div class="collection-feature-art">${art(picked)}</div><div><div class="eyebrow">YOUR NEXT ${isFilmType(type)?'WATCH':'LISTEN'}</div><h2>${esc(picked.title)}</h2>${isFilmType(type)?personalRating(library[picked.id]?.rating):''}<p class="muted">${esc(picked.creator||picked.language||'')}</p><p>${esc(picked.reasons.slice(0,2).join(' · '))}</p><div class="collection-result-actions">${isFilmType(type)?`<button class="primary" data-open>${recommendationActionLabel(library[picked.id])}</button>`:url?`<a class="primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open saved listening link ↗</a>`:'<span class="muted small">No listening link saved.</span>'}<button data-another>Recommend another</button>${isFilmType(type)?'<button data-reject-pick>Not the right movie</button>':''}</div></div></article>`;
  result.querySelector('[data-open]')?.addEventListener('click',()=>detail(picked.id));
  result.querySelector('[data-reject-pick]')?.addEventListener('click',async e=>{e.currentTarget.disabled=true;try{await rejectPick(picked.id,'collection');root.querySelector('[data-pick]').click();}catch(error){toast(error.message);e.target.disabled=false;}});
  result.querySelector('[data-another]').onclick=()=>root.querySelector('[data-pick]').click();
  if(scroll)result.scrollIntoView({behavior:'smooth',block:'center'});
 }
 render();
}
