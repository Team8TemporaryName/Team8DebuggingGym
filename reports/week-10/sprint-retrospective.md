# SPRINT-10 Sprint Retrospective

## What Went Well

| What went well |
| --- |
| The customer completed all three UAT journeys on the deployed `v0.10.0` release and explicitly accepted each as passing, including the learner's local tests, remote verification, and completion marker in UAT-03. |
| The review resolved several important classroom-workflow ambiguities: folders are assigned to groups, a folder may contain one exercise, students may belong to multiple groups, and folder exports should be group-scoped. |
| The team converted the handoff discussion into explicit decisions and linked the product guide, release status, UAT history, threshold, and meeting evidence from the handoff package. |
| The customer accepted the handoff subject to completing the promised submission materials, preferred a public repository, and confirmed that no VM data export was required before shutdown. |

## What Did Not

| Problem | Root cause |
| --- | --- |
| The handoff package still lacked direct links when the customer opened it, and only about ten minutes remained for the handoff review. | The package was prepared as a pre-meeting draft, but the team did not freeze and link-check a complete customer-facing version before the meeting. |
| UAT-02 encountered an initial generation/regeneration failure and a stale cached draft that could not be opened. The customer also noted that local verification would have been useful in this journey. | The test path was not cleanly reset around a stable, prevalidated exercise, and the UAT's local-verification expectation was not explicit. |
| The customer observed folder-export results that appeared to include students assigned to individual exercises even when the folder itself was not assigned. The CSV was not checked against Moodle or another validator. | The team had not prepared representative multi-group/shared-exercise cases or a verified external CSV contract. The observed behavior also differed from what the source comments described. |
| UT-01 usability testing was not conducted, and no QRT was reviewed during the handoff. | Assignment 8 was skipped, and the final customer review focused on UATs and handoff rather than the missing usability study or individual QRT procedures. |

## Actions

| Action | Owner | Impact | Reason | Carried |
| --- | --- | --- | --- | --- |
| Freeze the customer pack before the review, verify every link, and reserve a separate handoff/read-back block rather than leaving documentation completion to the meeting. | @Magel0n | High | The customer asked where the documentation links were, and the handoff review started with only about ten minutes remaining. | No |
| Prepare stable seeded exercises and run every UAT from a clean installation/account state on the exact release; keep the local-versus-remote checks explicit in the test steps. | @Tedor49 | High | UAT-02 hit generator/cache issues, and the customer suggested local verification would also be useful. | No |
| Verify group-scoped exports with shared exercises and group-specific exercises, then validate the exact identifier/header against the customer's grading system before claiming TOS-05. | @Tedor49 | High | The customer clarified the group scope, but the live export observation and source behavior did not agree and no external validator was run. | No |
| Put usability recruitment, sessions, and a go/no-go checkpoint early in the sprint plan; report a missed study immediately rather than allowing it to disappear from the final evidence. | @Doosuur14 | Medium | UT-01 was not conducted after Assignment 8 was skipped, leaving QR-06 Not verified and no usability measurements. | No |

## Carried Actions

The final sprint does not carry actions into another numbered sprint. Each action carried from the Sprint 9 retrospective is reconciled below.

| Sprint 9 action | Outcome | Evidence |
| --- | --- | --- |
| Correct the extension's default server URL and add a first-install/login smoke check. | **Done.** The customer installed the extension from the deployed application and authenticated as a teacher without the earlier manual URL-scheme correction. | [UAT-01](../../docs/user-acceptance-tests.md#uat-01), [DEC-049](../../docs/decisions.md#dec-049), and [Sprint 10 meeting report](meeting-report.md#user-acceptance-tests). |
| Reproduce and diagnose the local-versus-remote harness discrepancy, then record the verified cause and fix. | **Not done.** UAT-03 local and remote checks passed in this meeting, but the earlier Sprint 9 discrepancy was not reproduced or diagnosed; the meeting does not establish its cause. | [Sprint 10 meeting report](meeting-report.md#user-acceptance-tests). |
| Use a customer-review checklist that reserves time for QRT results and the handoff-expectations question. | **Not done.** The handoff-expectations question was answered, but individual QRT results were not reviewed, and the handoff links were still incomplete when shown. | [Sprint 10 meeting report](meeting-report.md#previous-action-points). |
| Confirm the exercise-set model and Moodle-compatible result CSV schema with the customer, and record the agreed validation contract. | **Not done.** Folder/group semantics and export scope were clarified, but the exact identifier/schema and Moodle or other validator remain unresolved. | [DEC-052–DEC-056](../../docs/decisions.md#dec-052), [CSV contract](customer-pack/csv-contract.md), and [Sprint 10 meeting report](meeting-report.md#open-questions). |

