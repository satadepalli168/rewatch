# My Taste creator pages

My Taste links each director and music director with visible member activity to a creator page. `/insights?creator=Name` is the signed-in owner's view; `/profile/username/creators?creator=Name` is the member-specific share link. Public profiles also link to their creator index. Both lists paginate at 24 results.

## Definitions and privacy

- Rated means a saved rating **greater than zero**, including quarter-star ratings. No Like button, inferred Like threshold, or new Like definition exists.
- Rewatch favorites are distinct works with the existing `library.rewatch` flag, not total viewings or watch history. Watched/watchlist/watching/not-interested statuses retain their existing meaning.
- Collection membership uses saved/status/rating/review/rewatch/interested activity. Private writing alone never creates a public creator entry.
- A work uses the repository's existing `kind:tmdb_id` identity, falling back to the title ID without TMDB metadata. Editions count once per creator; their saved ratings and reviews remain separately labeled rather than averaged or arbitrarily selected. Unlinked manual duplicates cannot be reliably collapsed without canonical metadata.
- Creator relationships come from catalog director names (comma-separated co-creators) and music-director credits. Name matching is exact after trimming; there is no verified person-ID catalog, so aliases and people sharing a name remain a catalog limitation.
- Existing `private.profile_visible` is reused: owner, opted-in public profile, discoverable subscriber profile, or existing mutual-follow access. Admins receive no additional profile or language bypass. `share_ratings`, `share_reviews`, and `share_collection` independently control both fields and counts for other viewers. Owners can see their own activity.
- The allowlisted response excludes user IDs, email, events, storyboard, screenplay drafts, moment notes, links and admin fields. Only nonremoved, starred Song/Album metadata already attached to eligible titles is shown to its owner. Existing profile settings explicitly keep favorite moments private, so no favorite music is shared with other viewers.
- Every result and aggregate requires a public, nondeleted title, a nonremoved journal entry, and the current `private.language_allowed` check. This check applies even to owners and admins. Empty allowlists hide all titles and creators. The UI refreshes the RPC every 15 seconds and on focus, clearing results on errors; already downloaded content cannot be recalled.
- Share links never change privacy settings. Owners see a notice when public viewing is off. Private and unavailable pages use `noindex`; no private content is embedded in static HTML.

## Database and implementation

Scoped Supabase project: `ohgudqjjbloagcztxviz`. Migration source: `supabase/migrations/20260913064107_member_creator_pages.sql`. The migration adds only `private.creator_activity(text,text,integer)` and its `public.creator_activity` security-invoker wrapper. The private implementation has an empty search path, explicit visibility/category checks and an allowlisted projection. Default PUBLIC execute is revoked; only anon/authenticated receive the intended RPC access. No tables or saved records are changed.

`src/creator-pages.js` implements routes, creator cards, edition-aware activity and sharing. `src/creator-pages.css` supplies responsive styling. Main app and public-profile integration are narrow additions. Existing public-profile sections remain intact.

## Director Cut future plan

Community screenplay rewrites are **future work only**. This release adds no screenplay UI, publishing endpoint, permission grant, or enablement. Existing disabled Director Cut/Storyboard controls and private drafts remain unchanged. A future release requires its own explicit publication model, consent and security review; personal drafts must never become community content automatically.

## Verification and publication

The language-release handoff was observed before any edits: `a9e4110` documents application commit `4227936`, Vercel READY and verified production hashes. Subsequent unrelated language-alias edits are preserved and excluded from creator staging. PDF artifacts and `tmp/` are excluded.

- Route/render tests cover encoded creator names, invalid input, pagination parameters, real card links, quarter ratings, separate editions, escaped writing and visitor music exclusion.
- `tools/profile-tests/creator-check.mjs` runs the migration and `tests/creator-privacy-rollback.sql` locally in PGlite using the existing pinned test dependency.
- The same rollback-only fixture passes on the real scoped database: anonymous/member/nonmember/owner/admin, all eight sharing-flag combinations, private/discoverable/mutual-follow profiles, zero ratings, duplicate editions, flagged work counts, deleted/private/removed titles, missing and empty pages, blocked-language title and creator counts, owner-only music and private-writing exclusion. Synthetic writing permissions are limited to a fixture owner and roll back with the transaction.
- No real data or privacy settings are changed by fixtures. Initial library checksum: 896 rows, `571ada8a523af39d4637f298996dd08a`.

