# Automatic catalog updates

Release this using CONTRIBUTING.md and docs/DEPLOYMENT.md. Production remains main.

## Server schedule

The GitHub Actions workflow `Automatic catalog sync` runs daily at 2:00 AM America/Denver (with daylight-saving adjustment; the skipped spring-forward hour runs at the next valid time) on GitHub-hosted runners. No personal computer or browser is required. GitHub schedules are best effort: delayed or dropped runs are possible. Private-repository Actions minutes/quotas apply. There is no Vercel cron or paid-plan upgrade in this change.

Discovery covers movie release events in India and the US, plus Indian/US-origin TV first-air and episode-air dates, from 14 days ago through 90 days ahead. TMDB coverage is not exhaustive; TV origin is not country-specific streaming availability. Movies shorter than 40 minutes, adult titles, unknown languages, and pre-2000 titles are not imported. Existing upcoming titles are refreshed too, so postponements can be noticed.

Each run refreshes up to 2,000 additional titles, oldest attempt first, with a 24-hour cooldown. At 34,000 titles, an uninterrupted healthy schedule can rotate the catalog in about 17 daily runs. This is a capacity estimate, not a per-title freshness guarantee. Four concurrent requests, five retry attempts with backoff, 20-second request timeouts, and a 35-minute work deadline bound the load. Runs cannot overlap. Empty valid provider responses remove outdated listings; malformed or failed responses leave previous listings intact.

## Data preservation

Only new titles receive imported metadata/artwork. Existing title names, genres, cast, artwork, moderation and user data are untouched. Existing release dates are conservatively locked; dates on newly imported titles track TMDB until edited. Provider changes and date changes outside the sync RPC automatically lock the respective fields. Existing non-TMDB titles have providers locked. Historical provider edits on TMDB-sourced titles cannot be distinguished from previous imports: review those records before first activation and set `providers_locked=true` in catalog_sync_state for curated availability. To resume automatic updates after an intentional override, an authorized database operator can clear that field's lock.

Archived titles are not restored. Duplicate TMDB works under alternate IDs are not recreated. No sync queries read reviews, profiles, journals, or user event data. Release eligibility is evaluated against the current date by the existing app/server functions; the job does not bulk-enable reviews or override private visibility.

## Safe browser refresh

Visible Home, Search and Upcoming screens become eligible for refresh every five minutes, checked every 30 seconds and on focus/visibility changes. Refresh waits for 30 seconds without interaction, avoids dialogs, editing, search queries and dirty routes, and discards fetched data if navigation or interaction occurs while loading. It does not reload the browser or mutate drafts. Swipe and profile editing are intentionally excluded.

## Setup and verification

1. Apply both automatic_catalog_sync and catalog_sync_gateway migrations to Rewatch only.
2. Set repository Actions secrets `TMDB_READ_TOKEN` and `SUPABASE_PUBLISHABLE_KEY` and `CATALOG_SYNC_TOKEN` securely. The dedicated 256-bit scheduler token is stored only in GitHub Actions; only its SHA-256 hash is stored in the private database schema. A narrowly scoped RPC validates it and allows catalog operations only, without exposing a service-role key. The project URL is fixed in the workflow and checked by the script.
3. Review historical availability overrides before enabling the first run.
4. Merge the reviewed PR into main; verify Vercel Production SHA and rewatch.world.
5. Run the workflow manually on main and verify success, catalog counts, expired-provider removal and catalog_sync_runs. Then confirm the workflow is active and a scheduled run occurs.

Manual rerun: GitHub → Actions → Automatic catalog sync → Run workflow → main. `gh workflow run catalog-sync.yml --ref main --repo satadepalli168/rewatch` is equivalent. The same concurrency group serializes reruns.

## Monitoring and recovery

GitHub retains run status/logs and a 30-day JSON artifact. Supabase catalog_sync_runs retains 90 days of operational summaries and up to 50 sanitized errors per run. Failed or partial updates fail the Action and publish an error annotation; configure GitHub Actions notification preferences to receive failure email. No email delivery service is assumed. Runs left running for over an hour are marked failed by the next run. If database access itself fails, GitHub remains the failure record.

Disable the workflow in GitHub Actions to pause safely. Retry using Run workflow. Fix credentials or rate limits before rerunning. Revert code through a PR on main; do not reset the database. This job does not create a separate monitoring service that detects a scheduler which never starts—monitor missing runs operationally.

## Activation status

Both catalog-sync migrations must be applied before activation. Do not describe the daily updater as live until a production run succeeds. Vercel's browser-safe Supabase key cannot perform this job or apply migrations.
