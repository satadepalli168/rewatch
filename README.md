# Rewatch — Personal Cinemate

A personal, non-commercial project with free membership (subject to owner-controlled enrollment). The source code is open source under the MIT license, allowing anyone to use, modify, and share it, including commercially. Third-party content retains its own rights.

A movie and show journal with mood-based discovery, related-title recommendations, music discovery, and shareable Reviews.

- Complete app guide: features, architecture, setup, data model, APIs, testing, and operations.
- Backend module guide: feature boundaries and how to add an API.
- Master catalog: title identities and shared artwork.
- Deployment runbook: production accounts, environment variables, release checks, and rollback.
- Recommendation evidence: signals, baselines, offline metrics, model gates, experiments, retention, and incident response.
- Live app: https://rewatch.world/

## Working on Rewatch

All tools and contributors follow [CONTRIBUTING.md](CONTRIBUTING.md). Production deploys from `main` through Vercel. See [deployment details](docs/DEPLOYMENT.md) and [Lovable setup](docs/LOVABLE.md).

## Local development

Use Node 22 or newer. Run npm ci, copy .env.example to .env.local, and set the two public VITE_SUPABASE values for Rewatch. Then run npm run dev.

Without Supabase configuration, /?design=1#home is a development-only demo. It has separate device-local data and cannot show production poster uploads.

npm test
npm run build

Never put server-only credentials in VITE variables. Rewatch uses its own Supabase project; do not apply its migrations to VyKnotEsh.

## Current release

Rewatch includes multi-title vibes, Reviews, profile post layouts, pinned profile highlights, comments, an in-app visual guide, and Story/Article creation. Stories are stored per user and expire from the frontend after 24 hours. Release source: 939f913.

Release marker: owner-authored deployment for saieshwartadepalli06.
