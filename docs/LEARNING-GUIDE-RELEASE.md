# Combined release: creator activity and language names

Creator pages are documented in CREATOR-PAGES-RELEASE.md. This follow-up normalizes language aliases such as te/Telugu and en/English at matching boundaries, shows unique readable admin choices, and excludes unknown language markers from restricted choices. Original catalog metadata and personal records are preserved.

The language-alias migration was applied and verified with rollback-only checks. Known language codes and names match consistently in JavaScript and PostgreSQL. Admin-only policy updates and additional-audio provenance requirements remain enforced. The existing allow-all policy was not changed.

The combined source passes 214 Node tests. The learning guide in output/pdf/rewatch-architecture-learning-guide.pdf contains 20 pages covering the implemented stack, recommendation components, roles, data model, workflows, creator privacy and future work. All pages were rendered and visually checked; text checks exclude private account identifiers. Screenplay sharing remains a future proposal, not an enabled capability.

The guide deliberately records the remaining screen-specific ranking behavior and zero-rating eligibility limitation rather than claiming every recommendation path has already been unified. No runtime LLM or measured recommendation-uplift claim is made.
