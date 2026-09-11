import {videoMarkup,youtubeId,titleVideoList} from './title-videos.js';
import {musicCatalog} from '../backend/features/music/catalog.js';

export function titleMetadata(movie,esc,{filmPage=false}={}){
 const safe=url=>{try{const u=new URL(url);return u.protocol==='https:'?u.href:null;}catch{return null;}};
 const trailer=safe(movie.trailer_url);
 const catalogSongs=musicCatalog.filter(m=>m.kind==='song'&&m.title_id===movie.id&&!m.deleted_at&&safe(m.url));
 const mediaSongs=[
  ...catalogSongs.map(m=>({title:m.title,url:safe(m.url),type:'Song'})),
  ...titleVideoList(movie).filter(v=>['Song','Background Score','Jukebox'].includes(v.type)).map(v=>({title:v.title,type:v.type,url:`https://www.youtube.com/watch?v=${v.key}`}))
 ];
 const musicBlock=filmPage
  ?(mediaSongs.length?`<aside class="film-music-table"><h3>Music collection</h3><table><thead><tr><th>Title</th><th>Type</th><th>Listen</th></tr></thead><tbody>${mediaSongs.map(m=>`<tr><td>${esc(m.title)}</td><td>${esc(m.type)}</td><td><a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer" aria-label="Listen to ${esc(m.title)}">▶</a></td></tr>`).join('')}</tbody></table></aside>`:'')
  :`${trailer&&!youtubeId(trailer)?`<p><a href="${esc(trailer)}" target="_blank" rel="noopener noreferrer">Watch trailer ↗</a></p>`:''}${catalogSongs.length?`<section class="film-song-links"><h3>Songs</h3><div class="film-song-list">${catalogSongs.map(m=>`<a class="film-song-link" href="${esc(safe(m.url))}" target="_blank" rel="noopener noreferrer">${esc(m.title)} <span aria-hidden="true">↗</span></a>`).join('')}</div></section>`:''}`;
 const raw=movie.release_date;
 const date=raw&&/^\d{4}-\d{2}-\d{2}$/.test(raw)&&!Number.isNaN(Date.parse(raw))?new Intl.DateTimeFormat('en',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(raw)):movie.year?`${movie.year} · Exact date unavailable`:'Not available';
 return `<dl class="title-metadata"><div><dt>Genres</dt><dd>${esc((movie.genres||[]).join(' · ')||'Not available')}</dd></div><div><dt>Cast</dt><dd>${esc((movie.cast||[]).join(', ')||'Not available')}</dd></div><div><dt>${movie.kind==='tv'?'First aired':'Release date'}</dt><dd>${esc(date)}</dd></div></dl>${musicBlock}${videoMarkup(movie,esc,{excludeTrailers:filmPage,excludeMusic:filmPage})}`;
}
