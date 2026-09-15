import {languageLabel} from './language-names.js';
import {availableAudio} from './language-access.js';
import {videoMarkup,youtubeId,titleVideoList} from './title-videos.js';
import {musicCatalog} from '../backend/features/music/catalog.js';
export function titleMetadata(movie,esc,{filmPage=false}={}){
 const safe=url=>{try{const u=new URL(url);return u.protocol==='https:'?u.href:null;}catch{return null;}};
 const trailer=safe(movie.trailer_url),songs=musicCatalog.filter(m=>m.kind==='song'&&m.title_id===movie.id&&!m.deleted_at&&safe(m.url));
 const musicRows=[...songs.map(m=>({title:m.title,url:safe(m.url),type:'Song'})),...titleVideoList(movie).filter(v=>['Song','Background Score','Jukebox'].includes(v.type)).map(v=>({title:v.title,type:v.type,url:`https://www.youtube.com/watch?v=${v.key}&t=${v.start}s`}))];
 const links=musicRows.length?`<aside class="film-music-table"><h3>Music collection</h3><table><thead><tr><th>Title</th><th>Type</th><th>Listen</th></tr></thead><tbody>${musicRows.map(m=>`<tr><td>${esc(m.title)}</td><td>${esc(m.type)}</td><td><a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer" aria-label="Listen to ${esc(m.title)}">▶</a></td></tr>`).join('')}</tbody></table></aside>`:'';


 const raw=movie.release_date;
 const date=raw&&/^\d{4}-\d{2}-\d{2}$/.test(raw)&&!Number.isNaN(Date.parse(raw))?new Intl.DateTimeFormat('en',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(raw)):movie.year?`${movie.year} · Exact date unavailable`:'Not available';
 return `<dl class="title-metadata"><div><dt>Original language</dt><dd>${esc(movie.original_language|| (movie.edition_type==='dubbed'?'Unknown':movie.language)||'Unknown')}</dd></div><div><dt>Available languages</dt><dd>${esc(availableAudio(movie).map(languageLabel).join(' · ')||'Unknown')}</dd></div><div><dt>Genres</dt><dd>${esc((movie.genres||[]).join(' · ')||'Not available')}</dd></div><div><dt>Cast</dt><dd>${esc((movie.cast||[]).join(', ')||'Not available')}</dd></div><div><dt>${movie.kind==='tv'?'First aired':'Release date'}</dt><dd>${esc(date)}</dd></div>${[['music_directors','Music directors'],['producers','Producers'],['studios','Studios'],['editors','Editors']].filter(([key])=>movie[key]?.length).map(([key,label])=>`<div><dt>${label}</dt><dd>${esc(movie[key].join(', '))}</dd></div>`).join('')}</dl>${links}${videoMarkup(movie,esc,{excludeTrailers:filmPage,excludeMusic:true})}`;
}
