# Owner-only Google access

Production opens on a Google-only login screen. Without a configured Supabase project, the Google button is disabled; there is no production guest bypass. `?design=1` is available only in Vite's development mode for local design checks, and is compiled out of production.

## Required provisioning

1. Create the owner's selected Rewatch Supabase project. Do not apply these files to VyKnotEsh.
2. Apply `database/schema.sql`, `database/rewatch-moments.sql`, then `database/access-control.sql`.
3. Set the owner-provided exact lowercase Gmail address in `private.app_settings.admin_email` using trusted administrative SQL. It starts NULL to deny access until configured. Leave `subscriber_enrollment` false.
4. Configure the Google OAuth provider, using the existing VyKnotEsh Google OAuth client only if the owner elects to reuse it. Add the NEW project's callback URI to that client in Google Cloud. Do not copy the invitation's project URL, database, or API keys.
5. Configure the Before User Created hook to `private.before_user_created`. Disable other sign-in providers and anonymous signups. Allow `https://rewatch-opal.vercel.app` as Site URL and OAuth redirect; add localhost only for development.
6. Set Rewatch's URL and publishable key as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, rebuild, and redeploy.
7. Validate owner's Google login, denied alternate account, subscriber denial of the enrollment RPC, and private library isolation before calling setup complete.

The owner has Admin and Subscriber screens in one session. The server derives owner status from the confirmed email and Google identity in canonical auth records, not client-writable metadata. The owner can open new subscriber registration in Admin. New registrants receive Subscriber access only. Closing registration blocks new accounts; previously admitted subscribers keep access. Enrollment changes are audited in a private table.

The schema is applied to project `ohgudqjjbloagcztxviz` in organization `hubjcbzcusxdkxxinusu` (Rewatch - Personal Cinemate), Free plan, us-west-1. The owner-provided Gmail is configured in the private settings table and enrollment is closed. The Before User Created hook is enabled, email/password and anonymous sign-in are disabled, and production plus local port 5175 return URLs are configured. Twelve starter titles are seeded. Database assertions verified the owner hook, blocked alternate email, blocked non-Google signup, and anonymous membership denial. Security advisors reported only informational notices for intentionally inaccessible private subscriber/audit tables. Google client credentials and callback are configured; owner login and Admin catalog save are verified, and the connected build is deployed. Google Cloud client credentials are configured server-side only.

## Rewatch meter and Director’s Cut

Five rewatch levels are stored separately from the film's star rating. Choose watched status to set a meter. Levels 4–5 add to the rewatch list; level 5 also appears in the personal gallery. Level 1 excludes the film from recommendations.

Director's Cut stores up to 100 song/scene/dialogue/other highlights per film, each with a name, optional creator, HTTPS link, note, tags, and favorite star. Edit, unstar, or remove saved moments from the film dialog. Data lives in the user's RLS-protected library row; local design/demo data remains device-only.

Favorite moments influence other titles using shared film genres, known directors, music genre, and user-supplied mood/genre tags. This does not infer acoustic similarity or match composers without catalog metadata. A song from a never-rewatch film can still influence other recommendations. Repeated stars within the same film do not multiply its influence.

## Admin database console

`database/admin-catalog.sql` is applied. The owner can browse paginated titles, watch journals, and activity. Titles support add/edit and optional poster uploads to the existing poster bucket. Delete sets `deleted_at`; Restore clears it. Authenticated hard-delete privileges are revoked to prevent cascades from erasing journals. Subscribers only read active catalog titles and their own journals/activity; private settings and auth credentials are never exposed by the console.

Google sign-in is enabled in Supabase. The new callback is saved on the existing Google client. Owner login, Admin catalog reads, and a catalog save passed against Supabase. Isolated browser fixtures also verified edit/save and Trash/Restore. Full alternate-account OAuth and cross-user isolation tests have not been exercised with real accounts; database-level hook assertions verified rejection of alternate emails and non-Google signups.
