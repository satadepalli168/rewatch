# Social profile extension

Rewatch uses vanilla JavaScript/Vite, hash routes and Supabase Google login. `member_profiles` already stores display name, bio, subscriber discoverability and separate sharing flags. `library` is the canonical per-user/title record for status, rating, written take, interest and rewatch. `public_reviews` holds deliberately published reviews. Private `events` includes recommendation context and must not be exposed wholesale. Admin authorization uses `private.is_admin()` against canonical Google accounts. There is no existing username, avatar, follow graph or creator verification.

Extend `member_profiles`, retain its sharing flags, and add a separate default-off public visibility flag. Usernames become permanent after selection. Profile pages use `/profile/{username}` and paginated child routes. Existing `#profile` remains the owner settings entry. The four stats link to watched, reviews, following and followers. Read APIs return explicit safe fields, join existing titles once, filter and paginate in Postgres, and never return user UUIDs or auth metadata. Existing rewatch picks are favorites; interested titles are labelled honestly rather than inventing likes. Activity uses only safe summaries of existing title events.

Explore gets a scoped action group; unrelated layouts and recommendation logic stay intact.

## Routes and data

- `/profile/{username}` with `/watched`, `/reviews`, `/following`, `/followers`, `/watchlist`, `/favorites`, `/interested` child pages.
- Watched filters persist in the query string: genre, language, decade, minimum rating, sort, streaming country/service and page. Sorting supports release year, rating, title, and most recently updated. The existing app does not record a definitive viewing date, so this is not labelled “watched date.”
- `social_profile`, `profile_entries`, `profile_people`, `search_social_profiles`, `social_follow`, `set_creator`, `review_creator_cards` RPCs expose explicit safe fields. Content pages return 24 entries; user lists return 20. Follow counts reflect people visible to the viewer.
- Existing profiles choose a permanent username in My Profile settings. Public viewing is a separate opt-in; each existing sharing checkbox remains enforced.
- Avatar is an optional HTTPS image URL, with an initial when absent. Browser-native share falls back to copying a canonical profile link.
- Creator badges enrich published review pages in one batched request. There is no existing comment/discussion system to extend.

## Validation and rollout

`node --test` runs application tests. The isolated Postgres suite is in `tools/profile-tests`: `npm ci && npm test`. It runs only against an in-memory Postgres runtime with disposable fixtures; it never writes production test users.

The `social_profiles_and_follow_graph` migration was applied to the existing Rewatch Supabase project. Old profiles remain private. No user ownership-column grant was added; profile saves use owner-scoped update/insert. The profile-follows table intentionally has no direct client grants/policies and is accessed only through the checked RPCs. Existing unrelated Supabase advisor warnings were not changed.

Public profile metadata is updated by the SPA. Server-rendered social preview images are not part of this Vite application. The existing catch-all rewrite handles direct paths and refreshes.
