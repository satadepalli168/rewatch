# Global language access release — 2026-09-13

Admin → Language access controls movie/show eligibility for everyone. Allow all is the initial policy, including unknown and future languages. Turning it off with no selections blocks every title. Admin catalog management still reads and edits all titles. The same recommendation algorithm remains in use; only candidate eligibility changed.

A title matches when at least one verified available audio language belongs to both the global allowlist and any selected personal language filter. Third, fourth and later positions count equally. Array order describes verified releases, never popularity. Unknown audio does not match a restricted policy. Existing personal preferences are retained; selections cannot widen global access.

## Exact database objects

Applied only through the scoped Rewatch Supabase MCP, project `ohgudqjjbloagcztxviz`:

- `private.language_access`: singleton `id boolean` (true), `allow_all boolean`, `languages text[]` (normalized lowercase), `revision bigint`, `updated_at timestamptz`. No anon/authenticated table writes.
- `public.titles.audio_language_source text`: HTTPS evidence for additional verified audio. Existing `original_language`, `language`, `edition_type`, `edition_source`, `audio_languages`, `spoken_languages`, title IDs and unique edition identity are preserved.
- `public.get_language_access() → jsonb`: `{all, languages, revision}`, readable by anon/authenticated.
- `public.set_language_access(allow_all boolean, allowed_languages text[]) → void`: authenticated RPC with server-side `auth.uid()` and existing `private.is_admin()` checks. No caller-supplied user ID or role. Validates inputs, normalizes languages and increments revision.
- `private.available_audio(text[], text, text, text) → text[]`: ordered audio normalization; original fallback only when the array is absent/empty. Legacy edition `language` is a fallback only for an original edition with missing original language. Never treats a dubbed edition language as its original.
- `private.language_allowed(text[], text, text, text, text[] DEFAULT '{}') → boolean`: global/personal intersection matcher; missing policy fails closed.
- `private.title_language_allowed(text) → boolean`: title-ID lookup for protected writes/reviews.
- `private.language_catalog_admin() → boolean`: safe narrow admin check for anonymous SELECT policy evaluation. Existing `is_admin()` remains authenticated-only.
- Restrictive SELECT policies `Global language access` on `titles` and `Global review language access` on `public_reviews`. Existing visibility, membership and ownership policies remain.
- `private.guard_language_writing()` with `language_library_guard` (insert/update/delete), `language_review_guard` (insert/update), and `language_swipe_guard` (insert/update): blocked title records cannot be edited by members. Existing library owner reads remain; no library records are deleted by policy changes. Authors can still unpublish a public review.
- `private.guard_audio_metadata()` and `audio_metadata_guard`: additional audio requires HTTPS evidence; unchanged existing arrays survive unrelated edits. Original-only non-admin import refreshes cannot overwrite an existing multi-audio array or its evidence.
- `public.catalog_languages() → SETOF text`: available audio choices plus existing music language choices, preserving its existing return type.
- Existing security-definer functions explicitly apply the matcher: `private.read_member_profile(uuid, integer)`, `private.profile_entries(text, text, integer, jsonb)`, `private.social_profile(text, boolean)`, `private.list_title_member_reviews(text, integer)`, `private.profile_review_comments(text, text, text, text, uuid, integer)`, `private.member_notifications()`, `public.title_rating_median(text)`. Profile and notification language filters also match available audio. Admin-specific summary/recovery functions retain their access checks.

Migration sources: `20260913020000_language_access.sql`, `20260913021000_language_access_surfaces.sql`, `20260913022000_language_access_anon.sql`. The third migration corrects an anonymous helper permission issue caught by rollback fixtures before publication.

## Data decisions and provenance

The inspected catalog contains 39,654 titles. Two rows already contain multiple audio languages: original and Hindi editions of RRR, each ordered `[Telugu, Hindi]`. Both arrays remain exactly unchanged. Their existing Netflix edition source, https://www.netflix.com/title/81476453, was checked on 2026-09-13: it identifies RRR (Hindi) and explicitly lists Hindi in Audio. That source is recorded in `audio_language_source` on these two rows. No additional audio languages were imported from the page. This verifies a released audio version, not current regional streaming availability.

747 rows have missing/empty audio arrays and use original fallback at read time; they were not bulk rewritten. Existing imported/manual audio is preserved. No dub was inferred from spoken languages, subtitles, translations, country, or pan-India labeling. Original language and existing edition identity were not changed. Future admin edits can add/reorder verified audio with an evidence URL. The application validates evidence presence; source truth still requires editorial verification.

## Client behavior and retention

