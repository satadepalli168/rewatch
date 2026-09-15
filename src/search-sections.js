import {musicCatalog} from '../backend/features/music/catalog.js';
import {safeMomentUrl} from './taste.js';
export function titleSearchSections(titles,render){
 return [['Movies',titles.filter(m=>m.kind!=='tv')],['Shows',titles.filter(m=>m.kind==='tv')]].map(([label,rows])=>`<section><h2>${label}</h2><div class="movie-grid">${rows.map(render).join('')||'<p>No matching titles.</p>'}</div></section>`).join('');
}
export function musicSearchSection(query,catalog,esc){
 const ids=new Set(catalog.map(m=>m.id)),q=query.trim().toLowerCase();
 const rows=musicCatalog.filter(m=>ids.has(m.title_id)&&[m.title,m.creator].join(' ').toLowerCase().includes(q)).slice(0,24);
 return `<section><h2>Music</h2><div class="music-records">${rows.map(m=>{const url=safeMomentUrl(m.youtube_url||m.url);return `<article><h3>${esc(m.title)}</h3><p>${esc(m.creator||'')}</p>${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Listen</a>`:''}</article>`;}).join('')||'<p>No matching music.</p>'}</div></section>`;
}
