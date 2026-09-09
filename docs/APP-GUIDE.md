# Rewatch app guide

## About this project

Rewatch is a personal, non-commercial project built to explore cinema, music, and thoughtful software. Membership is free; there is no paid subscription. Anyone is welcome to join when public enrollment is open. Enrollment is currently controlled by the owner in Admin. The source code is open source under the [MIT license](../LICENSE): anyone can use, modify, and share it, including commercially. Rewatch itself remains a personal project. Third-party film metadata, artwork, music, and dependencies retain their own rights and terms.


## Using the app

### Sign in and navigation

Open the production app and continue with Google. Approved accounts go directly to Home after the signing-in overlay completes. New account enrollment is controlled by the Admin setting. The sidebar includes Home, Browse films, Swipe movies, My collection, Rewatch list, My journal, Storyboard, Director’s Cut, My taste, and Community. Use Switch theme for light/dark mode and Log out to end the session. Community is a placeholder, not a social network.

### Find something to watch

Home ranks titles using mood, genre, language, viewing company, time, and streaming filters. The central card has Later, Review, Rewatch, Rating, and Interested controls. Left means Later; right means Interested. Neither gesture adds a title to the collection. Later titles return after seven days; interested titles can return the next day. The dedicated Swipe movies page supports touch gestures, buttons, and keyboard arrows and currently includes movies from 2000 onward in six supported languages.

Browse films searches the master catalog. Select a poster to open the title page and its “What to watch next” suggestions. Related picks use cast, director, and genre similarity. Hidden, postponed, and “Never want to watch” entries are excluded from recommendations. Recommendations are deterministic scoring and TF-IDF similarity, not generated film facts or an LLM.

### Collection, status, and rating

Open a title’s personal controls from a poster on Home, Swipe, or a collection card. Collection membership is explicit and independent of interest. Choose Want to watch, Watching, Watched, or Never want to watch. Ratings appear only for Watched: 0.25 through 5 in quarter-point steps. Releasing the slider or changing it by keyboard automatically saves the rating; check the “Rating saved” feedback. Save status commits the other status selection.

Removing a title keeps its notes and ratings under removed entries. Do not recommend is a separate reversible preference. The rewatch meter records whether you would revisit a watched title; it is distinct from its star rating.

### Reviews and sharing

Write paragraphs in My journal. Type `@` to suggest known cast and crew; use `#` for custom review tags. Search mentions and hashtags using the search controls. Sharing creates a story image with the film title, rating, and review excerpt. Publish explicitly creates or updates a public review; private journal edits are not automatically published. Unpublish removes the public review, not the journal. Public title/review links remain accessible without login; private writing and saving require an approved account.

### Songs, albums, and moments

Director’s Cut stores personal songs, albums, scenes, and other moments attached to a title. Mark favorites and add short notes/tags. “Recommend from your collection” offers films, songs, and albums; external music discovery searches iTunes. Save a discovered music item against a film. Music links open the provider; the app does not host audio or verify playback. Storyboard stores personal scene notes under the same journal entry.

### Administration

Approved admins can manage titles, upload posters, move titles to Deleted, restore them, or delete them permanently, and manage subscriber enrollment. Uploaded artwork is referenced by the master title record and reused across screens. Returning to the app or pressing Refresh reloads the catalog. Admin access is enforced by Supabase policies/RPCs, not by hiding buttons. The All tab lists active titles and the Deleted tab lists archived titles. Delete in All archives the title; Restore in Deleted returns it to All. Add, edit, archive, restore, and permanent delete refresh only the database table, without reloading the page. A new title is shown immediately using its title as the table search. Deletion uses the `admin_delete_title` RPC, which checks Admin access; direct table DELETE remains blocked. Only Delete permanently is irreversible: linked journal entries and published reviews cascade away; activity records remain with an empty title reference. Existing archived records remain until explicitly deleted. Poster storage objects are not automatically purged.

## Architecture

```text
Browser UI (src/)
  ├─ src/store.js → backend/features/{auth,library,activity} repositories
  ├─ catalog and review screens → backend/features/{catalog,reviews}
  │    └─ Supabase Auth / PostgREST / RPC → RLS-protected Postgres
  └─ /api/music → backend/features/music/handler.js → service.js → iTunes

Admin editor → master titles + Supabase poster storage
Import scripts → TMDB → master titles (preserving uploaded artwork)
```

Vite builds a vanilla JavaScript frontend. Vercel serves the frontend and the music function. Supabase provides Google authentication, database APIs, RPCs, storage, and access enforcement. Feature repositories execute with the supplied browser session; they are not additional custom HTTP servers.

## Data structure

