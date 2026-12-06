# Sprint 10 release status

**Checked:** 2026-12-06  
**Product repository:** [Team8DebuggingGym](https://github.com/Team8TemporaryName/Team8DebuggingGym)  
**Current `main` commit:** [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728)

## Published release

The GitHub release [`v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0) was published on 2026-12-06. The Git tag `v0.10.0` points to commit `bf1aa872e1a396fd4dc4c900182c67e73cda6728`, which is the current `main` commit at this check. That commit is the merge commit for [PR #159](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/159), which merged the Sprint 10 product changes.

The release includes the folder and CSV workflows at code level. Their current user-visible boundaries and implementation gaps are described in [classroom workflow status](classroom-workflow.md).

## Deployment status

**Not verified from repository evidence.** The university VM deployment is manual, and the public repository does not record that the production instance is serving commit `bf1aa872e1a396fd4dc4c900182c67e73cda6728`.

Before the customer review, the operator must check the deployed version/commit using the team's deployment procedure and record the exact value. Run the three Sprint 10 UATs as tests of `v0.10.0` only if the deployed commit matches the tag. If it does not, do not reuse the Sprint 9 UAT results as Sprint 10 evidence; record the actual situation and follow the review-window/rescheduling rule.

## Changelog and project-plan record

The `v0.10.0` section is now recorded in `CHANGELOG.md`, linked to the published release, and uses the `#0100---2026-12-06` anchor referenced by the GitHub release description. The Sprint 10 plan records the release date and tag. Its Checked QRs and Checked UATs fields are `None` before the customer review; #158 must replace those values only with evidence from the actual review.

## Tag protection and project-plan record

The tag and release are visible, but tag-protection configuration was not verifiable through the available repository read. Confirm protection in GitHub before describing the tag as protected.

The `REL-10` heading in [the project plan](../../../docs/project-plan.md#sprint-10) remains empty pending the post-meeting UAT and quality evidence. Complete its release block in #158, after the meeting, with the actual QRs/UATs checked and the links to the evidence.
