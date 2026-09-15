# Rewatch repository instructions

## Release identity

- GitHub repository: `satadepalli168/rewatch`
- Commit author email: `satadepalli168@gmail.com`
- GitHub user: `satadepalli168`
- Vercel project owner/account: `saieshwartadepalli06`
- Redeploy and promote production releases from the `saieshwartadepalli06` Vercel account.

## Release workflow

1. Pull the latest branch before making changes.
2. Keep application code and Supabase migrations in this repository.
3. Run `npm test` and `npm run build` before release.
4. Push through `satadepalli168` using `satadepalli168@gmail.com` as commit author email.
5. Verify the Vercel build in `saieshwartadepalli06` before promoting `rewatch.world`.

## Project boundaries

- Rewatch Supabase project: `ohgudqjjbloagcztxviz`.
- Do not apply Rewatch migrations to VyKnotEsh.
- Do not commit secrets, local reports, temporary files, or user data.
- Preserve existing features and pull latest GitHub code before replacing or merging work.

## Production checks

Verify sign-in, Home, Swipe, Search, Profile, Story/Article creation, comments, mobile navigation, and light/dark themes after deployment.
