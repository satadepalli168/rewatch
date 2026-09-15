import {SIGNAL_PRIORITY as P} from './recommendation/config.js';
// Netclicks-inspired TF-IDF similarity, using complete names rather than word
// fragments so actors who share a first name are not treated as the same person.
const indexes = new WeakMap();
const normalize = value => typeof value === 'string' ? value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ') : '';
function features(movie) {
 const result = new Map();
 for (const [field, values, weight] of [
  ['genre', movie.genres || [], 1],
  ['language', movie.language ? [movie.language] : [], 1.25],
  ['cast', movie.cast || [], 1.5],
  ['director', [movie.director], 2],
  ['music', [...(movie.music_directors||[]),...(movie.music_creators||[])], 1.5],
  ['producer',movie.producers||[],.6],
  ['studio',movie.studios||[],.35],
  ['editor',movie.editors||[],.6],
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
const seedKind = entry => isFavorite(entry) ? 'rewatch' : entry?.interested ? 'interested' : 'saved';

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
   let similarity = 0, substantive = false;
   const other = vectors.get(favorite.id);
   // Language alone is supporting context, not enough to seed a recommendation.
   for (const [term, value] of vector) {
    const shared = other.get(term) || 0;
    if (!shared) continue;
    similarity += value * shared;
    if (!term.startsWith('language:')) substantive = true;
   }
   if (similarity <= 0 || !substantive) continue;
   const entry = library[favorite.id] || {};
   const kind = seedKind(entry);
   const multiplier = kind==='rewatch'?P.contentRewatchMultiplier:kind==='interested'?P.contentInterestedMultiplier:P.contentSavedMultiplier;
   const cap = kind==='rewatch'?P.contentRewatchCap:kind==='interested'?P.contentInterestedCap:P.contentSavedCap;
   const score = Math.min(cap, similarity * multiplier);
   const rank = kind==='rewatch'?3:kind==='interested'?2:1;
   if (best && (score < best.score || score===best.score && (rank < best.rank || rank===best.rank && similarity<=best.similarity))) continue;
   const director = normalize(movie.director);
   const sameDirector = director && vector.has(`director:${director}`) && other.has(`director:${director}`);
   const sharedCast = (movie.cast || []).find(name => other.has(`cast:${normalize(name)}`) && vector.has(`cast:${normalize(name)}`));
   const sameLanguage = movie.language && normalize(movie.language)===normalize(favorite.language);
   const reason = kind==='interested'?`Because you’re interested in ${favorite.title}`
    : kind==='saved'?`Related to ${favorite.title} in your collection`
    : sameDirector ? `More from ${movie.director}, because you loved ${favorite.title}`
    : sharedCast ? `Shares cast with ${favorite.title}: ${sharedCast}`
    : sameLanguage ? `Same language as ${favorite.title}, a story you loved`
    : `Shares genres with ${favorite.title}, a story you loved`;
   best = {similarity, score, reason, seed:kind, rank};
  }
  return best && {similarity:best.similarity, score:best.score, reason:best.reason, seed:best.seed};
 };
}
