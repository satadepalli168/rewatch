// Netclicks-inspired TF-IDF similarity, using complete names rather than word
// fragments so actors who share a first name are not treated as the same person.
const indexes = new WeakMap();
const normalize = value => typeof value === 'string' ? value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ') : '';
function features(movie) {
 const result = new Map();
 for (const [field, values, weight] of [
  ['genre', movie.genres || [], 1],
  ['cast', movie.cast || [], 1.5],
  ['director', [movie.director], 2],
  ['music', movie.music_creators || [], 1.5],
 ]) for (const value of values) {
  const name = normalize(value);
  if (name && !['unknown', 'n/a', 'nan', 'null'].includes(name)) result.set(`${field}:${name}`, weight);
 }
 return result;
}
function indexFor(catalog) {
 if (indexes.has(catalog)) return indexes.get(catalog);
 const documents = catalog.map(features), frequency = new Map();
 for (const document of documents) for (const term of document.keys()) frequency.set(term, (frequency.get(term) || 0) + 1);
 const vectors = new Map(catalog.map((movie, i) => {
  const vector = new Map(); let length = 0;
  for (const [term, weight] of documents[i]) {
   const value = weight * (Math.log((1 + catalog.length) / (1 + frequency.get(term))) + 1);
   vector.set(term, value); length += value * value;
  }
  if (length) for (const [term, value] of vector) vector.set(term, value / Math.sqrt(length));
  return [movie.id, vector];
 }));
 indexes.set(catalog, vectors);
 return vectors;
}
const isFavorite = entry => entry && (entry.rewatch_meter >= 4 || (!entry.rewatch_meter && (entry.rewatch || entry.rating >= 4)));

// Build once per recommendation request. Sparse vectors avoid Netclicks'
// quadratic all-movies similarity matrix; the catalog index is reused.
export function contentTaste(catalog, library) {
 const favorites = catalog.filter(movie => {const e=library[movie.id];return e?.status!=='never'&&!e?.feed_hidden&&(isFavorite(e)||((e?.interested||(!e?.journal_removed&&(e?.saved||['watched','watching','watchlist'].includes(e?.status))))&&!e.rewatch_meter&&(e.rating==null||e.rating===0||e.rating>=4)));});
 if (!favorites.length) return () => null;
 const vectors = indexFor(catalog);
 return movie => {
  const vector = vectors.get(movie.id);
  if (!vector?.size) return null;
  let best = null;
  for (const favorite of favorites) {
   // Another language edition of the same work isn't evidence of new taste.
   if (favorite.id === movie.id || (movie.tmdb_id && movie.tmdb_id === favorite.tmdb_id && movie.kind === favorite.kind)) continue;
   let similarity = 0;
   const other = vectors.get(favorite.id);
   for (const [term, value] of vector) similarity += value * (other.get(term) || 0);
   const interestedOnly=!isFavorite(library[favorite.id]);const score=similarity*(interestedOnly?(library[favorite.id]?.interested?4:2):6);if (similarity <= 0 || (best && score <= best.score)) continue;
   const director = normalize(movie.director);
   const sameDirector = director && vector.has(`director:${director}`) && other.has(`director:${director}`);
   const sharedCast = (movie.cast || []).find(name => other.has(`cast:${normalize(name)}`) && vector.has(`cast:${normalize(name)}`));
   const reason = sameDirector ? `More from ${movie.director}, because you loved ${favorite.title}`
    : sharedCast ? `Shares cast with ${favorite.title}: ${sharedCast}`
    : `Shares genres with ${favorite.title}, a story you loved`;
   best = {similarity, score: Math.min(6,score), reason:interestedOnly?(library[favorite.id]?.interested?`Because you’re interested in ${favorite.title}`:`Related to ${favorite.title} in your collection`):reason};
  }
  return best;
 };
}
