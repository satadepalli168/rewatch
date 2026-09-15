# Rewatch contribution and release policy

This is the shared source of truth for Lovable, Cursor, Codex, other editors, and manual work. Read this before changing code. Tool-specific instructions must point here and must not define a different deployment path.

## Fixed project identity

- Repository: https://github.com/satadepalli168/rewatch
- Production branch: `main`
- GitHub user: `satadepalli168`
- Owner-authored commit email: `satadepalli168@gmail.com`
- Vercel account and manual redeployer: `saieshwartadepalli06`
- Vercel project: `rewatch` in `sai-eshwar-tadepallis-projects`
- Live URL: https://rewatch.world
- Supabase project: `ohgudqjjbloagcztxviz`

Do not change these identities or services unless the owner explicitly requests it. Never apply Rewatch migrations to VyKnotEsh. Never commit secrets, temporary reports, or user data.

## One release path

1. Fetch the latest `main` before starting. Preserve other contributors' changes. Develop on a branch based on current `main`.
2. Keep code, migrations, and documentation in this repository. Run `npm ci`, `npm test`, and `npm run build` for application changes. Documentation-only changes need link and diff review.
3. Open a pull request targeting `main`. Check its diff and Preview deployment. Resolve conflicts with current `main` and rerun affected checks.
4. Review required database migrations and apply them to Rewatch in timestamp order. Prefer changes compatible with the currently deployed frontend. Record which migrations were applied.
5. Merge through the authorized `satadepalli168` GitHub account. For owner-authored local commits, use `satadepalli168` and `satadepalli168@gmail.com`. Preserve legitimate existing authorship; do not rewrite history or impersonate another contributor to bypass access checks. If a tool authors commits as a bot, use the owner's merge into `main` for the production release.
6. Vercel Production must build the merged `main` commit. Feature branches are Preview only. Do not promote feature-branch deployments to Production or publish a separate Lovable-hosted copy as the production app.
7. Verify Vercel is Ready, the deployment source SHA matches the intended `main` commit, and `rewatch.world` points to it. Check sign-in, Home, Swipe, Search, Profile, creation, comments, mobile navigation, and both themes for relevant app releases.
8. Report the merge commit, deployment status, and any unapplied migration or failed check. A branch push or Preview alone is not a live release.

## Editor setup

- Codex and compatible agents: read root `AGENTS.md` and this file.
- Cursor: the always-applied rule in `.cursor/rules/release-workflow.mdc` points here.
- Lovable: connect this repository and copy the instruction in `docs/LOVABLE.md` into project knowledge. Use a feature branch and a pull request to `main`; do not let a separate publish flow replace Vercel Production.
- Manual contributors and other editors: start with this file and `docs/DEPLOYMENT.md`.

Repository instructions guide tools; they cannot force external project settings. Keep Vercel's production branch set to `main`. If repository protection is available, require pull requests and successful checks for `main`.

## Recovery

Prefer a revert pull request on `main`, then deploy that commit. In an outage, an emergency Vercel rollback may select a previously verified commit already in `main` history; immediately reconcile `main` with a revert and verify the next deployment. Never reset the database or delete user data to roll back application code.
