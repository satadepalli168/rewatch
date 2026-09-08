export function titleMetadata(movie,esc){
 const raw=movie.release_date;
 const date=raw&&/^\d{4}-\d{2}-\d{2}$/.test(raw)&&!Number.isNaN(Date.parse(raw))?new Intl.DateTimeFormat('en',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(raw)):movie.year?`${movie.year} · Exact date unavailable`:'Not available';
 return `<dl class="title-metadata"><div><dt>Genres</dt><dd>${esc((movie.genres||[]).join(' · ')||'Not available')}</dd></div><div><dt>Cast</dt><dd>${esc((movie.cast||[]).join(', ')||'Not available')}</dd></div><div><dt>${movie.kind==='tv'?'First aired':'Release date'}</dt><dd>${esc(date)}</dd></div></dl>`;
}
