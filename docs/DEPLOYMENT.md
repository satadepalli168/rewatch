# Historical deployment notes

For current architecture and operational instructions, see [the app guide](APP-GUIDE.md). Deployment IDs and test counts below are historical snapshots.

# Deployment status

Production: https://rewatch-opal.vercel.app
Vercel project: `rewatch` (`prj_6hItFNC8xsaiVl7WDJIKuClcafyy`)
Deployment: `dpl_GDbT3mKHYBKNLuD8eXeLrxn8UNMn` — READY
Application source commit: `f64e52a`

The production build was uploaded through the connected Vercel tool. Automatic GitHub deployments are not linked. Public Supabase configuration is baked into this Vite build from ignored `.env.local`; no secret/service-role key is in the browser.

Supabase project: `ohgudqjjbloagcztxviz`, organization `hubjcbzcusxdkxxinusu` (Rewatch - Personal Cinemate), Free plan ($0/month), us-west-1. Schema, owner-only access, signup hook, Admin catalog policies, and 12 starter titles are applied. Google is the only enabled sign-in provider; public enrollment remains closed. The owner's Gmail has both Admin and Subscriber views.

The approved Google callback was saved on the existing Google client, preserving VyKnotEsh’s callback. Local owner login, Admin catalog reads and an unchanged catalog save passed against Supabase. The production Google login completed successfully and rendered the owner's authenticated dashboard with Admin and Subscriber controls.

19 unit tests and the production build pass. Isolated browser fixtures verified catalog edit/save and Trash/Restore without changing real catalog data. The complete Telugu catalog import still needs a TMDB read token. Gemini enrichment is not enabled; see CATALOG-UPDATES.md.

## Login and home screens

Use `/#login` for the Google login screen and `/#home` for the personal home. Signed-in members can open Login without ending their session, then use **Open my home** to return. Signed-out or unapproved accounts cannot access the personal home through a direct link. Home navigation, the account button, and browser Back/Forward support these screens.

## Latest screen and feed update

Production deployment `dpl_6xJC14qGQ2DCG4PxZ7WSwuYWsqm4` is READY at https://rewatch-opal.vercel.app/. Includes dedicated Login/Home links, persistent swipe preferences, Saved/Hidden lists, five-language swipe discovery from 2000, and full-catalog search with save controls. `swipe_preferences` migration is applied. Build and 25 tests pass. See `SWIPE-FEED.md` for cooldown behavior and catalog limits.

Streaming filter update: production deployment `dpl_Ah9Bav8o2J8dop77p4azxC9Z665P` is READY. Kannada, country selection, and seven service filters are published. Build and 30 tests pass. Bulk streaming/Kannada import is prepared but has NOT run because TMDB_READ_TOKEN is missing; see STREAMING-IMPORT.md.