| Record | Identity and relationship | Data owned here |
| --- | --- | --- |
| `titles` | Primary key `id`; unique kind/TMDB/language identity | Shared name, artwork, genres, cast, director, metadata and providers |
| `library` | `(user_id, title_id)`; title foreign key | Membership, status, rating, interest, suppression, private review, rewatch meter, moments and Storyboard |
| `public_reviews` | UUID; unique user/title; title foreign key | Deliberately published review snapshot |
| `events` | UUID; user and title references | Activity type, timestamp, context |
| `posters` storage bucket | Object path includes title ID | Uploaded image bytes; URL stored on `titles` |

Private moments and Storyboard use existing structured journal fields, not standalone tables. They belong to the owner’s library row. Public reviews intentionally preserve a publication snapshot separately from private notes. Posters and title metadata are not copied into personal rows. Verified dubbed editions may have their own title IDs; they are not accidental duplicates.

## API reference

### Music discovery

`GET /api/music?q=A%20R%20Rahman&type=songs`

- `q`: trimmed artist/title text, 2–160 characters.
- `type`: `songs` or `albums`.
- Success: `200 {"items":[{"id":"...","title":"...","creator":"...","url":"https://...","genre":"..."}]}`.
- Invalid input: 400. Unsupported method: 405 with `Allow: GET`. Provider failure/timeout: 502.
- Provider timeout: ten seconds. Successful responses can be cached for five minutes. Current provider country: India; maximum 24 results.

### Supabase data APIs

Catalog, library, reviews, and activity use Supabase’s generated API through the feature repositories. Access is queried via `get_app_access`; enrollment is changed via `set_subscriber_enrollment`. There are no custom `/api/library` or `/api/auth` routes. Request permissions come from the signed-in session and database policies. Do not send secret/service-role credentials from the browser.

## Setup and local development

1. Use Node 22+ and install with `npm ci`.
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for Rewatch.
3. Run `npm run dev` and open the printed local URL. Allow that origin in Supabase OAuth redirect settings when testing sign-in.
4. With no Supabase configuration, use `/?design=1#home` for the local demo. Demo state lives in localStorage and is never automatically merged into production. The design flag works only in development.
5. Run `npm test` and `npm run build` before deployment. Vite preview serves the static build; use the dev server or Vercel to test `/api/music`.

Public Vite values are embedded at build time. Server-only import variables are `TMDB_READ_TOKEN`, `SUPABASE_URL`, and `SUPABASE_SECRET_KEY`; import commands read `.env`. Keep all `.env` files private and never prefix secrets with `VITE_`.

## Database and imports

Rewatch’s project reference is `ohgudqjjbloagcztxviz`. Do not use the VyKnotEsh database. Existing production already has its schema. Do not rerun base creation SQL on it. Incremental migrations are in `supabase/migrations/`; verify applied history before applying a migration once. Base and feature provisioning SQL under `database/` document the schema and policies; they are not a one-command fresh-project bootstrap.

Imports: `npm run import:tmdb`, `npm run import:telugu`, and `npm run import:streaming`. Review the relevant import scope and environment settings before running: these write master records. The shared import helper preserves uploaded HTTPS artwork and existing images when the source returns no poster. Missing images require verified source artwork or an admin upload. The nine missing-poster lookup requests from the previous audit still require owner approval to use the TMDB token.

## Deployment and verification

Production is https://rewatch-opal.vercel.app/, Vercel project `rewatch`. Build command: `npm run build`; output: `dist`. Preserve the Vercel rewrite that keeps `/api/` out of the SPA fallback. Source-based uploads must include `backend/` alongside `api/`, `src/`, `public/`, and root build files. Never upload import secrets. Configure the two public Vite Supabase values at build time. Earlier deployments were uploaded through the Vercel connector; a Git push alone should not be assumed to deploy.

Check login overlay → Home, logout, private access protection, catalog/posters, both swipe directions, collection independence, watched-only rating autosave, public review publishing, music discovery, and both themes. Use a test account for write verification. Unit tests cover domain rules, routing, and API contracts; they do not replace a real Google OAuth or cross-user RLS check.

## Troubleshooting

- Wrong/missing poster in local preview: confirm it is connected to Supabase rather than the offline demo, then Refresh. Verify the URL on the title’s master row and storage access.
- Stuck signing in: check the Google provider, allowed redirect origin, Supabase connectivity, and account enrollment/access. Do not log OAuth tokens while debugging.
- Fractional rating rejected: inspect the numeric rating columns and quarter-point constraints on library/public reviews.
- Interested write rejected: confirm the `swipe_interest` migration is applied.
- Music search fails: distinguish input errors from a provider timeout; retry after a short interval. Local static preview does not run the API.
- An older tab looks stale: reload it after deployment. Production data does not appear in a credential-free local demo.

