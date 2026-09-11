# Content-based recommendations

Rewatch adapts Netclicks' TF-IDF and cosine similarity idea to the existing JavaScript recommendation pipeline. It uses the active Rewatch catalog's cast, director, and genres; no Python service, TensorFlow model, or legacy CSV import is required.

Signal priority (highest → lowest): rewatch favorites → Interested swipes → saved collection → similar genre / language / cast / director → starred song favorites → other interactions (Browse, mood/context).

Films marked 4–5 on the rewatch meter are taste seeds. For entries without a meter, rewatch favorites and ratings of at least four stars also qualify. An explicit lower meter overrides those legacy signals. Saving to the journal alone does not imply liking a film.

Features preserve full person names and distinguish cast from directors. Each document contains unique features, weighted by field (genre 1, language 1.25, cast 1.5, director 2, music 1.25) and smoothed inverse document frequency. L2-normalized sparse vectors are compared by cosine similarity. The strongest matching favorite adds up to six points and a concrete explanation. Scores do not accumulate with the size of someone's library. The same title and alternate language editions of the same TMDB work cannot match themselves.

“Not the right recommendation” permanently hides that title and demotes similar titles across every mood (genre, cast, director, and language), so the whole taste model corrects—not only the mood you were in. Helpful (“right”) feedback remains mood-scoped.

This replaces the old flat three-point genre-overlap bonus. Mood, starred moments, journal boosts, feedback, and all existing eligibility filters still apply. Without favorites, rankings are unchanged. Home, swipe recommendations, and recommendation popups already use the shared ranking function and receive the new signal automatically.

The catalog index is cached by array identity; catalog updates should replace the array rather than mutate metadata in place. Taste is rebuilt for every request so preference changes take effect immediately. No dense all-pairs similarity matrix is allocated.

These weights are initial heuristics, not a trained model or evidence of measured recommendation-quality gains. Missing cast/director information reduces specificity. Validate real-world usefulness with helpful/skip feedback before tuning weights. Starred-moment matching remains its separate existing signal.

Validation: tests/content-similarity.test.js covers ranking, reasons, whole-name normalization, missing metadata, preference changes, cold start, hard filters, cooldowns, alternate editions, and bounded influence.

## Collection discovery

The signed-in My collection page links to `#collection-recommend`. Film picks are restricted to active journal entries and respect hidden titles, rewatch exclusions, and postponement. Users can select a film as a starting point, filter their saved collection, and request another pick.

Songs and albums are stored as Director's Cut entries under a film in the existing library JSON. Album is now an accepted moment type. Saved music ranks by artist, mood tags, and favorites; removed and blocked music are excluded from picks. New music search uses `/api/music`, a fixed-host iTunes Search API proxy with validated query/type, a ten-second timeout, and five-minute response cache. It returns catalog matches (not a trained music recommendation model). Users choose the film/soundtrack before saving a discovery. Only search text is sent to iTunes; journal notes and account data are not sent. Playback opens the provider link; there is no inline audio player.

The collection membership toggle soft-removes entries, retaining ratings and notes. “Do not recommend” independently toggles the existing feed-hidden flag and can be reversed. Logged-out collection routes show login. Explicit shared film/review URLs retain the public review experience.
