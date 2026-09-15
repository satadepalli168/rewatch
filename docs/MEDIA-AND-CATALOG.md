# Media previews and catalog maintenance

YouTube video links (including music.youtube.com/watch links) play through a visible YouTube embed. Admin media entries accept a start time and optional end time in seconds. Previews stop after at most 30 seconds; the external link opens the full video or song. Embedding can be disabled by the uploader or restricted by region. Rewatch does not download or extract audio. Device settings determine whether a YouTube Music link opens the app or browser.

The full tutorial is in Profile → Settings → App guide.

## Mood relationships

`titles.mood_work_key` → `catalog_works.work_key` ← `title_mood_evidence.work_key`.
Private per-user votes also reference `catalog_works.work_key`. This groups original/dubbed editions by media kind and TMDB ID, with the title ID as fallback for manual titles. Historical work keys remain so metadata edits do not discard evidence. Five distinct responses are required before aggregate mood feedback replaces catalog mood tags in scoring. Repeat votes from one user replace their previous response.

## Pre-2000 rule

Apply `database/legacy-studio-credits.sql` before `20260914121000_catalog_release_floor.sql`. Credits come from TMDB production companies matching Disney, Marvel or Lucasfilm. The cutoff is January 1, 2000, using release date and then year. Excluded titles are archived (Deleted in Admin); linked user data remains stored. New imports are subject to the same rule. Studio metadata must be verified before restoring a qualifying title.

For rollback, remove the `enforce_catalog_release_floor` trigger first, then restore only IDs recorded in `private.catalog_floor_archive`. Do not restore unrelated archived titles. Mood relationships are additive and can remain during a frontend rollback.
