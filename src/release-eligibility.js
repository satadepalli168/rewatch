// Future or undated current-year titles stay out of consumer discovery.
export function isReleased(movie,now=new Date()){
 const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 const dates=[movie.premiere_date,movie.release_date].filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d||''));
 if(dates.length)return dates.sort()[0]<=today;
 return Number(movie.year)>1800&&Number(movie.year)<now.getFullYear();
}
