# Stories and Articles

Based on the latest `origin/main` through `0ee45a5`, merged into `codex/profiles-anime-release`.

The web sidebar, mobile centre footer action, and Home composer use one Create chooser: Story or Article. Review creation remains in Your Take.

Stories use database-assigned 24-hour expiry, appear in a Home strip, and are excluded from permanent feeds. Expiry is enforced by `private.can_view_post`, also protecting comments. Expired records are retained privately; no automatic physical deletion is scheduled. Articles remain in the normal Home/profile feed with a headline, body, title mentions, and up to four uploaded images/videos. The Home feed client also skips `content_format='story'` so a Story never renders again as a permanent post.

Both inherit existing profile visibility and post ownership rules. Attachments use the private `post-media` bucket: readers must be allowed to view the containing post. The client downloads authorized blobs rather than publishing public media URLs. Existing posts/reviews are not converted to stories. Stories reference titles via existing @ search; songs linked to a title use that title's poster.

## Release order

1. Apply `supabase/migrations/20260915150000_stories_articles.sql` and `supabase/migrations/20260917034211_exclude_stories_from_feed.sql` to Rewatch's Supabase project `ohgudqjjbloagcztxviz` before deploying the UI.
2. Build and deploy following `docs/DEPLOYMENT.md`; use the existing Rewatch Vercel project/account.
3. Verify Story creation, Article upload, private visibility from a second account, expiry and deletion in production.

Checks: `npm test`, `npm run build`, and Node 24 running `tools/profile-tests/stories-check.mjs` (local PostgreSQL migration/privacy checks).

Failed uploads are cleaned up if publication has not been attempted. If publication's network response is uncertain, uploaded media is retained to avoid breaking a post that may have succeeded. Unattached media requires later retention cleanup. No production migration or deployment is implied by a local build.
