# Classroom workflow: current release status

This record is based on the `v0.10.0` source at commit [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728) and the merged [PR #159](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/159). It is not evidence that this commit is deployed to the university VM.

| Role / step | Current implementation evidence | Handoff status |
| --- | --- | --- |
| Operator deploys the product | A manual deployment runbook covers staging and production on the university VM. | Documented; exact production commit must be confirmed by the operator. |
| Operator provisions teachers | The initial teacher account is seeded through deployment configuration. | Initial account provisioning is documented; a broader teacher-account lifecycle is not confirmed. |
| Operator imports students | The extension's **Manage → Create student accounts → Import students (CSV)** action records pending email-to-group membership for later registration. | Partial. It does not create student accounts; first/second name and course fields are required by the handler but are not used to provision accounts, and the course value is not checked against the schedule. |
| Teacher creates and edits exercises | Teachers can generate drafts, edit, upload, and publish exercises. | Present in the release. |
| Teacher manages groups and assigns exercises | The teacher panel can create groups, manage membership, and assign exercises to individuals or groups. | Present in the release. |
| Teacher organizes exercises in folders | The teacher panel can create folders, add exercises, and assign a folder to a group. The implementation has folder membership records. | Partly present. There is no current API route or teacher-panel action to remove one exercise from a folder; deleting an entire folder is not the same operation. |
| Learner opens and solves assigned work | The Sprint 9 review accepted UAT-02 and UAT-03 on build `e72cf6f`. | Previously accepted on the Sprint 9 build; rerun on the actual deployed `v0.10.0` is still required. |
| Learner receives a teacher update | The release contains an update/reconciliation path; the Sprint 9 review did not run the local-conflict scenario. | Available behavior is documented, but customer conflict recovery remains unverified. |
| Teacher selects shared files | Private reference solutions and the full test suite remain server-side. The teacher panel does not expose a confirmed per-file sharing-selection workflow. | Explicit file-level sharing remains unverified. Do not present private files as teacher-selectable if the interface does not support it. |
| Teacher imports students | The import parser accepts five columns and records an email-to-group mapping for subsequent registration; it does not create the accounts. | Partial workflow; customer should confirm whether this meets the desired operator workflow. |
| Teacher exports folder results | The extension exposes **Manage → Exercise folders → Export folder results (CSV)**. It writes one row per folder-assigned student and one status column per exercise. | Available in the teacher panel; the first column is named `email` but currently contains the application's student username. Moodle/validator acceptance is not established. |
| Teacher exports one exercise's results | An API endpoint for individual-exercise results exists in `app/main.py`, but the extension's teacher panel does not expose a corresponding action. | Endpoint exists; user-facing availability and grading workflow are not established. |
| Operator manages exercise runtime dependencies | A Docker/gVisor verification path is present. The customer-visible dependency refresh/restart behavior was not verified in the Sprint 9 review. | Runtime refresh/restart remains an open operational question. |
| Teacher deletes stored exercises | No settled deletion policy or customer-confirmed permissions are recorded. | Policy remains open. |

## What should be demonstrated

Demonstrate only controls that are present in the deployed build:

- Teacher login, exercise creation/editing/publishing, groups, and assignment.
- Folder creation, adding exercises, and folder-to-group assignment.
- The roster import action with its actual result message: it records students for later registration and does not create accounts.
- Folder-results export, while checking the actual first-column values and any Moodle/validator requirement.

Do not present a CSV template as product output. Do not describe the roster import as account provisioning, the CSV as Moodle-validated, one-exercise export as a teacher-facing action, or folder membership removal as implemented.

## TOS-05

TOS-05 remains **Open pending evidence**. Its measure includes operator setup/account provisioning, teacher exercise-set handling and assignment, learner solving/submission, update reconciliation, and a results CSV accepted by Moodle or an agreed validation check. The implementation and evidence above do not establish that full workflow end to end.

## Earlier operational questions

The Sprint 9 review left open the default extension server URL, learner update conflict reconciliation, explicit file-level sharing, container/dependency refresh and restart behavior, exercise deletion policy, and the handoff's deployed-data requirements. The meeting script asks the customer to settle the items that can change the handoff or the remaining product work.