Exact release commit, build results, deployment and live verification are appended after publication.

Prepublication checks: 214 workspace JavaScript tests pass (including the other agent's five unstaged alias tests); Vite build passes. Browser verification confirms the public index, empty index and a clicked creator detail page with correct rating/status/rewatch labels and desktop layout. Local browser checks were anonymous. Production reused an existing signed-in owner session; private-access denial remains covered by SQL fixtures. Supabase advisors report no creator-page finding; existing private-table/policy, security-definer and password-protection advisories remain outside this release. See [Supabase advisor guidance](https://supabase.com/docs/guides/database/database-linter).


## Published release evidence

- Application commit: `94f54b8626a5854d9bb3c21c8188f798b469dc95`, pushed without force to `origin/codex/profiles-anime-release`.
- Exact committed snapshot: **209/209 JavaScript tests passed**, local PostgreSQL privacy matrix passed, production Vite build passed (642 ms). Five additional workspace tests belong to the other agent's unfinished alias work and are not part of this release.
- Supabase migration version: `20260913064825`, name `member_creator_pages`. Live RPC role/flag fixtures pass; library remains 896 rows with hash `571ada8a523af39d4637f298996dd08a`.
- Production Vercel deployment: `dpl_7JLnMnABXhRPAQf7aXWkanUVWHx1`, **READY**, no alias error, three Node API functions, build phase approximately 6.5 seconds. Project `prj_6hItFNC8xsaiVl7WDJIKuClcafyy`, team `team_VhQ5rzBjbCTxz1GXFrncZj9d`.
- Live: https://rewatch.world. Deployment URL: https://rewatch-3q5i14brs-sai-eshwar-tadepallis-projects.vercel.app.
- Connector upload: 19 files, generated from the isolated committed build and existing API source. No environment files, secrets, PDFs or unfinished alias files uploaded. Manifest: `/private/tmp/rewatch-creator-deployment-manifest.json`.
- `/build-info.json` matches the exact application commit. Live HTML is byte-identical to the isolated build, and every asset hash matches. `/insights`, member creator index/detail, unavailable member route and existing routes return HTTP 200 SPA shells. Those HTTP checks do not prove authorization; SQL fixtures do.
- Existing API smoke checks remain correct: music without arguments 400, invalid releases region 400, GET support 405.
- Live verification: `/private/tmp/rewatch-creator-live-verification.json`; verifier: `/private/tmp/rewatch-creator-verify-live.py`. Build directory: `/private/tmp/rewatch-creator-release`.
- Browser checked signed-in production My Taste, Next pagination with `?page=1`, and creator detail using an existing owner session, with the correct privacy notice, 3.75/5 rating, Watched status and one distinct rewatch favorite. No account or privacy settings were changed.
- Desktop visual inspection passed. No dedicated mobile viewport or full cross-browser sweep was performed. Rendering tests cover escaping and edition details; rollback SQL tests cover private data and permissions.
- The subsequent report-only commit does not change deployed application bytes. No local Vercel CLI account was used.

| Asset | SHA-256 |
| --- | --- |
| `assets/index-DBtO94Zm.js` | `ec47b7995fe9e83fd917fa52b84a69f87183595d9f3bfc3b12d85d0565e0e890` |
| `assets/index-iFOjPBHe.css` | `e4c0ac24acdb7326e3518eb085de261c2e50b8675f886bab73d10d9c745ef92c` |
| `assets/recommendation-worker-C902dlML.js` | `41578cbd75d63837c2bffbd737238ae32e6342fe3c697651bb3d04d9e5c09169` |
| `assets/vendor-C9YLuWZD.js` | `b92218e6042a4fab25fbb55c524b225d207ee2cefb0ec245e286b09a30486644` |
