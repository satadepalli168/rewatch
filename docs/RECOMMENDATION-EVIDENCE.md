# Recommendation upgrade evidence

Rewatch uses one recommendation strategy. Candidate retrieval, scoring and reranking are stages of the same request; Swipe, Home and recommendation popups do not maintain separate taste models.

## Live request path

1. **Eligibility and retrieval:** language access, release date, title type, streaming region, runtime, hidden titles, status and recent exposure constraints create the candidate pool. The client keeps a ready queue and retrieves another keyset-paginated catalog batch while the member swipes.
2. **Baseline scoring:** Bayesian-smoothed catalog quality and content similarity provide controls that can be reproduced offline.
3. **Personal ranking:** ratings, Interested, journal, rewatch, genres, language, cast, director, songs, mood and session context contribute to the shared score.
4. **Reranking:** recent impressions and explicit skips are suppressed. The head of the list is diversified across genres, lead cast, directors and collections.
5. **Explanation:** the UI displays reasons produced from the same features used by the ranker. It does not ask an LLM to invent reasons.

## Signal contract

`private.recommendation_signals` is the normalized evidence store. The browser writes through `public.record_recommendation_signal`; the function binds the row to `auth.uid()` and accepts only allowlisted context keys.

| Signal | Definition | Value |
| --- | --- | --- |
| request | A completed ranking request | latency and cache metadata |
| impression | A Swipe card became active | rank position when available |
| swipe_interested | Member selected Interested | 1 |
| swipe_not_interested | Member selected Not interested | 0 |
| watchlist | Status changed to Want to watch | 1 |
| rewatch | Rewatch was selected or a meter was saved | meter when present |
| rating | A rating above zero was saved | 0.25–5.00 |
| skip | “Not the right movie” | 1 |
| dwell | Active-card time before the next action | milliseconds, capped at 30 minutes |
| follow | A profile follow changed | no profile identity in context |
| share | A review/profile was shared | no shared text in context |
| session_mood | A request used an explicit mood | mood allowlist only |

Signals expire after 180 days. Reviews, journal notes, email addresses, comments, search text and Moment text are excluded. The purge function is designed for a daily scheduled database job. Product data such as a saved rating stays in the member’s journal under the member’s normal deletion controls; retention here applies to recommendation telemetry.

## Offline evaluation gates

Every candidate model must be compared with `popularity-v1` and `content-v1` using the same time-based split. Training uses events strictly before the cutoff; labels after the cutoff are evaluation only.

- **Recall@K:** fraction of held-out positive titles retrieved.
- **NDCG@K:** ranking quality with graded relevance from rating, save and rewatch outcomes.
- **MAP@K:** precision across held-out positives.
- **Intra-list diversity:** average genre Jaccard distance among the first K titles.
- **Cold-start coverage:** unique eligible titles returned when no personal history exists.
- **Constraints:** 100% language, availability, suppression and release-date satisfaction is required.

Retrieval `two-tower-v1` remains in shadow until versioned 64-dimensional user and item embeddings are populated and its ANN HNSW retrieval beats both baselines at acceptable p95 latency. `ranker-v1` cannot activate until a feature timestamp audit shows no future leakage and NDCG/MAP improve on a fixed dataset. Feature importance must be reviewed for overdependence on popularity, language or a single creator.

## Online experimentation

Stable account-level assignment compares an active control with one treatment. The primary product outcomes are Interested CTR, watchlist save rate, rewatch-mark rate and completed recommendation sessions. Session depth and retention are secondary. Guardrails are latency, errors, language/availability violations, hide/skip rate and catalog concentration. Admin previews and internal QA sessions are excluded.

No “uplift” is displayed until minimum sample and duration gates are met. A treatment can be promoted only when the metric snapshot, model config and rollback version are stored together.

## Generative mood layer

The proposed mood parser converts a natural-language request into the existing structured fields: mood, genre, language, company, runtime, region and service. It cannot select titles or bypass constraints. Its evaluation set must cover multilingual phrasing, negation, ambiguous requests and unsupported constraints. Activation requires intent-field accuracy, valid tool-call accuracy and explanations grounded only in catalog and ranking features.

## Production evidence and incident example

The Admin → Recommendations page reports 30-day signals, conversion rates, p95 request latency and cache hit rate. Production monitoring should also export p50/p95/p99, cost per request, queue depth, error rate and model version. Rollback means changing the active model pointer to the stored baseline; journal data is unaffected.

Example incident: p95 retrieval rises after an ANN rebuild. Alert on the latency guardrail, stop treatment assignment, switch retrieval to `content-v1`, retain request IDs for comparison, rebuild the index in shadow, and publish a postmortem with impact window, affected sessions, detection delay, root cause, rollback time and prevention work.
