# Week 09 report

## Summary

Sprint 9 completed fifteen user stories, US-22–US-36, with **73 story points** recorded across the Sprint 9 milestone. The product increment was presented to the customer at the review recorded as 2026-12-01. The [meeting report](meeting-report.md#user-acceptance-tests) records all three user acceptance journeys as passing: UAT-01 (teacher installs the extension and logs in), UAT-02 (teacher creates and assigns an exercise), and UAT-03 (student solves an exercise). UAT-01 needed the server URL scheme to be added manually; UAT-03 encountered a local harness failure, while remote server verification succeeded and the web app displayed the completion marker. The UAT record currently identifies the reviewed build as `e72cf6f`, but GitHub's commit timestamps postdate the recorded review date; the exact build identity therefore remains unverified (see [Deviations](#deviations)).

The review settled [DEC-038–DEC-040](../../docs/decisions.md#dec-038) for the three UAT outcomes, [DEC-041](../../docs/decisions.md#dec-041) for the operator/teacher account responsibilities, [DEC-042](../../docs/decisions.md#dec-042) for explicit file-level sharing, and [DEC-043](../../docs/decisions.md#dec-043) for moving the TOS-01 and TOS-05 deadlines to the end of Sprint 10. [TOS-01](../../docs/threshold-of-success.md#tos-01) is Achieved; [TOS-05](../../docs/threshold-of-success.md#tos-05) remains Open.

The [quality plan](../../docs/project-plan.md#quality-requirement-testing-plan) was not updated from the review: the meeting report says individual QRT results were not reviewed, so no new Sprint 9 quality check is claimed. The handoff question was not asked. The customer review established useful preparation evidence, but the handoff expectations and the remaining TOS-05 workflow still need attention in Sprint 10.

**Release status:** `REL-09` has not yet been published. The latest published release found in the repository is [v0.6.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.6.0). The `REL-09` plan heading is intentionally left without a `Released` claim until its protected tag and GitHub Release exist.

## Quality plan results

The table below reflects the current testing plan. The customer review did not inspect individual QRT results, so the last recorded results remain unchanged.

| Status | QR / QRT | Last checked | Testing plan | Evidence |
| --- | --- | --- | --- | --- |
| Passes | [QR-02](../../docs/quality-requirements/qr/QR-02.md) / [QRT-02](../../docs/quality-requirements/qr/QR-02.md#qrt-02) | [SPRINT-06](../../docs/project-plan.md#sprint-06) | [Quality Requirement Testing Plan](../../docs/project-plan.md#quality-requirement-testing-plan) | [CI testability evidence](../week-06/qr-02-qr-03-automated-qrt-evidence.md#qr-02-qrt-02--ci-testability) |
| Passes | [QR-03](../../docs/quality-requirements/qr/QR-03.md) / [QRT-03](../../docs/quality-requirements/qr/QR-03.md#qrt-03) | [SPRINT-06](../../docs/project-plan.md#sprint-06) | [Quality Requirement Testing Plan](../../docs/project-plan.md#quality-requirement-testing-plan) | [Workspace cleanup evidence](../week-06/qr-02-qr-03-automated-qrt-evidence.md#qr-03-qrt-03--local-verification-workspace-cleanup) |
| Passes | [QR-05](../../docs/quality-requirements/qr/QR-05.md) / [QRT-01](../../docs/quality-requirements/qr/QR-05.md#qrt-01) | [SPRINT-06](../../docs/project-plan.md#sprint-06) | [Quality Requirement Testing Plan](../../docs/project-plan.md#quality-requirement-testing-plan) | [Staging diagnosability evidence](../week-06/qr-05-qrt-01-evidence.md) |
| Not verified | [QR-01](../../docs/quality-requirements/qr/QR-01.md) / [QRT-01](../../docs/quality-requirements/qr/QR-01.md#qrt-01) | None | [Quality Requirement Testing Plan](../../docs/project-plan.md#quality-requirement-testing-plan) | None |
| Not verified | [QR-03](../../docs/quality-requirements/qr/QR-03.md) / [QRT-04](../../docs/quality-requirements/qr/QR-03.md#qrt-04) | None | [Quality Requirement Testing Plan](../../docs/project-plan.md#quality-requirement-testing-plan) | None |
| Not verified | [QR-04](../../docs/quality-requirements/qr/QR-04.md) / [QRT-05](../../docs/quality-requirements/qr/QR-04.md#qrt-05) | None | [Quality Requirement Testing Plan](../../docs/project-plan.md#quality-requirement-testing-plan) | None |
| Not verified | [QR-06](../../docs/quality-requirements/qr/QR-06.md) / [QRT-01](../../docs/quality-requirements/qr/QR-06.md#qrt-01) | None | [Quality Requirement Testing Plan](../../docs/project-plan.md#quality-requirement-testing-plan) | None |

There are no QRT rows currently marked `Fails` or `Dropped`. The three passing rows were last checked in Sprint 6; the remaining four rows have no recorded check.

## Threshold review

These are the goals that were Open when the Sprint 9 customer review began.

| Goal | Observed result | Status after review |
| --- | --- | --- |
| [TOS-01](../../docs/threshold-of-success.md#tos-01) | The customer observed the learner retrieve the assigned exercise, fix the intended defect, receive a successful remote-verification verdict, and see the completion marker. [UAT-03](../../docs/user-acceptance-tests.md#uat-03), [DEC-040](../../docs/decisions.md#dec-040). | Achieved |
| [TOS-05](../../docs/threshold-of-success.md#tos-05) | The full operator–teacher–learner workflow, including account provisioning, exercise-set handling, update reconciliation, and validated CSV export, was not demonstrated end to end. The customer agreed to move its deadline to the end of Sprint 10. [DEC-043](../../docs/decisions.md#dec-043). | Open |

## Handoff preparation

The customer was **not asked** what they expect to receive at handoff. The Week 9 meeting report records this as an action for the next customer meeting, so no unconfirmed handoff requirements are presented as agreed.

**Ready:** the customer reviewed the working increment on the university VM; all three UAT journeys passed on `e72cf6f`; the UAT record, decisions, meeting report, and permitted sanitized transcript are in the public repository.

**Still missing or requiring confirmation:** the customer's handoff expectations and access requirements; the operator-side student import and teacher-account process; the final exercise-set and CSV validation contract; explicit file-level sharing behavior; the extension's default server URL correction; diagnosis of the local-versus-remote harness discrepancy; and the QRT review. The Week 9 action list records the owners and follow-ups in the [meeting report](meeting-report.md#action-points). TOS-05 remains Open. The Sprint 9 release is also not yet published.

## Coverage

| Deliverable | Where |
| --- | --- |
| Sprint plan | [`docs/project-plan.md#sprint-09`](../../docs/project-plan.md#sprint-09) and [`docs/project-plan.md#sprint-10`](../../docs/project-plan.md#sprint-10) |
| UAT record | [`docs/user-acceptance-tests.md`](../../docs/user-acceptance-tests.md) |
| Sprint 9 UAT run | [`reports/week-09/meeting-report.md#user-acceptance-tests`](meeting-report.md#user-acceptance-tests) |
| `REL-09` | [`docs/project-plan.md#rel-09`](../../docs/project-plan.md#rel-09); tag and GitHub Release are pending |
| Meeting script | [`reports/week-09/meeting-script.md`](meeting-script.md) |
| Meeting report | [`reports/week-09/meeting-report.md`](meeting-report.md) |
| Meeting transcript | [`reports/week-09/meeting-transcript.md`](meeting-transcript.md); public sanitized-transcript permission was granted |
| Sprint retrospective | [`reports/week-09/sprint-retrospective.md`](sprint-retrospective.md) |
| AI usage | [`reports/week-09/ai-usage.md`](ai-usage.md) |

## Contribution

The table reflects the repository's Sprint 9 issue assignments, merged pull requests, and meeting attendance. It does not infer code or documentation work from meeting attendance alone.

| Contributor | Recorded contribution |
| --- | --- |
| [@Tedor49](https://github.com/Tedor49) | Responsible for US-22–US-36 (issues [#127–#141](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues?q=is%3Aissue+milestone%3A7)); prepared and merged the product increment in [PR #146](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/146). |
| [@Magel0n](https://github.com/Magel0n) | Accountable for the Sprint 9 stories; prepared the UAT and review work in [PR #147](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/147), recorded the customer review in [PR #148](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/148), and handled issues [#142](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/142) and [#144](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/144). |
| [@NikitaRUniverse](https://github.com/NikitaRUniverse) | Attended the customer review, as recorded in the [meeting report](meeting-report.md#metadata). No separate Sprint 9 PR contribution is identified in the reviewed repository record. |
| [@Doosuur14](https://github.com/Doosuur14) | Attended the customer review, as recorded in the [meeting report](meeting-report.md#metadata). No separate Sprint 9 PR contribution is identified in the reviewed repository record. |

## Repository evidence

### Merged pull requests

| Pull request | Scope |
| --- | --- |
| [#146](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/146) | Sprint 9 product increment and deployment preparation; merged as `e72cf6f`. |
| [#147](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/147) | Three UAT definitions and Sprint 9 review script; merged as `140c7a1`. |
| [#148](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/148) | Sprint 9 UAT outcomes, meeting report/transcript, decisions, and threshold updates; merged as `ba8ab06`. |

### Main-branch checks

The following checks completed against current `main` at `ba8ab06a7843e095235239ff85c9a0e1a4f03747`, before this report PR.

| Check | Result | Run |
| --- | --- | --- |
| Link check (Lychee) | Success on rerun (attempt 2) | [Run 46975494078](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/46975494078) |
| Markdown check | Success | [Run 46975493593](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/46975493593) |
| Actionlint | Success | [Run 46975493476](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/46975493476) |
| Documentation deployment | Success | [Run 46975493431](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/46975493431) |
| Product code CI | Success | [Run 46975493603](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/46975493603) |

## Deviations

- The customer review took place on 2026-12-01. The live Sprint 9 milestone due date is 2026-11-28; Assignment 9 Part 1 specifies 2026-11-29. The report records the actual meeting date rather than implying the planned date was met.
- The review did not examine individual QRT results and did not ask the handoff-expectations question. No new QRT result is claimed, and the handoff question remains a Sprint 10 action.
- No public Week 7 or Week 8 customer meeting report is present; the `reports/week-08/` directory is absent. The Sprint 9 meeting report records this limitation and an action to locate any missing notes.
- **Reviewed-build identity needs confirmation:** the meeting report and UAT rows record `e72cf6f` as the build reviewed on 2026-12-01. GitHub records that merge commit as created on 2026-12-02 at 19:54 UTC; the PR #146 head commit `7fdc224` was also created on 2026-12-02 at 19:47 UTC. Neither commit existed at the time of the recorded review. The meeting report describes a locally prepared build supplied directly to the VM, so the customer outcomes remain recorded, but the exact source/build hash must be confirmed before treating it as verified. See [the recorded merge commit](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/e72cf6febc4944f5bca97e4f2ddbaad3dff8e4bf), [the PR head commit](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/7fdc22493e7f3baafa88afb0649103977d8561fe), and [PR #146](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/146).
- No `v0.7.0` tag/release was present when the closeout was prepared; the `REL-09` section remains unfilled rather than claiming an unpublished release. The latest published release found is `v0.6.0`.
- The project plan previously had no Sprint 9 planned-velocity field. The value 73 was backfilled by summing the current Story Points fields of the 15 user stories in milestone #7; it is a reconstruction, not a contemporaneous planning record.
- The provisional `SPRINT-10` plan section is now present. Its GitHub milestone still needs to be verified or created before Sprint 10 issues are scheduled.
- This report is prepared from the available Sprint 9 records. No separate Sprint 9 retrospective discussion record or complete team-wide AI-use log was found; both files state the limits of the evidence available.

## Privacy

This report adds no private-only material. The customer permitted publication of the sanitized transcript. No recording URL, test password, production address, dashboard/backend address, or credential is included here; those private values belong in the Moodle submission wrapper.
