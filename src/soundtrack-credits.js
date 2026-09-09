export function attachSoundtrackCredits(catalog,music=[]){
 const credits=new Map();for(const record of music){if(!record.title_id||record.deleted_at)continue;const names=record.creator?.split(/,\s*|\s+&\s+/).map(x=>x.trim()).filter(Boolean)||[];credits.set(record.title_id,[...new Set([...(credits.get(record.title_id)||[]),...names])]);}
 return catalog.map(movie=>({...movie,music_creators:credits.get(movie.id)||[]}));
}
