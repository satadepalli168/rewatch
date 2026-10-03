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

Follow [the canonical contribution and release policy](../CONTRIBUTING.md). Production builds must come from `main`; branch deployments are Preview only. Merge reviewed changes into `main`, then verify the Production SHA and live domain. Never promote a feature branch directly to Production.

## Rollback

Follow the recovery procedure in [CONTRIBUTING.md](../CONTRIBUTING.md#recovery). Prefer a revert on main. Emergency rollback must use a verified commit already in main history, followed by reconciliation of main. Do not delete user data or reset Supabase.

## Automatic catalog operations

See [Automatic catalog updates](AUTOMATIC-CATALOG.md) for the daily 2:00 AM America/Denver GitHub-hosted job, required repository secrets, preservation rules, monitoring and manual reruns. Apply its migration before enabling the schedule. This does not change the main-only Vercel production release path.
