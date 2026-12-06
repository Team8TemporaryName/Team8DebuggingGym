# Week 10 report — Debugging Gym, Team 8

## Summary

Sprint 10 completed the 18 story points selected for the final sprint. The team released [`v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0) on 2026-12-06, and the operator confirmed before the customer review that the university VM was running the exact release commit [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728). Product code remains frozen at that tag; this closeout PR changes documentation and course records only.

At the 2026-12-06 customer handoff, the customer accepted UAT-01, UAT-02, and UAT-03 as passing on the deployed release. UAT-02 passed on the stated expected result that the student could open the assigned exercise, but the customer noted that a local check would also have been useful. UAT-03 included local testing, remote server verification, and the web application's completion marker. The customer accepted the handoff on the condition that the team complete and submit the promised materials.

The meeting clarified the target classroom workflow: teachers assign exercise folders to groups; a folder may contain one exercise; students may belong to multiple groups; folder results should be scoped to the group assigned to the complete folder; and the teacher-facing individual-exercise export should be removed. These are recorded as customer decisions, not described as changes already delivered in `v0.10.0`.

[TOS-01–TOS-04](../../docs/threshold-of-success.md) are Achieved. [TOS-05](../../docs/threshold-of-success.md#tos-05) is Missed: the final measure was not met because account provisioning, verified group-scoped export, CSV validation, and update-conflict recovery were not all demonstrated. UT-01 was not run because Assignment 8 was skipped; [QR-06](../../docs/quality-requirements/qr/QR-06.md) remains Not verified. QR-02 QRT-02 was checked after the meeting by Product Code CI run [47698258825](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/47698258825); no other individual QRT execution/results are documented for Sprint 10.

## Handoff results

The customer accepted the handoff on the condition that the team finalize and submit the promised materials by the assignment deadline ([DEC-057](../../docs/decisions.md#dec-057)). The customer preferred that the repository remain public ([DEC-058](../../docs/decisions.md#dec-058)) and said that VM data did not need to be exported before shutdown; shutdown and later IT removal were sufficient ([DEC-059](../../docs/decisions.md#dec-059)).

The pre-meeting handoff package has been updated with direct links to the product documentation, release, quality evidence, customer guide, UAT records, and issue tracker. The root [`handoff.md`](../../handoff.md) is the customer-facing entry point. The [meeting report](meeting-report.md) records the UAT outcomes, customer decisions, action points, open questions, and disagreements. The [unchanged pre-meeting script](meeting-script.md) and [sanitized transcript](meeting-transcript.md) remain available.

The Week 10 review clarified the desired classroom workflow, but the release did not demonstrate every part of TOS-05's measure. The observed folder-export scope discrepancy, pending-registration behavior of roster import, requested removal of individual-exercise export, and the CSV validation boundary are documented in the [classroom workflow status](customer-pack/classroom-workflow.md) and [CSV contract](customer-pack/csv-contract.md). The threshold outcome is recorded as Missed; these details are kept in the supporting pages rather than repeated here.

The customer did not require a VM data export. The team will wait for university IT to carry out the VM shutdown/removal and will not initiate shutdown itself. No IT confirmation/date is available yet; record the actual date in the private Moodle wrapper when confirmed. The customer accepted the Assignment 8 explanation, but this does not change the UT-01 test status.

## Threshold of success results

| Goal | Result at course closeout | Status |
| --- | --- | --- |
| [TOS-01](../../docs/threshold-of-success.md#tos-01) | The customer observed the learner retrieve an assigned exercise, fix the defect, receive a successful server-verification verdict, and see the completion marker at the Sprint 9 review; the Sprint 10 UAT-03 also passed. | **Achieved** |
| [TOS-02](../../docs/threshold-of-success.md#tos-02) | The customer previously accepted the defect/verification behavior after the intended fix passed the harness; no contradictory outcome was observed in the final UAT. | **Achieved** |
| [TOS-03](../../docs/threshold-of-success.md#tos-03) | The customer accepted the minimum usable product candidate during the earlier review. | **Achieved** |
| [TOS-04](../../docs/threshold-of-success.md#tos-04) | The customer previously confirmed that the published documentation site was reachable without cloning the repository. | **Achieved** |
| [TOS-05](../../docs/threshold-of-success.md#tos-05) | The final review clarified the group/folder workflow, but the defined end-to-end measure was not met: clean-checkout deployment and operator-side account provisioning were not demonstrated; group-scoped export was not verified after the folder assignment; CSV validation and update-conflict recovery remained incomplete or unverified. | **Missed** |

The customer said the team had “probably” met the threshold overall. This qualified project-level comment is recorded, but it did not explicitly settle the individual TOS-05 measure. Under the course's threshold rule, TOS-05 is Missed because its defined measure was not met by the end of the final sprint. See the maintained [threshold record](../../docs/threshold-of-success.md).

## Coverage

| Deliverable | Evidence |
| --- | --- |
| Sprint 10 plan, velocity, and release | [SPRINT-10](../../docs/project-plan.md#sprint-10), [REL-10](../../docs/project-plan.md#rel-10), [GitHub release `v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0), and [changelog](../../CHANGELOG.md#0100---2026-12-06) |
| Customer handoff meeting results | [Meeting report](meeting-report.md), [pre-meeting script](meeting-script.md), and [sanitized transcript](meeting-transcript.md) |
| UAT definitions and run history | [User acceptance tests](../../docs/user-acceptance-tests.md) and [Sprint 10 meeting results](meeting-report.md#user-acceptance-tests) |
| Customer decisions | [DEC-049–DEC-059](../../docs/decisions.md#dec-049) |
| Threshold results | [Threshold of success](../../docs/threshold-of-success.md) |
| Customer-facing product guidance | [Customer quick guide](customer-pack/README.md), [classroom workflow status](customer-pack/classroom-workflow.md), and [CSV contract](customer-pack/csv-contract.md) |
| Release and quality evidence | [Release status](customer-pack/release-status.md), [quality evidence](customer-pack/quality-evidence.md), and [historical dashboard evidence](customer-pack/dashboard-evidence.md) |
| Usability study status | [Canonical UT-01 results](../../docs/usability-tests/ut-01/results.md), [UT-01 index](../../docs/usability-tests/README.md), and [QR-06](../../docs/quality-requirements/qr/QR-06.md) |
| User-facing README | [Root README](../../README.md) |
| Team process and AI use | [Sprint 10 retrospective](sprint-retrospective.md), [project reflection](reflection.md), and [AI usage report](ai-usage.md) |
| Product increment and pre-meeting handoff | [PR #159 — product increment](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/159) and [PR #160 — handoff preparation](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/160) |
| Week 10 closeout documentation | [PR #161 — Submission 10 closeout](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/161) |
| Final repository state | Pending: close SPRINT-09/10, clear assignments and milestones from open issues, resolve all other PRs, and verify final `main`; tracked in [issue #158](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/158). |
| Repository and CI evidence | [PR #161 checks](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/161/checks); final `main` checks must be verified after merge in the [Actions list filtered to main](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions?query=branch%3Amain). |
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

- The meeting took place on the hard-deadline day, 2026-12-06. The planned agenda was 60 minutes; the transcript runs from 00:00:00 to 00:59:03, and only about ten minutes remained for the handoff review. The post-meeting closeout therefore had a compressed schedule.
- Assignment 10 required an in-person meeting with the customer and the whole team. The meeting was held remotely, not in person, because of time constraints. The transcript lists @Magel0n, @Tedor49, @Doosuur14, and the Customer; @NikitaRUniverse is not listed as a participant. The in-person and whole-team requirements were not met.
- UAT-02 was accepted as Pass by the customer, but local verification was not checked in that journey.
- The customer did not give an explicit accept/reject verdict for each of US-37, US-38, and US-39. PR #159 had closed those stories on merge, but that is not a customer verdict under the course rule. The issues have been reopened pending explicit verdicts; the Week 10 meeting report records what was demonstrated and what remained unresolved. The result is retained as Pass with the caveat, not silently expanded to include a local test.
- UT-01 was not run because Assignment 8 was skipped. No task outcomes, task times, SEQ, SUS, or participant findings are available. QR-06 remains Not verified.
- QR-02 QRT-02 passed in Product Code CI run [47698258825](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/47698258825), executed after the meeting during SPRINT-10; `REL-10 Checked QRs` therefore lists QR-02. No other QRT run/outcome is documented for Sprint 10. The plan retains two other historical Pass results last checked in SPRINT-06 and four tests still Not verified. UATs and feature demonstrations do not provide the procedure-specific measurements required to record those remaining QRTs as checked.
- The source repository contains no Week 8 customer meeting report. The Week 7 report was found and its action points are reconciled in the Week 10 meeting report.
- The customer agreed the group/folder export direction, but no external CSV validator was run and the live folder-export observation was not reconciled with source behavior. The single-exercise export removal and group-only assignment policy were not included in the published `v0.10.0` release.
- The final GitHub repository-state checks, dated private usability-data deletion confirmation, IT-owned VM shutdown/removal, and matching Moodle PDF/ZIP snapshots remain post-merge/manual operations; they are not reported as complete here. The course requires VM shutdown before submission, so this remains pending until IT confirms the actual shutdown date.

## Privacy

The customer granted permission for recording, public publication of a sanitized transcript, and private instructor sharing before recording began. The transcript records that the permission exchange itself was not included. The [public transcript](meeting-transcript.md) is the sanitized meeting record.

UT-01 was not conducted, so this submission contains no participant-session measurements or usability findings. Public repository materials do not include credentials, private production addresses, live dashboard URLs, private recording links, or student personal data. Private access details belong in the Moodle wrapper.

No private-only material was committed to the public repository as part of this Submission 10 closeout.

The required deletion check for any private usability repository/recording material is not confirmed by the public repository evidence. Do not treat the absence of UT-01 sessions as proof that the private repository or all materials have been deleted. Record the actual deletion outcome and date in the private Moodle wrapper before final submission. The VM's deployed data does not need to be exported before shutdown per [DEC-059](../../docs/decisions.md#dec-059); the team will wait for IT to carry out shutdown/removal and record the actual date in the private wrapper once confirmed.
