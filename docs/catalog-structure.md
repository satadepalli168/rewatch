# Master catalog

`public.titles` is the authoritative movie/show catalog. `id` is the primary key. The unique `(kind, tmdb_id, language)` index prevents duplicate imports while allowing verified language editions.

- `library` references `titles.id` through `title_id`; its primary key is `(user_id, title_id)`. Ratings, watch status, journal notes, Storyboard and personal music moments belong to the user’s entry.
- `public_reviews.title_id` references the same title. Its unique `(user_id, title_id)` prevents duplicate publications. Published review text is a deliberate public snapshot, separate from private journal edits.
- `events.title_id` references the same title. Events contain activity context, not poster/title copies.
- Posters and shared metadata live only on the title record. Storage objects are uploaded under `posters/<title_id>/<unique-file>` and the master row stores the public URL.

All connected screens load `loadTitleCatalog()` and use title IDs to resolve metadata. Browse, collection, detail, recommendations and story sharing use those master records. Catalog refresh and returning to the browser update the snapshot. Offline demo data is used only when no Supabase configuration exists; a connected catalog error never silently falls back to demo titles.

Import scripts preserve uploaded artwork and do not replace existing images with null. Missing source artwork remains a clear placeholder until verified artwork is available. No personal records need copies of poster URLs.

## Shared music

`music_catalog` is the album/song master table. Its `kind` separates albums and songs; `album_id` links songs to albums. Personal moments retain `master_music_id`, notes and preferences, while titles, artists, URLs and artwork resolve from this master. These moment references are currently JSON fields resolved in the app. Admin manages active/deleted records by kind and language.
