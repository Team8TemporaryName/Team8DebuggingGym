# Sprint 10 release status

**Checked:** 2026-12-06  
**Product repository:** [Team8DebuggingGym](https://github.com/Team8TemporaryName/Team8DebuggingGym)  
**Release commit:** [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728)

## Published release

The GitHub release [`v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0) was published on 2026-12-06. The Git tag points to commit `bf1aa872e1a396fd4dc4c900182c67e73cda6728`, the merge commit for [PR #159](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/159), which merged the Sprint 10 product changes.

The release code and the customer-agreed post-meeting behavior are not identical in every respect. The customer asked for group-scoped folder exports, group-only folder assignment, and removal of the individual-exercise export option. These decisions are recorded in [DEC-052–DEC-056](../../../docs/decisions.md#dec-052). See the [classroom workflow status](classroom-workflow.md) for what the release exposes and what remains unverified.

## Deployment status

**Confirmed by the operator on 2026-12-06:** the university production VM was running commit `bf1aa872e1a396fd4dc4c900182c67e73cda6728`, matching the published `v0.10.0` tag. The operator confirmation is the source for this status; it is not inferred from the public GitHub release alone.

The customer ran UAT-01, UAT-02, and UAT-03 against this deployed release during the 2026-12-06 review. The [Week 10 meeting report](../meeting-report.md#user-acceptance-tests) and [UAT run history](../../../docs/user-acceptance-tests.md) record all three as Pass. UAT-02 passed on the customer-defined expected result (the student could open the assigned exercise); local verification was not checked in that journey. UAT-03 included local and remote checks.

## UAT and QRT status

- **UAT-01:** Pass — the customer downloaded and installed the extension from the deployed app, signed in as a teacher, and confirmed the teacher functionality.
- **UAT-02:** Pass — after an initial generator/cached-draft problem, the customer created and uploaded a usable exercise, assigned it, and confirmed that the student could open it from **Assigned**. The customer noted that a local check would also have been useful.
- **UAT-03:** Pass — local harness tests passed, remote server verification passed, and the web application showed the completion marker.
- **QRTs checked in Sprint 10:** [QR-02 QRT-02](../../../docs/quality-requirements/qr/QR-02.md#qrt-02) passed in Product Code CI run [47698258825](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/47698258825), executed after the customer meeting. The meeting transcript itself records no QRT procedures or results. See the [QRT evidence summary](quality-evidence.md) for the other historical results and remaining unverified procedures.

## Changelog and project-plan record

The `v0.10.0` section is recorded in `CHANGELOG.md` and linked to the published release. The Sprint 10 plan records the release date and tag, planned/actual velocity of 18, no checked QRs, and the three checked UATs. See [SPRINT-10 / REL-10](../../../docs/project-plan.md#sprint-10).

## Tag protection and handoff decision

The team confirmed that the `v0.10.0` tag is protected. The customer accepted the handoff on the condition that the team complete and submit the promised materials by the assignment deadline ([DEC-057](../../../docs/decisions.md#dec-057)). The customer also preferred to keep the repository public ([DEC-058](../../../docs/decisions.md#dec-058)).

The customer said that VM data did not need to be exported before shutdown; university IT was expected to remove the VM later ([DEC-059](../../../docs/decisions.md#dec-059)). The team's closeout plan is to wait for university IT to perform the VM shutdown/removal rather than initiating it. **No shutdown/removal confirmation or date is available yet**; record the actual date in the private Moodle wrapper after IT confirms completion.
