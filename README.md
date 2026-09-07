# Rewatch — personal cinemate

A responsive cinema dashboard built around the question: **what should I watch for the way I feel right now?**

## Implemented in this first version

- Desktop and mobile layouts, light/dark themes, poster catalog and title detail dialog.
- Mood, genre, language, available time, company, environment, and holiday context.
- Explainable recommendations weighted by mood, saved taste, rewatches, and feedback. This is a transparent heuristic engine, not an LLM or trained collaborative model.
- Swipe left for another recommendation; swipe right to toggle rewatch. Accessible buttons provide the same actions.
- Watchlist / watching / watched, personal ratings, reviews, rewatch favorites, and creator insights.
- Google OAuth through Supabase; private user libraries and event logging after configuration.
- Device-local demo when signed out. Demo data is kept separate from account data and is not automatically uploaded after login.
- Music and interview search links and outbound click logging. Clicks do not prove a song was played.
- SQL schema, curated starter seed, admin-authorized catalog policies and poster bucket, and a server-side TMDB import command.

## Run locally

Use Node 22 or newer.

```sh
npm ci
cp .env.example .env
npm run dev
```

The demo runs without any credentials. `npm test` verifies the recommendation rules. `npm run build` produces `dist/`.

## Connect the new Supabase project

Do not reuse the invitation project's database or credentials.

1. Run `database/schema.sql` once in the new project's SQL editor.
2. Run `database/seed.sql` to insert the starter catalog. It is idempotent.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` locally and in Vercel.
4. Enable the Google provider in Supabase Auth and enter the Google OAuth client ID and secret in that provider's settings.
5. In Google Cloud, allow the Supabase callback: `https://PROJECT_REF.supabase.co/auth/v1/callback`.
6. In Supabase URL configuration, set the deployed Rewatch site URL and allow the local development origin and production origin as redirects.
7. Redeploy after changing Vite environment values; they are included at build time.

The login mirrors VyKnotEsh's `signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } })` flow. No Google secrets or Supabase secret keys belong in the browser bundle.

Reference: https://supabase.com/docs/guides/auth/social-login/auth-google

## Import fresh movie data

Set these server-only values in local `.env`: `TMDB_READ_TOKEN`, `SUPABASE_URL`, and `SUPABASE_SECRET_KEY`. Obtain the TMDB read token from your own TMDB developer account. Then:

```sh
npm run import:tmdb
```

This fetches the 12 curated movie/show IDs and upserts canonical metadata, posters, cast, YouTube videos, and regional watch providers. It fails visibly on API/database errors. Extend the curated IDs or add search/discover ingestion as the catalog grows. Seed summaries and mood labels are editorial; seed posters should be refreshed through this command. No live database has been provisioned or seeded by this commit.

Metadata and poster sources: https://www.themoviedb.org. Every title keeps its source URL. Provider data comes from TMDB/JustWatch; display JustWatch attribution if rendering those provider records directly. Current UI links out to TMDB regional availability and does not claim a title is available on a particular service.

## Vercel

Import the personal GitHub repository `setadepalli/rewatch`, use framework **Vite**, build `npm run build`, output directory `dist`, and configure the two `VITE_SUPABASE_*` environment values. `vercel.json` includes the app fallback. Deployment has intentionally been left for the new Vercel project requested by the owner.

## Security and operational boundaries

RLS is enabled for all public tables. A user can read/write only their own library and events. Catalog reads are public. Catalog writes and poster uploads require `app_metadata.role = admin`, assigned only through trusted server/admin tooling; users cannot promote themselves. This schema does not grant admins blanket access to personal journals. Build troubleshooting access later with audited, least-privilege support tools.

The SQL is prepared but must be applied and verified against the new project. Required integration checks: Google login/logout, second-user isolation, anonymous write rejection, admin-only catalog writes, upload MIME/size restrictions, account restoration after refresh. Frontend event logging is useful product telemetry, not tamper-proof analytics.

## Next milestones

- Admin catalog editor with poster upload, source validation, and audited support workflows.
- Opt-in profiles, location, family/friend circles, consent controls, and taste-based community recommendations. The Community screen is explicitly a placeholder.
- Regional provider display with JustWatch attribution; verified theatre/showtime provider integration.
- Curated album/interview links using imported IDs, instead of search links; YouTube Music currently has no account connection here.
- Recommendation impression IDs and deduplicated outcome attribution; complete paginated history and production analytics. Current account event loading is limited to the latest 5,000 events and the catalog to 1,000 titles.
- Native iOS/Android client if needed. This release is a mobile-responsive web app, not a native app.

## Telugu movies from 2010 onward

Add `TMDB_READ_TOKEN` to `.env`, then run `npm run import:telugu` with Node 22+. The importer discovers Telugu-original movies month by month from January 2010 through today, follows every result page, deduplicates IDs, fetches posters and credits, retries rate limits, and writes `public/telugu-catalog.json`. It resumes from saved movie records on rerun. Optional `IMPORT_FROM_YEAR` and `IMPORT_TO_DATE` constrain the range.

If `SUPABASE_URL` and `SUPABASE_SECRET_KEY` are also configured, each record is upserted into the new Rewatch database. Without them, the local catalog still powers the preview after rebuilding. No secret is included in the exported JSON. Failed records/windows are recorded and cause a nonzero exit; the UI labels partial imports. Coverage is TMDB's catalog of Telugu-original theatrical/film entries with release dates, excluding adult/video entries; it does not guarantee every film ever made, undated releases, or Telugu dubs of other-language originals.

Open `/#swipe` or choose **Swipe movies**. Drag left to skip, right to save and advance. A colored stamp follows your drag. Buttons and left/right keyboard arrows provide the same behavior. Choose **Telugu · 2010 onward** to limit the deck. The starter catalog is clearly labeled until a real import completes.

## Latest: rewatch meter, Director's Cut, and private Google access

See [access setup](docs/ACCESS-SETUP.md) for provisioning and rollout status. The production entry point now requires Google login; it remains disabled until the new Supabase project and owner Gmail are configured. The previous public demo is no longer the production entry flow.
