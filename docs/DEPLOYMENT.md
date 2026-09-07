# Deployment status

Production: https://rewatch-opal.vercel.app

Vercel project: `rewatch` (`prj_6hItFNC8xsaiVl7WDJIKuClcafyy`)
Team: `sai-eshwar-tadepallis-projects`
Deployment: `dpl_6cc4Ju18fSpCSbUtr5NE6Eymw3M3`
Source commit: `86f718e`

The verified Vite production output was uploaded through the connected Vercel deployment tool. The site is READY and its rendered dashboard was checked in the browser. This deployment uses device-local demo storage. Automatic GitHub deployments have not been linked yet.

Supabase setup is waiting for the owner to create a separate organization (their selected preference). Once its name is provided, confirm project pricing, create the Rewatch project, apply the schema and seed, configure Google OAuth, and rebuild/redeploy with the project's URL and publishable key. Do not use the invitation database.

The Telugu catalog import still requires a TMDB read token.

## Prepared update — not deployed

The next build adds the five-level rewatch meter, Director’s Cut favorites and recommendation signals, Google-only entry, and an owner-only subscriber-registration switch. All 16 unit tests and the production build pass. Browser checks verified meter saving, starred-song persistence, recommendation changes, and the login screen.

Production deployment was blocked by automatic approval review: publishing before Google OAuth is configured would replace the working demo with a disabled login screen. The deployment above remains live. Finish Supabase/owner setup before publishing, or obtain explicit approval for the temporary inaccessible state. See ACCESS-SETUP.md for the unapplied migrations and configuration.
