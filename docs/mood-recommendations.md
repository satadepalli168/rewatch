# Mood and context recommendations

This extends the existing recommender; it does not train a new external model. Feedback, Browse activity, collections, ratings, rewatches, and starred music continue to contribute through the existing engine.

`src/recommendation/config.js` holds the normalized component weights: personal taste 38%, mood 18%, genre affinity 14%, context 8%, quality 10%, discovery 7%, and diversity 5%. Explicit library signals keep priority over mood: rewatch, Interested, saved collection, then similarity and songs. “Not the right recommendation” applies a global taste correction. With little history, some personal-taste weight transfers to mood; it returns as meaningful history grows. Quality uses a personal rating, supported catalog vote metadata, or a neutral fallback.

`moods.js` defines eight primary and sixteen secondary moods. These are soft preferences. Familiarity supports Comfort Watch and Nostalgic; novelty supports Curious. Runtime preferences and overview keywords only contribute when those fields exist. No tone, certification, or suitability facts are invented.

`taste-profile.js` derives bounded affinities and caches alongside existing feedback models. Changes to ratings, status, saved state, feedback, and moments invalidate the taste cache. `scoring.js` combines the scores and applies a small diversity adjustment among the best candidates. Recent impressions are deprioritized; a recent verified watch timestamp also reduces discovery value when available.

Release eligibility, exclusions, explicit genre/language/type/runtime, and verified regional streaming availability remain hard constraints. Sparse results stay sparse and the UI suggests broadening selected filters. Family context is a genre signal, not a safety guarantee.

Scores and confidence remain internal; developer builds expose component diagnostics. Production cards show up to two reasons. No external API is called per card by these modules.

Validation: `node --test` includes mood ranking, cold and rich histories, negative ratings, familiarity versus novelty, strict streaming/runtime constraints, and scarce results. Use the project's bundled Node runtime if the system Node is too old.
