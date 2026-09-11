# Profiles, member reviews and Anime

Profile setup runs after an approved signed-in session loads, including existing accounts without a username. It asks for username, display name, optional bio and explicit public review sharing. Later dismisses it for the current load. Existing profile privacy settings are preserved.

Apply `database/profile-title-reviews.sql` before deploying this frontend. Title review lists read only opted-in, nonremoved journal reviews on public, nonarchived titles through a bounded RPC. Rating sharing is independent. Author profile links require a public profile. Changing the review-sharing preference takes effect on the next list fetch. Private storyboard and memory fields are never returned. Existing explicitly shared story links still use their existing publication records.

Anime is an explicit `Anime` tag in `titles.genres`, not a replacement for `kind=movie|tv`. Admin can add/remove the tag in Genres. Home, Swipe, Browse, Collection and admin offer Anime filters. Search and title metadata use the same tags.

`node --env-file=.env scripts/import-anime.mjs` fetches eight curated titles. The generated `catalog-import/anime-batch.sql` inserts missing records and adds only the Anime tag to existing active records. It preserves all other existing fields and archived records. Import has been prepared, not applied.

Validation: `npm test`, `npm run build`, and `tools/profile-tests/profile-reviews-check.mjs` with the isolated PGlite runtime. Database RPC and anime import require write access; production deployment is pending.
