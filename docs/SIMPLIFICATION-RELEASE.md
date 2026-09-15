# Rewatch simplification release — 2026-09-13

## Behavior and access

Public `/` and `/home` introduce Rewatch. Signed-in members retain the existing mood recommendation flow and shared recommendation engine. No per-role recommendation model was added.

Storyboard and Director’s Cut default to disabled for every role, including admin. Admin → Feature access has separate role checkboxes (admin, tester, subscriber) and selected-member checkboxes. A selected-member grant still requires current membership. Testers inherit subscriber grants and may receive tester grants; they never inherit admin privileges. Admin → Subscribers can enable/remove early access for admitted members.

Preview as role is an in-memory UI-only setting for actual admins. It does not alter Supabase sessions, user IDs, claims, or RPC arguments, and cannot widen the actual account’s feature access. Recommendations still use the signed-in account’s own data.

Protected route entry checks `require_feature_access` on the database. Direct library insert/update/upsert/delete operations are guarded by a trigger, independently of navigation. Storyboard changes and non-music Director’s Cut changes require feature access. Ratings, reviews, status, and songs/albums remain ordinary member operations. Unchanged protected writing may be retained in full-row saves. Existing owner read access and existing RLS privacy remain intact. Removing a row containing disabled writing is rejected instead of deleting that writing.

Private-profile preview no longer returns or renders following identities or private counts. Normal profile/following RPCs retain their existing visibility checks. No sharing preferences were opted in or changed.

## Implementation files

- `src/feature-access.js`: shared client access decision, patch guard, route RPC.
- `src/admin-feature-access.js`: role and admitted-member controls.
- `src/main.js`, `src/admin-pages.js`: navigation, route guards, UI preview, Admin page and title-detail gating.
- `src/store.js`: protected patch guard before persistence.
- `src/test-subscribers.js`: additive early-access controls.
- `src/social-profile.js`: remove following identities from private preview.
- `src/welcome.js`, `index.html`: newcomer Home copy and matching no-script content.
- `src/app-guide.js`, `src/collection-recommendations.js`: remove guidance directing members to disabled writing features.
- `tests/feature-access.test.js`: feature defaults, preview bounds, ordinary saves/music and RPC denial.
- `tests/feature-access-rollback.sql`: database fixture tests, always rolled back.
- `supabase/migrations/20260913010000_feature_access_privacy.sql`: private feature rules, authenticated/admin RPCs, mutation trigger and preview privacy.
- `supabase/migrations/20260913011000_feature_access_selected_users.sql`: qualify selected-member IDs in the setter. The fixture run caught an ambiguous SQL reference in the first migration; the corrective migration was applied before release.

Existing dirty application, recommendation, profile, catalog, documentation and test work was retained. A pre-edit binary diff was saved at `/private/tmp/rewatch-before-simplification.patch`; no reset, stash, checkout replacement or force push was used. Existing `tmp/` material is not part of deployment.

## Verification

- 199 JavaScript tests passed, zero failures.
- Runtime is Node 18 locally. The initial ordinary test command had existing Lucide ESM and global-crypto compatibility failures. A temporary test-only ESM loader plus `--experimental-global-webcrypto` allowed the entire suite to run without modifying the shared `node_modules` symlink target.
- Build passed with `node node_modules/vite/bin/vite.js build --configLoader runner`. The ordinary build attempts a write through the shared external `node_modules/.vite-temp`; runner mode avoids that sandbox restriction.
- SQL assertions passed against the scoped Rewatch Supabase MCP only: default denial for admin/tester/subscriber/nonmember, full selectable-role matrix, tester inherits subscriber but not admin, selected-member grants, revocation, non-admin policy denial, forged preview metadata, direct mutation denial, owner reads, unchanged-writing upserts, ordinary review/rating/status/song/album updates, cross-owner read/update denial, private following route denial, and anonymous feature denial.
- Fixtures used generated UUIDs in a rollback transaction. No real users were deleted or assigned test roles. Every successful or failed fixture run was rolled back.
- Before/after data fingerprints match exactly: 896 library rows; library, member profile, member preference and follow graph hashes unchanged. Both feature-rule rows end with empty role/user lists. No fixture accounts remain.
- `git diff --check` passed.
- Interactive browser QA is unavailable: Computer Use returned `No browser is available`. Publication verification uses HTTP responses, deployed asset hashes and Vercel READY state; it must not be represented as a visual browser test.

## Publication evidence

- Source commit: `2fda6b9e8964eefc61d6d7c9f200f50599e525f8`, pushed successfully to `origin/codex/profiles-anime-release` (no force push). This includes existing application changes along with the simplification; `git show --stat 2fda6b9` lists all 75 committed files.
- Vercel project: `prj_6hItFNC8xsaiVl7WDJIKuClcafyy`, team `team_VhQ5rzBjbCTxz1GXFrncZj9d`.
- Production deployment: `dpl_AuK5LHH2vwj8tgAvCyK9tjF125mY`, verified **READY**, no alias error.
- Live URL: https://rewatch.world
- Immutable deployment URL: https://rewatch-dsw0pjx87-sai-eshwar-tadepallis-projects.vercel.app
- Deployment used the authorized connector’s 19-file manifest: the locally built `dist`, existing API handlers and their runtime dependencies. No secret keys or local environment files were uploaded; the compiled client retains its normal public Supabase configuration. Vercel packaged three Node.js API functions and completed deployment.
- Live `/build-info.json` returns the exact source commit. Live HTML is byte-identical to `dist/index.html`. SHA-256 matched for `index-pIODnis3.js`, `index-BN_rE6RE.css`, `recommendation-worker-F3WmGLZG.js`, and `vendor-C9YLuWZD.js`.
- `/`, `/home`, `/storyboard`, `/cuts`, and `/admin/features` return the SPA shell (HTTP 200). These HTTP checks do **not** establish authorization; feature authorization is verified separately by RPC/trigger tests. The shell contains no member data. Protected routes render only after client access and authenticated RPC checks.
- Existing API validations remain live: `/api/music` → 400; `/api/releases?region=XX` → 400; GET `/api/support` → 405. Support delivery is still unconfigured as in the existing implementation; no messages were sent.
- Supabase recorded migration versions `20260913061119` (`feature_access_privacy`) and `20260913061350` (`feature_access_selected_users`). Only these two migrations were applied for this release; preserved historical SQL scripts were not re-applied.
- Final data verification: library, profiles, preferences and follows all unchanged; empty feature role/user lists verified again after publication.

## Limitations and remaining state

No deployment, database or Git blocker remains. Interactive desktop/mobile and signed-in browser visual checks could not run because the session has no available browser. Database role and mutation tests use rollback fixtures rather than real user role changes. All 199 JavaScript tests passed under the documented local Node compatibility setup.

The existing `tmp/` directory remains untracked and untouched. The final report is committed separately from the deployed application commit; this documentation-only update does not change deployed assets.