`src/language-access.js` supplies the shared matcher used by catalog loads, Home/recommendation worker, Swipe, Browse/search, discovery filters, Collection recommendations and title metadata. Main app catalog snapshots are globally eligible even for an admin's ordinary browsing; the separate Admin database editor bypasses that UI snapshot through existing admin-authorized database access.

Startup no longer renders a device-cached catalog before policy verification. Saved title metadata is revalidated remotely. Errors clear the visible catalog and close open title dialogs; admin navigation/recovery remains usable. Admin saves refresh immediately. Other open clients check every 15 seconds and on focus; database reads/writes enforce the current policy immediately. This is bounded polling, not realtime push, and already downloaded assets cannot be recalled.

Collection/journal surfaces show a generic unavailable saved-entry count without blocked title names, posters or other catalog details. Saved ratings, status, reviews, notes, Storyboard, moments and preferences remain in owner-private storage. Policy changes never delete or rewrite those records. Direct title routes return the existing unavailable placeholder. Public profile/review RPCs cannot expose blocked catalog details.

## Verification

- 206 JavaScript tests pass, including original/dubbed/unknown, third/fourth audio, personal/global intersection, editor identity/order/provenance, worker eligibility, remote failure and recovery, and catalog pagination.
- `tests/language-access-rollback.sql` passes against the scoped project. Fixtures cover admin/subscriber/tester/nonmember/anonymous, persistence, spoofed role metadata, nonadmin RPC and direct-table writes, RLS title reads, empty/all semantics, saved-row reads and mutation denial, profile/review/rating hiding, original-only import preservation and missing provenance rejection. All fixture runs roll back, including failed runs.
- All 896 library rows retain the exact before/after hash `571ada8a523af39d4637f298996dd08a`; title count and audio-array coverage unchanged. Policy remains `{all:true,languages:[],revision:0}`; no real admin policy selection was made.
- Runtime PATH uses the user-provided cached Node. Full suite uses the existing temporary Lucide compatibility loader and global-webcrypto flag; production build uses Vite `--configLoader runner`.
- Browser inventory reports no connected browser. No signed-in visual QA is claimed. Publication is checked through Vercel READY, HTTP and asset hashes.
- PDF artifacts/builders and parent `tmp/` work are excluded. No PDF was created by this task. No secrets or user PII are included here.

## Publication

- Application commit `4227936fc1aa9186a1f64dda956aeef0a1a4bdb4`, pushed to `origin/codex/profiles-anime-release` without force. This report receives a subsequent documentation-only commit.
- Vercel project `prj_6hItFNC8xsaiVl7WDJIKuClcafyy`, team `team_VhQ5rzBjbCTxz1GXFrncZj9d`; production deployment `dpl_HVGZqJ1Niup3wV9Uym2jjizZFQe7` verified **READY**, no alias error, three Node API functions.
- Live: https://rewatch.world. `/build-info.json` returns the exact application commit. `/`, `/home`, `/admin/languages`, `/browse`, `/library`, and `/film/movie-579974` return HTTP 200 SPA shells. HTTP status does not establish authorization; the SQL fixtures do.
- Uploaded through the documented connector workflow using 19 files: local `dist`, existing API handlers/dependencies and runtime configuration. Manifest: `/private/tmp/rewatch-language-deployment-manifest.json`. Environment files, secrets, PDFs and temporary builders were excluded.
- Supabase versions: `20260913063059` (`global_language_access`), `20260913063108` (`language_access_public_surfaces`), `20260913063255` (`language_access_anonymous_guard`).
- Post-publication verification again confirms 896 unchanged library rows and the initial all-allowed policy. No deployment, Git or database blocker remains.

Live bytes match local bytes for every entry below (SHA-256):


| File | SHA-256 |
| --- | --- |
| `index.html` | `4ddf516a4992d5806fa2c00de0dbf19b07910e608171c4dee3987e8ea71ce66a` |
| `assets/recommendation-worker-C902dlML.js` | `41578cbd75d63837c2bffbd737238ae32e6342fe3c697651bb3d04d9e5c09169` |
| `assets/vendor-C9YLuWZD.js` | `b92218e6042a4fab25fbb55c524b225d207ee2cefb0ec245e286b09a30486644` |
| `assets/index-BN_rE6RE.css` | `f4a2fb6d4b827b2c5f1ff0504334b212822db9ce319ccc01cd95f977086498dd` |
| `assets/index-B2kyYWL5.js` | `17c09fa4d12ff774fd91bafb5e28e574077a990aa953bf2bd2d0616d23947be0` |

This report is factual input for the parent agent’s learning PDF. Preserve the browser-QA and polling limitations when summarizing it.