Older topic documents contain historical deployment snapshots. This guide and the current source describe current behavior; consult Vercel and Supabase for live operational state.

## Admin media database

Use Movies & shows, Movies, Shows, or Albums. Within Albums, switch between Albums and Songs. A language filter narrows the current category. All lists active records; Deleted contains archived records with Restore and Delete permanently actions. Click a supported column heading to sort ascending; click again to sort descending. Sorting and filters apply to the entire database query, not just the visible page. Click artwork to open the larger preview; close it with the top-right X or Escape.

Albums and songs live in `music_catalog` with a `kind` discriminator and shared primary key. Songs reference an album through `album_id`. A unique canonical key prevents exact duplicate registrations. Master artist, language, artwork, and listening URL fields are separate from members’ notes, favorites, and recommendation exclusions. Saved music stores `master_music_id` within the personal moment and resolves metadata from the master catalog. These JSON references are resolved by the app; they are not relational foreign keys. Unavailable records are hidden from music recommendations and become available again after restore. Permanently deleting an album leaves its songs as standalone records.

Only Admin may edit or delete shared music. Members may register a new shared song/album when saving a discovery, through the checked `register_music` RPC; it cannot overwrite an existing master record. External iTunes search remains available, and registered items are reused across the app. Existing deployment had no music moments to backfill when this catalog was introduced.

License reference: [MIT license, Open Source Initiative](https://opensource.org/license/mit). Rewatch’s own license is in the repository root. The personal/non-commercial description refers to the project’s purpose, not a restriction on permitted code reuse.

The Admin deletion and music registration RPCs intentionally use `SECURITY DEFINER` with a fixed empty search path and explicit `auth.uid()` plus Admin/member checks. Direct table DELETE remains revoked. Supabase's [authenticated security-definer advisory](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable) flags their callable status; those entry points are intentional and must retain their authorization checks during future changes.


### Home, Swipe, and Browse
Home waits for Find my movie. A valid saved collection candidate is ranked before discoveries, using ratings, rewatch history, cast, director, genres and starred music moments. Accepting keeps the chosen title on screen; rejecting permanently hides it across type tabs. Changing mood or filters applies when Find my movie is clicked again.

Swipe is an intake queue for titles without ratings or status. Alternate editions of a touched title are excluded too. Mobile uses a tall, uncropped poster.

Browse automatically ranks results using recent title opens and title-search matches. It stores matching title IDs, not raw search text, in the existing activity table. Passive signals are capped below explicit feedback. Recently displayed titles are deprioritized on the next visit within the current browser session; explicit search remains focused on the query.

Access requests now expose Edit and Delete. Pending requests can be approved or declined inside Edit. Deletion uses the installed admin-only function in database/delete-access-request.sql and removes only the request record. Existing membership is managed separately in Subscribers.

The reviewed first soundtrack batch is database/soundtrack-starter-import.sql: seven Apple catalog releases with 62 tracks, linked to six existing films. It was imported into Rewatch on 2026-09-08. Language refers to the soundtrack edition, which may include instrumental or multilingual tracks. Source artwork and listening URLs are retained.

The hybrid ranking now adds a regularized per-user logistic model trained from explicit positive and negative outcomes. It trains locally from up to 400 distinct title examples; duplicate editions count once. Browsing affects ranking but is not treated as a training label. With only one outcome class or no feedback, content/history scoring remains the fallback. Model scores never override hard filters, permanent exclusions, or Swipe intake eligibility. This is a lightweight preference model, not a fine-tuned language model; no accuracy improvement has been measured on production users yet.


## Weekly releases and recommendation controls
Home shows a regional weekly calendar sourced from TMDB through `/api/releases`. It refreshes on demand with a one-hour cache. The API requires the server-only `TMDB_READ_TOKEN`; never include it in browser variables. Premiere, theatrical and digital dates are distinct. Digital may include rental/purchase and is not proof of subscription OTT release. Up to ten discovery pages are fetched; incomplete source lookups are reported. Previews without an eligible master title have no action. A verified regional premiere can unlock an existing title before its primary release date.

Future-dated titles are excluded from recommendations and Browse. Past-year legacy records remain eligible without an exact date; undated current-year records are excluded. Want to watch adds a direct ranking boost and remains a content seed. Never want to watch excludes matching TMDB editions even when only one edition is in a filtered list. Recommendation-performance counts remain internal. Mobile navigation has a dedicated menu button, independent of pending recommendation actions.

The recommendation guide is in `output/pdf/rewatch-recommendation-guide.pdf`.
