import {musicCatalog} from '../backend/features/music/catalog.js';
import {safeMomentUrl} from './taste.js';
export function mountMusicDiscovery(root,{type,items,esc,onSave}){
 let version=0;
 const artists=[...new Set(items.map(m=>m.creator).filter(Boolean))].slice(0,6);
 root.innerHTML=`<section class="music-discovery"><div class="eyebrow">BEYOND YOUR COLLECTION</div><h2>Find your next ${type==='songs'?'song':'album'}.</h2><p class="muted">Explore the iTunes catalog by artist or title. ${artists.length?'Start with an artist you’ve saved.':'Enter an artist you love to get started.'}</p><form class="music-discovery-search"><label>Artist or title<input name="q" type="search" minlength="2" maxlength="160" required placeholder="Try A. R. Rahman…"></label><button class="primary">Discover new ${type}</button></form>${artists.length?`<div class="music-artist-chips">${artists.map(a=>`<button data-artist="${esc(a)}">More from ${esc(a)}</button>`).join('')}</div>`:''}<div class="music-new-results" aria-live="polite"></div><p class="small muted">Catalog results from iTunes · availability varies by region.</p></section>`;
 const master=musicCatalog.filter(m=>m.kind===(type==='songs'?'song':'album'));const shelf=document.createElement('div');shelf.className='music-master-shelf';shelf.innerHTML=`<h3>From the shared music catalog</h3>${master.length?master.slice(0,24).map((m,i)=>`<button type="button" data-master="${i}">${esc(m.title)} · ${esc(m.creator)}</button>`).join(''):'<p class="muted">No master records yet. Save a discovery or add music in Admin.</p>'}`;root.append(shelf);shelf.querySelectorAll('[data-master]').forEach(b=>b.onclick=()=>onSave(master[Number(b.dataset.master)]));
 const form=root.querySelector('form'),results=root.querySelector('.music-new-results');
 form.onsubmit=async e=>{e.preventDefault();const n=++version;const q=form.elements.q.value.trim();results.innerHTML='<p>Finding new music…</p>';try{
  const response=await fetch(`/api/music?${new URLSearchParams({q,type})}`);const data=await response.json();if(!response.ok)throw new Error(data.error||'Music search could not load.');
  if(n!==version||!root.isConnected)return;
  const known=new Set(items.map(m=>`${m.title}|${m.creator}`.toLowerCase()));
  const shared=musicCatalog.filter(m=>m.kind===(type==='songs'?'song':'album')&&`${m.title} ${m.creator}`.toLowerCase().includes(q.toLowerCase()));const merged=[...shared,...data.items.filter(m=>!shared.some(s=>s.url===m.url))];
  const fresh=merged.filter(m=>!known.has(`${m.title}|${m.creator}`.toLowerCase()));
  results.innerHTML=fresh.length?`<div class="music-new-grid">${fresh.map((m,i)=>`<article><span class="moment-type">${type==='songs'?'SONG':'ALBUM'}</span><h3>${esc(m.title)}</h3><p>${esc(m.creator)}</p><p class="small muted">${esc(m.genre||'Music')} · Matches “${esc(q)}”</p><a href="${esc(safeMomentUrl(m.url))}" target="_blank" rel="noopener noreferrer">Listen on iTunes ↗</a><button data-add="${i}">Add to collection</button></article>`).join('')}</div>`:'<p>No new matches. Try another artist or title.</p>';
  results.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>onSave(fresh[Number(b.dataset.add)]));
 }catch(error){if(n===version&&root.isConnected)results.innerHTML=`<p role="alert">${esc(error.message)}</p>`;}};
 root.querySelectorAll('[data-artist]').forEach(b=>b.onclick=()=>{form.elements.q.value=b.dataset.artist;form.requestSubmit();});
}
