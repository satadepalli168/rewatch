# Google requests and separate admin pages

Signed-out app visits resolve to `/login`. Intended local routes are retained through Google OAuth; approved sessions return to their destination. Login has a separate title, canonical and noindex metadata. The Google OAuth callback remains the existing origin URL.

Google account creation establishes identity only. A verified Google user clicks Request access; the request is keyed by auth.uid(), with duplicate requests ignored. Pending and declined users cannot access member data. Admin reviews requests at `/admin/requests`; only approval inserts membership. Existing memberships, test invitations and enrollment settings are preserved. Enrollment was already closed at rollout.

Admin routes: `/admin/settings`, `/admin/requests`, `/admin/subscribers`, `/admin/creators`, and `/admin/database`. Only the active feature mounts, avoiding concurrent catalog, subscriber and creator loads. Settings retains the explicitly labelled automatic-admission toggle for future use.

`database/access-requests.sql` was applied to Rewatch. Private tables have no direct client grants. Definer functions check verified identity or admin status; public wrappers use invoker rights. The informational RLS-without-policy notice for private.access_requests is intentional deny-all: access is through checked RPCs only. See https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy . Existing unrelated advisor warnings were unchanged.

Run the isolated database checks with the PGlite dependency installed under tools/profile-tests: `node tools/profile-tests/access-check.mjs database/access-requests.sql`.

Your Take now removes the obsolete .not-rated event binding that prevented subsequent controls from binding. Review text uses a neutral review prompt; private memories remain in the existing Storyboard editor reached via Personal notes & memories in My journal. Mention/hashtag indexes are generated only when requested. Background catalog refresh is limited to once per five minutes and skipped while editing.

App navigation uses clean paths (`/home`, `/browse`, `/swipe`, `/login`). Legacy hash links are normalized before routing; OAuth token fragments are left intact. Browser Back/Forward and local links use the same history router. Shared story links point to `/film/{id}` on rewatch.world.
