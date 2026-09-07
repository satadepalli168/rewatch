# Catalog updates

The Admin database console supports manual, source-attributed catalog edits and poster uploads. The existing TMDB importer supports Telugu-original films from 2010 onward, but the full import still requires a TMDB read token. Current database contents are 12 starter titles, not a complete movie/show catalog.

Google AI Studio is useful for free experiments. Do not assume that free Gemini inference includes automated live Google Search grounding. Current API pricing lists Search grounding separately, with availability and allowances depending on model and paid tier: https://ai.google.dev/gemini-api/docs/pricing . Grounding reference: https://ai.google.dev/gemini-api/docs/google-search . Checked 2026-09-07.

Proposed enrichment flow (not enabled): TMDB supplies stable movie/show identifiers and core metadata; Gemini generates source-backed draft additions for interviews, music, and other context; Admin reviews a field-level diff before publishing. Record source URLs, retrieval time, country for streaming availability, and import status. Do not let a generated answer silently overwrite manual corrections or present missing information as verified. Keep Gemini credentials server-side and set request/budget limits. Neither a Gemini API key nor a paid search service is configured in this app.
