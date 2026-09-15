# Rewatch — Personal Cinemate


A personal, non-commercial project with free membership (subject to owner-controlled enrollment). The source code is open source under the [MIT license](LICENSE), allowing anyone to use, modify, and share it, including commercially. Third-party content retains its own rights.


A movie and show journal with mood-based discovery, related-title recommendations, music discovery, and shareable Reviews.


- [Complete app guide](docs/APP-GUIDE.md): features, architecture, setup, data model, APIs, testing, and operations.
- [Backend module guide](backend/README.md): feature boundaries and how to add an API.
- [Master catalog](docs/catalog-structure.md): title identities and shared artwork.
- [Deployment runbook](docs/DEPLOYMENT.md): production accounts, environment variables, release checks, and rollback.
- [Recommendation evidence](docs/RECOMMENDATION-EVIDENCE.md): signals, baselines, offline metrics, model gates, experiments, retention, and incident response.
- [Live app](https://rewatch.world/)


## Local development


Use Node 22 or newer. Run `npm ci`, copy `.env.example` to `.env.local`, and set the two public `VITE_SUPABASE_*` values for Rewatch. Then run `npm run dev`.


Without Supabase configuration, `/?design=1#home` is a development-only demo. It has separate device-local data and cannot show production poster uploads. Use the configured master catalog to verify real titles.


```sh
npm test
npm run build
```


Never put server-only credentials in `VITE_*` variables. Rewatch uses its own Supabase project; do not apply its migrations to VyKnotEsh.


## Current release


Rewatch includes multi-title vibes, Reviews, profile post layouts, pinned profile highlights, comments, and an in-app visual guide. Production operations are recorded in the deployment runbook. Release source: `f3fdb38`.


Release: timed media previews, expanded app guide, mood relationships and pre-2000 cleanup (source 99c05a8).
