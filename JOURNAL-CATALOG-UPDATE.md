# Journal, recommendations, and catalog update

All saves now appear in My journal. Existing saved-only and status-only entries are included. The old #saved route opens the journal. Remove from my journal is reversible through Removed entries and preserves reviews, Storyboards, starred moments, and feed exclusions. Apply database/journal-removal.sql.

Saving the journal form or saving from search opens an in-app recommendation. Find my movie also opens the recommendation dialog. Swipe saves advance the card, keeping the swipe flow uninterrupted. Movie details and regional subscription/free provider names are displayed inside Rewatch. Soundtrack and interview links remain explicit external links.

Swipe uses a poster card with Not for me, Later, Save to journal, and Rate/review controls. Existing 7-day later and 24-hour saved cooldowns still apply.

Admin shows poster thumbnails and previews stored poster URLs and newly chosen uploads. Language editions have original language, edition language, Original/Dubbed, and a verification source URL for dubbed versions. Apply database/language-editions.sql.

The initial catalog batch fetched two popularity pages of movies and one of shows per original language (Telugu, Hindi, English, Tamil, Malayalam, Kannada), released since 2000, plus refreshed starter titles. This is a bounded batch, not every title on each platform. It fetched 370 titles with no failures. RRR Hindi was separately verified at https://www.netflix.com/title/81476453 and added as a dubbed edition alongside Telugu. The database totals 371 entries and 362 posters. Missing artwork is left unknown. TMDB spoken-language metadata is kept separate from verified audio editions; dubbing completeness is not claimed. Streaming data covers India and the United States; dubbed edition provider data is left unverified.

Run scripts/import-catalog-batch.mjs with the ignored .env credentials to fetch a new batch into ignored catalog-import/batch.json. Database ingestion uses JSONB record conversion, explicit columns, and upserts that preserve existing posters, backdrops, editorial fields, and archives while refreshing availability and language metadata. Credentials never enter client bundles.

Validation: 36 tests passed plus a new dubbed-edition validation test; production build passed. An isolated static browser demo verified journal save, recommendation dialog, removal, and restoration without writing to the owner's journal.

Poster taps now open a compact Rating/Status/Review dialog. Rating and status use horizontal radio-button bars. Review opens an addressable #review/<title-id> writing screen with paragraph insertion, Save, Back to Swipe and Home. Rating/status choices carry into the review save. Draft review text remains in the tab during navigation and refresh-control updates; browser reload/close warns for unsaved drafts. A top-bar refresh reloads the catalog and account journal without signing out or replacing dirty Storyboard drafts. The paragraph save and subsequent refresh were verified in the isolated browser demo.
