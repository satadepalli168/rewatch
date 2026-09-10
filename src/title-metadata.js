import {videoMarkup,youtubeId} from './title-videos.js';
import {musicCatalog} from '../backend/features/music/catalog.js';
export function titleMetadata(movie,esc){
 const safe=url=>{try{const u=new URL(url);return u.protocol==='https:'?u.href:null;}catch{return null;}};
 const trailer=safe(movie.trailer_url),songs=musicCatalog.filter(m=>m.kind==='song'&&m.title_id===movie.id&&!m.deleted_at&&safe(m.url));
 const links=`${trailer&&!youtubeId(trailer)?`<p><a href="${esc(trailer)}" target="_blank" rel="noopener noreferrer">Watch trailer ↗</a></p>`:''}${songs.length?`<section class="film-song-links"><h3>Songs</h3>${songs.map(m=>`<p><a href="${esc(safe(m.url))}" target="_blank" rel="noopener noreferrer">${esc(m.title)} ↗</a></p>`).join('')}</section>`:''}`;

 const raw=movie.release_date;
 const date=raw&&/^\d{4}-\d{2}-\d{2}$/.test(raw)&&!Number.isNaN(Date.parse(raw))?new Intl.DateTimeFormat('en',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(raw)):movie.year?`${movie.year} · Exact date unavailable`:'Not available';
 return `<dl class="title-metadata"><div><dt>Genres</dt><dd>${esc((movie.genres||[]).join(' · ')||'Not available')}</dd></div><div><dt>Cast</dt><dd>${esc((movie.cast||[]).join(', ')||'Not available')}</dd></div><div><dt>${movie.kind==='tv'?'First aired':'Release date'}</dt><dd>${esc(date)}</dd></div></dl>${links}${videoMarkup(movie,esc)}`;
}
