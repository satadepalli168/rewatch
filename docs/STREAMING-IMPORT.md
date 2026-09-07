# Streaming catalog

Home and Swipe include Kannada and filters for Netflix, Amazon Prime, Hotstar (including JioHotstar provider names), Hulu, ETV Win, aha, and YouTube free, with India/United States region selection. Service filters require matching region-specific subscription/free/ad-supported offers; paid rentals and purchases do not count. Missing availability is not presented as a confirmed match. YouTube Premium is not free YouTube.

The bulk import is prepared but has not run: TMDB_READ_TOKEN is missing. Add it to the ignored `.env` file, select `IMPORT_REGION=IN` or `US`, then run `npm run import:streaming` using Node 22+. Never use a VITE_ prefix for the read token or database secret.

The importer discovers all TMDB-indexed movies on the requested services in the selected region with primary release dates from 2000 through today, across all languages. It additionally discovers Kannada-original films from 2000. It resolves provider IDs from the current registry, follows every page, splits oversized date windows, deduplicates IDs, fetches posters/cast/provider details, and checkpoints partial output in ignored `catalog-import/streaming-<region>.json`. Unknown providers and failed windows keep the import marked incomplete. YouTube coverage includes only indexed, confirmed free/ad-supported listings; it is not a crawl of every uploaded video.

With server-only SUPABASE_URL and SUPABASE_SECRET_KEY configured, new records are inserted and existing records receive provider data refreshes. Manual metadata edits and archive flags are preserved. Without database credentials, the importer produces JSON for a subsequent authorized database import. Re-run periodically to refresh availability; no scheduled sync is enabled yet. A provider registry or complete discovery response is not a guarantee of full first-party catalog coverage.

Sources: https://developer.themoviedb.org/reference/discover-movie, https://developer.themoviedb.org/reference/watch-providers-movie-list, https://developer.themoviedb.org/reference/movie-watch-providers. Availability attribution: JustWatch via TMDB.
