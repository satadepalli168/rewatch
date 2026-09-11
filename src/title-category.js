// Anime is a curated category, independent of Movie/Show and language editions.
export const isAnime=movie=>(movie.genres||[]).includes('Anime');
export const matchesTitleKind=(movie,kind)=>!kind||kind==='all'||(kind==='anime'?isAnime(movie):movie.kind===kind);
