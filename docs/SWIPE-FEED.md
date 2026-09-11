# Swipe choices and catalog search

The swipe catalog includes movies from 2000 onwards in Telugu, Hindi, English, Tamil, and Malayalam. Language buttons do not imply the catalog is complete; the live database currently contains a starter catalog. No new bulk import is included in this change.

- **Don’t recommend:** permanently hides the title from Home and Swipe recommendations, until restored from Hidden titles.
- **Recommend later / swipe left:** hides it from recommendations for seven days.
- **Save / swipe right:** adds it to Saved list and makes it eligible for recommendations after 24 hours, with a saved-title ranking boost. Eligibility is evaluated when the feed renders, with no background notification.
- Saving is independent of the watched status and rewatch meter. Saving a hidden title keeps it hidden until explicitly restored.
- Search covers every active title loaded from the database, independent of the current swipe filters. Search results and title details let members save and remove titles anytime.

Preferences live in the existing owner-protected `library` rows (`saved`, `feed_hidden`, `recommend_after`, `interested`). Interested and not-interested swipes are also appended to `public.swipe_queue` in order (`enqueue_swipe_choice` / `next_swipe_queue`) so recommendation intake can read a simple FIFO of taste signals. Apply `database/swipe-preferences.sql` and `database/swipe-queue.sql` after the existing schema migrations on a new project. Existing membership and ownership policies remain in force. Library rows are loaded in pages so preferences are not lost after the first 1,000 titles.

Tests cover hide/restore, cooldown boundaries, saved preference ranking, exhausted feeds, and the five-language/year eligibility filter.
