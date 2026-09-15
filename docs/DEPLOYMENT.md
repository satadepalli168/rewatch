# Rewatch deployment runbook

Use this runbook for every production release of **Rewatch — Personal Cinemate**.

## Production services

- GitHub repository: `satadepalli168/rewatch`
- Vercel account: `saieshwartadepalli06`
- Vercel project: `rewatch`
- Production URL: <https://rewatch.world>
- Supabase project reference: `ohgudqjjbloagcztxviz`

Do not connect the Vercel project to an older Rewatch fork or deploy Rewatch migrations to the VyKnotEsh Supabase project.

## Required Vercel environment variables

Set these for **Production**, **Preview**, and **Development** unless a variable is explicitly limited to server-side jobs:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Browser-safe | Rewatch Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser-safe | Supabase publishable key used by the web client |
| `TMDB_READ_TOKEN` | Server only | Release-date and catalog metadata requests |

The import variables `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `IMPORT_REGION`, and `IMPORT_FROM_YEAR` belong only in trusted server or local import environments. Never prefix a secret with `VITE_`.

## Release workflow

1. Pull the release branch and confirm the working tree contains only intended changes.
2. Run `npm ci`, `npm test`, and `npm run build` with the Rewatch environment configured.
3. Review Supabase migrations in `supabase/migrations/`. Apply unapplied migrations in timestamp order and run any matching rollback-safe checks in `database/test-*.sql`.
4. Push the reviewed commit to `satadepalli168/rewatch`.
5. Confirm Vercel builds the commit with the GitHub owner identity. Private repositories on the Hobby plan can block commits whose author is not recognized as the project owner.
6. Open the Preview deployment and verify sign-in, Home, Swipe, Search, Profile, post creation, comments, profile pins, mobile navigation, and both themes.
7. Promote the verified deployment to Production.
8. Open <https://rewatch.world> in a fresh session and verify the production deployment SHA and primary workflows.

## Rollback

If a frontend release fails after promotion, open the last known-good Vercel deployment and promote it to Production. If a database migration is involved, use only its documented reversible cleanup; do not delete user data or reset the Supabase project. Record the failed commit, migration, and observed error before preparing the corrective release.
