# Reviews, mentions, and ratings

Shared story images use “Here is my rewatch review of this film,” then the title, numeric rating, and review paragraphs. The separate rewatch verdict is still used for existing recommendation preferences and publication validation, but is not the headline of the shared image.

Review and share editors suggest available cast/director/crew names after @. Names use searchable handles such as @EmmaStone; missing names can be entered as #Name. Hashtags support Unicode letters and combining marks, including Telugu. Mentions are catalog labels, not verified social accounts or notifications. Clickable links are available in rendered reviews; exported PNGs contain plain text.

Type @Name or #Tag into the top search field or click a review token to search. Search returns exact token matches from published reviews plus the signed-in user's own private journal, labeled separately. Public review requests use existing read permissions. No private review is published through search. Candidates are paginated in batches of 30, so sparse exact matches may require Next.

Ratings use a 0.25–5 slider in quarter-point steps. Unrated remains null and Clear rating restores null. Updated validation applies to journal saves and published reviews; display text preserves fractional values. Before deploying these changes, apply supabase/migrations/20260908043711_quarter_point_ratings.sql to the Rewatch database. This widens both rating columns to numeric and restricts values to quarter-point increments. The local migration has not been applied to production.

Icon help appears on pointer hover and keyboard focus, dismisses on Escape, and describes icon actions. It is attached to modal dialogs when necessary so the helper remains visible above the dialog backdrop.
