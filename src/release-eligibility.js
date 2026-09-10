import {upcomingHighlights} from './upcoming-highlights.js';
// Future or undated current-year titles stay out of consumer discovery.
export function isReleased(movie,now=new Date()){
 if(movie.push_to_announcement&&!movie.release_date&&!movie.premiere_date)return false;
 if(!movie.release_date&&!movie.premiere_date&&upcomingHighlights.some(m=>m.id===movie.id&&!m.release_date))return false;
 if(movie.visibility==='private'||movie.deleted_at)return false;
 const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 const dates=[movie.premiere_date,movie.release_date].filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d||''));
 if(dates.length)return dates.sort()[0]<=today;
 return Number(movie.year)>1800&&Number(movie.year)<now.getFullYear();
}

export function canReviewTitle(movie,now=new Date()){return !!movie&&!movie.deleted_at&&movie.visibility!=='private'&&(movie.review_enabled===true||isReleased(movie,now));}
