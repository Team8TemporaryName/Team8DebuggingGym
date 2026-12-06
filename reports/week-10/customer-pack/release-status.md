# Sprint 10 release status

**Checked:** 2026-12-06  
**Product repository:** [Team8DebuggingGym](https://github.com/Team8TemporaryName/Team8DebuggingGym)  
**Current `main` commit:** [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728)

## Published release

The GitHub release [`v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0) was published on 2026-12-06. The Git tag `v0.10.0` points to commit `bf1aa872e1a396fd4dc4c900182c67e73cda6728`, which is the current `main` commit at this check. That commit is the merge commit for [PR #159](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/159), which merged the Sprint 10 product changes.

The release includes the folder and CSV workflows at code level. Their current user-visible boundaries and implementation gaps are described in [classroom workflow status](classroom-workflow.md).

## Deployment status

**Confirmed by the operator on 2026-12-06:** the university production VM is running commit `bf1aa872e1a396fd4dc4c900182c67e73cda6728`, matching the published `v0.10.0` tag. The team's deployment confirmation is the source for this status; it is not inferred from the public GitHub release alone.

The customer review can therefore run UAT-01, UAT-02, and UAT-03 against the deployed `v0.10.0` build. Record the actual runner, build, result, and evidence in the UAT history and Week 10 meeting report. The Sprint 9 results remain separate historical runs on `e72cf6f`.

## Changelog and project-plan record

The `v0.10.0` section is now recorded in `CHANGELOG.md`, linked to the published release, and uses the `#0100---2026-12-06` anchor referenced by the GitHub release description. The Sprint 10 plan records the release date and tag. Its Checked QRs and Checked UATs fields are `None` before the customer review; #158 must replace those values only with evidence from the actual review.

## Tag protection and project-plan record

The team has confirmed that the `v0.10.0` tag is protected. The Sprint 10 plan records `REL-10` as released on 2026-12-06. Its Checked QRs and Checked UATs fields remain `None` until the customer review is complete; #158 must replace those values only with evidence from the actual review.
