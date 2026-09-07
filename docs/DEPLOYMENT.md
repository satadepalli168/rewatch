# Deployment status

Production: https://rewatch-opal.vercel.app

Vercel project: `rewatch` (`prj_6hItFNC8xsaiVl7WDJIKuClcafyy`)
Team: `sai-eshwar-tadepallis-projects`
Deployment: `dpl_6cc4Ju18fSpCSbUtr5NE6Eymw3M3`
Source commit: `86f718e`

The verified Vite production output was uploaded through the connected Vercel deployment tool. The site is READY and its rendered dashboard was checked in the browser. This deployment uses device-local demo storage. Automatic GitHub deployments have not been linked yet.

Supabase project `ohgudqjjbloagcztxviz` is created in the separate Rewatch - Personal Cinemate organization (`hubjcbzcusxdkxxinusu`), Free plan ($0/month), us-west-1. Schema, owner access policy, signup hook, and 12 starter titles are applied. The local build uses this project URL and publishable key through ignored `.env.local`. Google OAuth credentials and the callback registration are pending before deployment. The invitation database was not changed.

The Telugu catalog import still requires a TMDB read token.

## Prepared update — not deployed

The next build adds the five-level rewatch meter, Director’s Cut favorites and recommendation signals, Google-only entry, and an owner-only subscriber-registration switch. All 16 unit tests and the production build pass. Browser checks verified meter saving, starred-song persistence, recommendation changes, and the login screen.

Production deployment was blocked by automatic approval review: publishing before Google OAuth is configured would replace the working demo with a disabled login screen. The deployment above remains live. Finish Supabase/owner setup before publishing, or obtain explicit approval for the temporary inaccessible state. See ACCESS-SETUP.md for the unapplied migrations and configuration.

Google OAuth callback to register on the existing Google web client: `https://ohgudqjjbloagcztxviz.supabase.co/auth/v1/callback`. Retain VyKnotEsh’s existing callback. The user must enter the client ID and secret in the Rewatch Google provider form and save it.

Supabase Google provider is now enabled. Login testing currently fails at Google with `redirect_uri_mismatch`; the new callback is prepared in the Google Cloud client form and awaits approval to save. Admin catalog migration is applied. Updated production build and 19 unit tests are being verified; production remains the previous demo.
