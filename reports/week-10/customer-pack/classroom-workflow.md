# Classroom workflow: current release and customer-agreed target

This status describes the published `v0.10.0` source at commit [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728), the operator's deployment confirmation, and the behavior observed by the customer during the 2026-12-06 review. The customer-agreed target is distinguished from behavior proven in the released build.

| Role / step | Current release evidence and meeting observation | Handoff status |
| --- | --- | --- |
| Operator deploys the product | The deployment runbook covers staging and production. The operator confirmed before the meeting that the university VM was running the exact tagged commit. The meeting did not run a clean-checkout deployment procedure. | Production release identity confirmed; clean-checkout deployment not independently checked during this handoff. The team is waiting for IT's later VM shutdown/removal. |
| Operator provisions teachers | The initial teacher account is seeded through deployment configuration. | Initial account provisioning is documented; a broader teacher-account lifecycle was not reviewed. |
| Operator imports students | The customer imported the synthetic roster and saw the message that students were recorded for later registration and that no accounts were created. The handler records pending email-to-group membership; a student joins the group after registering with the same email as username. | Partial. Import does not create accounts. The customer did not accept this as completion of the full operator-provisioning workflow. |
| Teacher creates and edits exercises | The teacher can generate drafts, edit them, upload them, and publish exercises. | Present, but UAT-02 encountered an initial generation/regeneration failure and a stale cached draft before a usable exercise was created. |
| Teacher manages groups | The teacher panel can create groups and enroll students. The customer confirmed that one student may belong to multiple groups. | Multi-group membership is a customer-agreed rule ([DEC-053](../../../docs/decisions.md#dec-053)); the meeting did not test a single student's membership in multiple groups. |
| Teacher organizes exercises in folders | The teacher panel can create folders and add exercises. The customer confirmed that a folder may contain one exercise and should still be used for assignment. | Folder creation and adding exercises are present. The customer-agreed assignment rule is to assign folders to groups, not directly to individual students ([DEC-052](../../../docs/decisions.md#dec-052)). The visible assignment panel is group-based, although the folder-assignment API still accepts a student target; that API path does not yet enforce the full customer rule. |
| Teacher assigns work | The UI exposes folder-to-group assignment. The backend also has direct exercise assignment and a folder-assignment API that accepts a student target. | The customer wants assignments to be made through folders assigned to groups, including one-exercise folders. The released API still permits individual assignment, so the customer-agreed rule is not fully enforced by the release. |
| Learner opens and solves assigned work | The customer opened the folder and saw its exercises grouped under the folder name. The customer confirmed that this view was convenient. UAT-02 and UAT-03 passed on the customer review. | Observed and accepted for the demonstrated group/folder view. UAT-02's local verification was not checked in that journey; UAT-03 covered local and server verification. |
| Learner receives a teacher update | The release contains an update/reconciliation path; no local-conflict scenario was run in the Week 10 meeting. | Conflict recovery remains unverified. |
| Teacher exports folder results | The customer observed rows for students assigned to exercises in the folder even though the folder itself was not assigned. The source at the release tag calls a folder-level assignment query and documents folder-assigned students only, which does not match the live behavior described in the meeting. | Behavior discrepancy remains unresolved. The customer decided that export must be scoped to the group assigned to the complete folder ([DEC-054](../../../docs/decisions.md#dec-054)); the team must reproduce and verify this behavior before claiming it is delivered. |
| Teacher exports one exercise's results | The team showed an individual-exercise results export during the meeting. The release source contains an individual-exercise results route/helper. The customer later asked to remove this option and rely on group-based folder exports ([DEC-055](../../../docs/decisions.md#dec-055)). | The removal was a customer decision, not a change included in the published `v0.10.0` release. Do not describe the option as removed. |
| Exercise result labels | The customer considered replacing `e1`, `e2` with exercise titles but preferred to keep the current short labels until a concrete use case is known ([DEC-056](../../../docs/decisions.md#dec-056)). | Keep the short labels for now; this does not establish that the CSV has been validated. |
| Teacher selects shared files | Private reference solutions and the full test suite remain server-side. The teacher panel does not expose a confirmed per-file sharing-selection workflow. | Explicit file-level sharing remains unverified. |
| Operator manages exercise runtime dependencies | A Docker/gVisor verification path is present. | Customer-visible dependency refresh/restart behavior remains unverified. |
| Teacher deletes stored exercises | No settled deletion policy or customer-confirmed permissions were recorded. | Policy remains open. |

## Customer-agreed rules

- A teacher groups one or more exercises in a folder; a one-exercise folder is valid.
- A folder is assigned to a group, not directly to an individual student.
- A student may belong to multiple groups.
- Folder-results export is scoped to the group assigned to the complete folder, so shared exercises do not pull results from unrelated groups into the selected group's export.
- The teacher-facing individual-exercise export option should be removed in favor of group-based folder export.
- Keep `e1`, `e2`, and subsequent short exercise labels for now.

These decisions are recorded in [DEC-052–DEC-056](../../../docs/decisions.md#dec-052) and the [Week 10 meeting report](../meeting-report.md#decisions).

## What the customer actually checked

The customer imported the roster, created a folder, added exercises, viewed the folder export, assigned the folder to group G1, and confirmed that the student saw the folder name with its exercises listed beneath it. The customer also observed two exercises marked as passed. The customer did not validate the CSV against Moodle or another external validator, nor did the meeting verify the import as account provisioning.

## TOS-05

TOS-05 is **Missed** at the end of Sprint 10. The measure includes deployment from a clean checkout, operator-side account provisioning, folder/group assignment, learner solving/submission and update-conflict reconciliation, and a results CSV accepted by Moodle or an agreed validation check. The meeting confirmed the production release identity and demonstrated the learner folder view, but did not demonstrate clean-checkout deployment or operator-created student accounts; group-scoped export was not re-tested after the folder was assigned to G1; the observed export scope discrepancy remains unresolved; the single-exercise export removal was requested but is not in `v0.10.0`; no Moodle/other validator was run; and update-conflict reconciliation was not tested. See the [Week 10 meeting report](../meeting-report.md#open-questions) and [threshold outcome](../../../docs/threshold-of-success.md#tos-05).
