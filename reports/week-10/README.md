# Week 10 report — Debugging Gym, Team 8

## Summary

Sprint 10 completed the 18 story points selected for the final sprint. The team released [`v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0) on 2026-12-06, and the operator confirmed before the customer review that the university VM was running the exact release commit [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728).

At the 2026-12-06 customer handoff, the customer accepted UAT-01, UAT-02, and UAT-03 as passing on the deployed release. UAT-02 passed on the stated expected result that the student could open the assigned exercise, but the customer noted that a local check would also have been useful. UAT-03 included local testing, remote server verification, and the web application's completion marker. The customer accepted the handoff on the condition that the team complete and submit the promised materials.

The meeting clarified the target classroom workflow: teachers assign exercise folders to groups; a folder may contain one exercise; students may belong to multiple groups; folder results should be scoped to the group assigned to the complete folder; and the teacher-facing individual-exercise export should be removed. These are recorded as customer decisions, not described as changes already delivered in `v0.10.0`.

[TOS-01–TOS-04](../../docs/threshold-of-success.md) remain Achieved. [TOS-05](../../docs/threshold-of-success.md#tos-05) remains Open because account provisioning, group-scoped export behavior, CSV validation, and learner update-conflict recovery were not all demonstrated. UT-01 usability testing was not conducted because Assignment 8 was skipped; [QR-06](../../docs/quality-requirements/qr/QR-06.md) remains Not verified. No QRT was checked during the handoff.

## Handoff results

The customer accepted the handoff on the condition that the team finalize and submit the promised materials by the assignment deadline ([DEC-057](../../docs/decisions.md#dec-057)). The customer preferred that the repository remain public ([DEC-058](../../docs/decisions.md#dec-058)) and said that VM data did not need to be exported before shutdown; shutdown and later IT removal were sufficient ([DEC-059](../../docs/decisions.md#dec-059)).

The pre-meeting handoff package has been updated with direct links to the product documentation, release, quality evidence, customer guide, UAT records, and issue tracker. The root [`handoff.md`](../../handoff.md) is the customer-facing entry point. The [meeting report](meeting-report.md) records the UAT outcomes, customer decisions, action points, open questions, and disagreements. The [unchanged pre-meeting script](meeting-script.md) and [sanitized transcript](meeting-transcript.md) remain available.

The customer-agreed workflow is not fully implemented or verified in the published tag. The customer observed results from students assigned to individual exercises even when the folder itself was not assigned; the source comments describe folder-level assignment filtering, so the discrepancy remains unresolved. The source also still contains an individual-exercise results route/helper, and the folder-assignment API accepts a student target even though the customer prefers group-only folder assignment. No Moodle or other external CSV validator was run. See the [classroom workflow status](customer-pack/classroom-workflow.md) and [CSV contract](customer-pack/csv-contract.md). TOS-05 therefore remains Open.

The customer did not require a VM data export. The VM shutdown and its actual date have not been confirmed in this public report; the date must be added to the private Moodle wrapper after the operator completes the shutdown. The customer also accepted the Assignment 8 explanation, but this does not change the UT-01 test status.

## Threshold of success results

| Goal | Result at course closeout | Status |
| --- | --- | --- |
| [TOS-01](../../docs/threshold-of-success.md#tos-01) | The customer observed the learner retrieve an assigned exercise, fix the defect, receive a successful server-verification verdict, and see the completion marker at the Sprint 9 review; the Sprint 10 UAT-03 also passed. | **Achieved** |
| [TOS-02](../../docs/threshold-of-success.md#tos-02) | The customer previously accepted the defect/verification behavior after the intended fix passed the harness; no contradictory outcome was observed in the final UAT. | **Achieved** |
| [TOS-03](../../docs/threshold-of-success.md#tos-03) | The customer accepted the minimum usable product candidate during the earlier review. | **Achieved** |
| [TOS-04](../../docs/threshold-of-success.md#tos-04) | The customer previously confirmed that the published documentation site was reachable without cloning the repository. | **Achieved** |
| [TOS-05](../../docs/threshold-of-success.md#tos-05) | The final review clarified assignment and export expectations, but did not demonstrate account provisioning, verified group-scoped CSV export, Moodle validation, update-conflict recovery, and the complete operator–teacher–learner workflow end to end. | **Open** |

The customer said the team had “probably” met the threshold overall. This general comment is not treated as an acceptance of TOS-05 or as a substitute for its specific measures. The maintained [threshold record](../../docs/threshold-of-success.md) retains the supported statuses.

## Coverage

| Deliverable | Evidence |
| --- | --- |
| Sprint 10 plan, velocity, and release | [SPRINT-10 / REL-10](../../docs/project-plan.md#sprint-10), [GitHub release `v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0), and [changelog](../../CHANGELOG.md#0100---2026-12-06) |
| Customer handoff and meeting results | [Root handoff](../../handoff.md), [meeting report](meeting-report.md), [pre-meeting script](meeting-script.md), and [sanitized transcript](meeting-transcript.md) |
| UAT definitions and run history | [User acceptance tests](../../docs/user-acceptance-tests.md) and [Sprint 10 meeting results](meeting-report.md#user-acceptance-tests) |
| Customer decisions | [DEC-049–DEC-059](../../docs/decisions.md#dec-049) |
| Threshold results | [Threshold of success](../../docs/threshold-of-success.md) |
| Customer-facing product guidance | [Customer quick guide](customer-pack/README.md), [classroom workflow status](customer-pack/classroom-workflow.md), and [CSV contract](customer-pack/csv-contract.md) |
| Release and quality evidence | [Release status](customer-pack/release-status.md), [quality evidence](customer-pack/quality-evidence.md), and [historical dashboard evidence](customer-pack/dashboard-evidence.md) |
| Usability study status | [Canonical UT-01 results](../../docs/usability-tests/ut-01/results.md), [UT-01 index](../../docs/usability-tests/README.md), and [QR-06](../../docs/quality-requirements/qr/QR-06.md) |
| Team process and AI use | [Sprint 10 retrospective](sprint-retrospective.md), [project reflection](reflection.md), and [AI usage report](ai-usage.md) |
| Product increment and pre-meeting handoff | [PR #159 — product increment](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/159) and [PR #160 — handoff preparation](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/160) |
| Week 10 closeout documentation | [PR #161 — Submission 10 closeout](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/161) |
| Course closeout tracking | [Issue #158](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/158) |

The final repository-state actions and Moodle submission are post-merge closeout operations tracked in [issue #158](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/158). This report does not claim that the milestones have been closed, open issues/PRs reconciled, private usability materials deleted, or the university VM shut down.

## Contribution

This table records the Week 10 work evidenced by the repository and meeting materials. Meeting attendance and assigned meeting roles are included separately from code and documentation changes.

| Contributor | Recorded contribution |
| --- | --- |
| [@Tedor49](https://github.com/Tedor49) | Authored and merged [PR #159](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/159), which delivered the Sprint 10 product increment. Acted as the observer in the pre-meeting script and guided the customer through the UAT and product demonstrations, as shown in the [meeting transcript](meeting-transcript.md). |
| [@Magel0n](https://github.com/Magel0n) | Prepared and merged [PR #160](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/160), moderated the customer handoff, and prepared the post-meeting report and final course documentation for [issue #158](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/158). |
| [@Doosuur14](https://github.com/Doosuur14) | Assigned as note taker in the [meeting script](meeting-script.md#roles) and listed as a participant in the [meeting transcript](meeting-transcript.md). No separate Week 10 product PR is attributed to this contributor in the reviewed repository record. |
| [@NikitaRUniverse](https://github.com/NikitaRUniverse) | Listed in the planned attending team in the [meeting script](meeting-script.md#roles), but not listed among the transcript participants. No distinct Week 10 PR contribution is identified in the reviewed repository record. This describes the available Week 10 evidence and is not an assessment of contribution outside these artifacts. |

## Deviations

- The planned agenda was 60 minutes; the transcript runs from 00:00:00 to 00:59:03.
- Assignment 10 required an in-person meeting with the customer and the whole team. The transcript records screen-sharing and lists the customer and three team members; it does not establish physical co-location, and it does not list @NikitaRUniverse as a participant. The public evidence therefore does not establish full compliance with the in-person/whole-team requirement.
- UAT-02 was accepted as Pass by the customer, but local verification was not checked in that journey. The result is retained as Pass with the caveat, not silently expanded to include a local test.
- UT-01 was not run because Assignment 8 was skipped. No task outcomes, task times, SEQ, SUS, or participant findings are available. QR-06 remains Not verified.
- No QRT procedure/result was reviewed or run at the Sprint 10 handoff; `REL-10 Checked QRs` remains `None`.
- The source repository contains no Week 8 customer meeting report. The Week 7 report was found and its action points are reconciled in the Week 10 meeting report.
- The customer agreed the group/folder export direction, but no external CSV validator was run and the live folder-export observation was not reconciled with source behavior. The single-exercise export removal and group-only assignment policy were not included in the published `v0.10.0` release.
- The final GitHub repository-state checks, dated private usability-data deletion confirmation, VM shutdown, and matching Moodle PDF/ZIP snapshots remain post-merge/manual operations; they are not reported as complete here.

## Privacy

The customer granted permission for recording, public publication of a sanitized transcript, and private instructor sharing before recording began. The transcript records that the permission exchange itself was not included. The [public transcript](meeting-transcript.md) is the sanitized meeting record.

UT-01 was not conducted, so this submission contains no participant-session measurements or usability findings. Public repository materials do not include credentials, private production addresses, live dashboard URLs, private recording links, or student personal data. Private access details belong in the Moodle wrapper.

The required deletion check for any private usability repository/recording material is not confirmed by the public repository evidence. Do not treat the absence of UT-01 sessions as proof that the private repository or all materials have been deleted. Record the actual deletion outcome and date in the private Moodle wrapper before final submission. The VM's deployed data does not need to be exported before shutdown per [DEC-059](../../docs/decisions.md#dec-059); record the actual shutdown date in the same private wrapper after the operator completes it.
