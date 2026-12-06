# Sprint 10 customer review and handoff report

## Metadata

- **Date:** 2026-12-06
- **Duration:** 59 min 03 sec, measured from the first to last timestamp in the transcript; the pre-meeting script planned a 60-minute slot. The meeting took place on the submission deadline day, leaving a compressed post-meeting closeout window.
- **Participants:** @Magel0n, @Tedor49, @Doosuur14, Customer. @NikitaRUniverse is not listed as a participant in the transcript.
- **Presented:** The deployed web application and VS Code extension; UAT-01, UAT-02, and UAT-03; student CSV import; groups and exercise folders; folder and single-exercise results export; the student folder view; release and handoff materials.
- **Reviewed build:** [`v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0), commit [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728). The operator had confirmed before the meeting that the production VM was running this exact tag commit; the transcript does not capture a spoken full-hash read-back.
- **Recording permission:** Granted before recording began.
- **Public sanitized-transcript permission:** Granted before recording began.
- **Private instructor-sharing permission:** Granted before recording began; the transcript's permission note says the exchange itself is not included.
- **Meeting format:** Remote/online. The team did not meet in person because of time constraints; screen-sharing is recorded in the transcript.
- **Transcript:** [meeting-transcript.md](meeting-transcript.md)
- **Unchanged pre-meeting script:** [meeting-script.md](meeting-script.md)

## Previous action points

| Action | Outcome | Decision |
| ------ | ------- | -------- |
| [Week 7 action points](../week-07/meeting-report.md#action-points): “Conduct the UT-01 usability sessions with the recruited participants and record the results (task outcomes, time, SEQ, SUS, themes, severity).” | Not done. Assignment 8 was skipped; no UT-01 sessions or participant measurements were produced. The canonical result record says Not run, and QR-06 remains Not verified. | None. See [UT-01 results](../../docs/usability-tests/ut-01/results.md) and [QR-06](../../docs/quality-requirements/qr/QR-06.md). |
| [Week 7 action points](../week-07/meeting-report.md#action-points): “Finalize the survey instrument and the numerical satisfaction threshold after usability testing, per DEC-029.” | Not done. Without UT-01 results, the satisfaction instrument/threshold follow-up was not completed. | None; [DEC-029](../../docs/decisions.md#dec-029) remains the original focus-metric decision, not a measured result. |
| [Week 7 action points](../week-07/meeting-report.md#action-points): “Introduce at least one web-site task into the user-acceptance test design, per DEC-038.” | Done. UAT-01 uses the web app to download the extension; UAT-03 checks the web application's completion marker. | [DEC-038](../../docs/decisions.md#dec-038); see [UAT definitions](../../docs/user-acceptance-tests.md). |
| [Week 7 action points](../week-07/meeting-report.md#action-points): “Complete the container-isolation refresh/restart prototype that was not finished this sprint, per DEC-033.” | Not done. The [container-isolation research note](../../docs/research/container-isolation.md) records the current server-side sandbox and limitations, but no customer-visible per-exercise refresh/restart behavior was demonstrated at this handoff. | None. The operational question remains open. |
| [Week 9 action points](../week-09/meeting-report.md#action-points): “Correct the extension's default server URL so the teacher does not need to add the missing scheme manually.” | Done for the reviewed release: the customer installed the extension from the deployed app and signed in without making the previous manual URL correction. | [UAT-01](../../docs/user-acceptance-tests.md#uat-01), [DEC-049](../../docs/decisions.md#dec-049), [PR #159](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/159), and [task #156](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/156). |
| [Week 9 action points](../week-09/meeting-report.md#action-points): “Define operator-side student-account import and the teacher's student/group assignment workflow.” | Partly done. The customer imported the CSV and observed the pending-registration message; no accounts were created by the import. The folder-to-group workflow was demonstrated, but the complete account lifecycle was not accepted as delivered. | [DEC-052](../../docs/decisions.md#dec-052) and [DEC-053](../../docs/decisions.md#dec-053) clarify group assignment and multi-group membership; the account-provisioning part of the TOS-05 measure was not met. The implementation and carry-forward work was grouped under [task #156](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/156) and [PR #159](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/159). |
| [Week 9 action points](../week-09/meeting-report.md#action-points): “Verify the teacher update/commit action and the learner's reconciliation flow when local work conflicts with an update.” | Not done. The meeting did not exercise a local-conflict scenario. | None; keep the update/reconciliation question open. |
| [Week 9 action points](../week-09/meeting-report.md#action-points): “Clarify exercise-set semantics and agree the Moodle result CSV schema/validation with the customer.” | Partly done. The customer clarified folder/group assignment, export scope, single-exercise export preference, and short column labels. The final CSV identifier/schema was not agreed and no external validator was run. | [DEC-052](../../docs/decisions.md#dec-052)–[DEC-056](../../docs/decisions.md#dec-056); CSV validation remains open. See [task #156](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/156) and [PR #159](https://github.com/Team8TemporaryName/Team8DebuggingGym/pull/159) for the implementation increment. |
| [Week 9 action points](../week-09/meeting-report.md#action-points): “Define explicit file-level sharing for public tests, private tests, and harness files; document any part deferred beyond the release.” | Not done. File-level sharing was not reviewed in this meeting and remains unverified. | None. |
| [Week 9 action points](../week-09/meeting-report.md#action-points): “Ask the customer what they expect to receive at handoff.” | Done. The customer accepted the handoff subject to finalizing the documentation and submission, preferred that the repository remain public, and said no VM data export was required before shutdown. | [DEC-057](../../docs/decisions.md#dec-057), [DEC-058](../../docs/decisions.md#dec-058), and [DEC-059](../../docs/decisions.md#dec-059). |
| [Week 9 action points](../week-09/meeting-report.md#action-points): “Review the QRT procedures and update the quality plan only where test evidence supports a result.” | Not evidenced during the meeting: the transcript and meeting materials contain no itemized QRT results. After the meeting, Product Code CI run [47698258825](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/47698258825) checked QR-02 QRT-02 successfully; the plan and REL-10 record that single Sprint 10 check. The other QRTs have no new Sprint 10 evidence. | [QR-02 QRT-02](../../docs/quality-requirements/qr/QR-02.md#qrt-02); see the [Quality Requirement Testing Plan](../../docs/project-plan.md#quality-requirement-testing-plan). |
| [Week 9 action points](../week-09/meeting-report.md#action-points): “Locate any Week 7/8 meeting notes and reconcile any outstanding customer actions or questions not represented in the public repository.” | Partly done. The [Week 7 meeting report](../week-07/meeting-report.md) exists and its action points/open questions are reconciled above and below. No Week 8 customer meeting report was found in the repository. | None; the Week 8 record remains unavailable in the public repository. |

## Previous open questions

| Question | Answer | Decision |
| -------- | ------ | -------- |
| [Week 7 open question](../week-07/meeting-report.md#open-questions): “How should a student reconcile local work when a teacher's update is too large for an automatic Git-stash application or produces conflicts?” | Not discussed or tested. The release's update path was not exercised with a local-conflict scenario. | None; see the [classroom workflow status](customer-pack/classroom-workflow.md). |
| [Week 7 open question](../week-07/meeting-report.md#open-questions): “What is the exact submission flow and what CSV structure or validation contract must teacher exports satisfy?” | Partly clarified: the customer chose group-scoped folder export and kept `e1`/`e2` labels, but the exact identifier/schema and Moodle or other validator remain unresolved. See the [CSV contract](customer-pack/csv-contract.md). | [DEC-054](../../docs/decisions.md#dec-054) and [DEC-056](../../docs/decisions.md#dec-056). |
| [Week 7 open question](../week-07/meeting-report.md#open-questions): “Should teachers be able to delete server-stored exercises, and if so, who may delete which exercises and how prominent should the action be?” | Not discussed at this review; the deletion policy and permissions remain open. | None. |
| [Week 7 open question](../week-07/meeting-report.md#open-questions): “How does the operator create, invite, and manage teacher and student accounts?” | Partly answered: CSV import records a pending email-to-group association for later self-registration; it does not create an account. Teacher provisioning and the full account lifecycle remain unresolved. See the [classroom workflow status](customer-pack/classroom-workflow.md). | None; [DEC-052](../../docs/decisions.md#dec-052) and [DEC-053](../../docs/decisions.md#dec-053) concern group assignment, not account provisioning. |
| [Week 7 open question](../week-07/meeting-report.md#open-questions): “Which survey questions, scale, sample, and satisfaction threshold will be used for the focus metric?” | Not answered. UT-01 was not run and no satisfaction data were collected. | None. |
| [Week 9 open question](../week-09/meeting-report.md#open-questions): “What is the final exercise-set model, and how should a teacher assign one or more exercises to individuals and groups?” | Resolved: a folder may contain one or more exercises, including one exercise; the customer prefers assigning the folder to a group rather than an individual student. | [DEC-052](../../docs/decisions.md#dec-052). |
| [Week 9 open question](../week-09/meeting-report.md#open-questions): “What is the exact Moodle-compatible CSV schema and validation contract?” | Partly answered: exports should be scoped to the group assigned to the whole folder and retain short `e1`/`e2` labels, but the exact identifier and external validator remain unresolved. See the [CSV contract](customer-pack/csv-contract.md). | [DEC-054](../../docs/decisions.md#dec-054) and [DEC-056](../../docs/decisions.md#dec-056). |
| [Week 9 open question](../week-09/meeting-report.md#open-questions): “How should learner work be preserved and reconciled when a teacher publishes an exercise update?” | Not tested. The meeting did not exercise local-conflict reconciliation. | None. |
| [Week 9 open question](../week-09/meeting-report.md#open-questions): “Which files should be shared with students, and how should teachers select them?” | Not discussed; the release does not establish a confirmed per-file selection workflow. | None. |
| [Week 9 open question](../week-09/meeting-report.md#open-questions): “Who provisions teacher accounts, and what is the exact operator import process?” | Partly answered: roster import reserves student email-to-group membership but does not create accounts. The full teacher/student account lifecycle remains unresolved. | None. |
| [Week 9 open question](../week-09/meeting-report.md#open-questions): “What should the customer receive at handoff, and what access or operating information is required?” | Answered for this handoff: the customer accepted the handoff subject to finalizing the materials, preferred a public repository, and said no VM data export was required before IT shutdown/removal. See [handoff.md](../../handoff.md). | [DEC-057](../../docs/decisions.md#dec-057), [DEC-058](../../docs/decisions.md#dec-058), and [DEC-059](../../docs/decisions.md#dec-059). |
| [Week 9 open question](../week-09/meeting-report.md#open-questions): “What survey questions, scale, sample, and satisfaction threshold should define the focus metric?” | Not answered; UT-01 was not run and no satisfaction data were collected. | None. |
| [Week 9 open question](../week-09/meeting-report.md#open-questions): “What is the expected deletion policy for server-stored exercises?” | Not discussed at this review; deletion policy and permissions remain unresolved. | None. |
| [Week 9 open question](../week-09/meeting-report.md#open-questions): “Which container/dependency model and refresh/restart behavior are needed for teacher-created exercises?” | The existing container research and verification path remain documented, but no per-exercise refresh/restart behavior was demonstrated or validated at the handoff. | None; see the [container-isolation research note](../../docs/research/container-isolation.md). |

## Summary

- The customer accepted all three UAT journeys on the deployed `v0.10.0` build. UAT-02 passed after the team/customer replaced an unusable generated draft; local verification was not checked in that journey. UAT-03 passed local tests, remote server verification, and the web-app completion check.
- The customer clarified the classroom workflow: group-assigned folders (including one-exercise folders), students may belong to multiple groups, and folder exports should be scoped to the group assigned to the complete folder.
- The customer asked to remove the single-exercise export option, keep the short `e1`/`e2` result labels for now, and rely on group-based folder export. The release still contains the individual-exercise results route/helper, and the observed folder-export behavior did not match the source's stated scope.
- The customer accepted the handoff subject to finalizing and submitting the promised links and artifacts; the repository should remain public, and no export of VM data is required before shutdown.
- The customer said the Assignment 8 explanation in the handoff was sufficient; this does not change the test status. In the closing discussion, the customer said the team had “probably” met its threshold of success overall. That qualified project-level comment is recorded, but the individual TOS-05 measure was not demonstrated as met; the final threshold record assesses it against its stated measure. UT-01 was Not run, QR-06 remains Not verified, and the transcript/linked materials do not record itemized QRT executions or outcomes for Sprint 10.

## User acceptance tests

The operator had confirmed before the review that the university VM was running release [`v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0), commit [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728). The customer drove the three UAT journeys on that deployment.

| Test | Runner | Build | Result | Evidence and decision |
| ---- | ------ | ----- | ------ | --------------------- |
| [UAT-01](../../docs/user-acceptance-tests.md#uat-01) | Customer | `v0.10.0` (`bf1aa872e1a396fd4dc4c900182c67e73cda6728`) | Pass | The customer downloaded the VSIX from the web app, installed it in VS Code, signed in as a teacher, and confirmed teacher functionality. [DEC-049](../../docs/decisions.md#dec-049) |
| [UAT-02](../../docs/user-acceptance-tests.md#uat-02) | Customer | `v0.10.0` (`bf1aa872e1a396fd4dc4c900182c67e73cda6728`) | Pass, with caveat | Initial generation/regeneration failed and a cached draft could not be opened; the customer created a new usable exercise, uploaded it, assigned it to a student, and confirmed the student could open it in **Assigned**. The customer said local verification would also have been useful, but explicitly called the test a pass. [DEC-050](../../docs/decisions.md#dec-050) |
| [UAT-03](../../docs/user-acceptance-tests.md#uat-03) | Customer | `v0.10.0` (`bf1aa872e1a396fd4dc4c900182c67e73cda6728`) | Pass | Local harness tests passed, remote server verification passed all harness cases, and the web application showed the solved checkmark. [DEC-051](../../docs/decisions.md#dec-051) |

Sprint 10 product-story review:

| Story | What the customer saw or said | Story verdict recorded at the meeting |
| --- | --- | --- |
| [US-37: Organize exercises into folders](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/153) | The customer created a folder, added exercises, assigned it to group G1, and said the learner folder view was convenient. The transcript does not show the customer checking the remove-exercise criterion or explicitly accepting/rejecting the complete story. | No explicit accept/reject verdict was recorded. The story is reopened pending a customer verdict. |
| [US-38: Import students from a CSV roster](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/154) | The customer imported a CSV and saw the message that no accounts were created and students were reserved for later registration. The import did not meet the story's stated need to add the class without individual registration. | No explicit accept/reject verdict was recorded. The story is reopened pending a customer verdict and resolution of the account-provisioning gap. |
| [US-39: Export student task results](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/155) | The customer requested group-scoped folder export, removal of individual-exercise export, and retention of short `e1`/`e2` labels. The group-scoped export was not re-run after the folder was assigned to G1. | No explicit accept/reject verdict was recorded for the complete story; the current behavior was not accepted as the final requested workflow. The story is reopened pending implementation/verification and a customer verdict. |

The customer decisions [DEC-052](../../docs/decisions.md#dec-052)–[DEC-056](../../docs/decisions.md#dec-056) record the scope changes, not acceptance of the stories as implemented. PR #159 merged and closed the three issues without a separate customer-verdict comment. The issues have therefore been reopened rather than treating a code merge as customer acceptance. No acceptance or rejection DEC was fabricated.

## Decisions

- [DEC-049: Accept UAT-01 as passing after the customer installs the v0.10.0 extension and authenticates as a teacher.](../../docs/decisions.md#dec-049)
- [DEC-050: Accept UAT-02 as passing after the student opens the assigned exercise, while recording that local verification was not checked in this journey.](../../docs/decisions.md#dec-050)
- [DEC-051: Accept UAT-03 as passing after local checks, server-side verification, and the web-app completion marker all succeed.](../../docs/decisions.md#dec-051)
- [DEC-052: Assign exercise folders to groups, not directly to individual students, and allow a folder to contain a single exercise.](../../docs/decisions.md#dec-052)
- [DEC-053: Allow a student to belong to more than one group.](../../docs/decisions.md#dec-053)
- [DEC-054: Export folder results only for students in the group assigned to the complete folder.](../../docs/decisions.md#dec-054)
- [DEC-055: Remove the single-exercise results export option from the teacher-facing workflow and rely on group-based folder exports instead.](../../docs/decisions.md#dec-055)
- [DEC-056: Keep `e1`, `e2`, and subsequent exercise-column labels in the results CSV for now.](../../docs/decisions.md#dec-056)
- [DEC-057: Accept the handoff on the condition that the team finalizes and submits the promised materials by the submission deadline.](../../docs/decisions.md#dec-057)
- [DEC-058: Keep the product repository public for the course closeout.](../../docs/decisions.md#dec-058)
- [DEC-059: Do not export the university VM's deployed data before shutdown; shutdown and later IT removal are sufficient.](../../docs/decisions.md#dec-059)

## Action points

| Action | Owner | Due |
| ------ | ----- | --- |
| Finalize the handoff links, meeting report, UAT/threshold records, and Submission 10 report, then submit the assignment. | @Magel0n | Week 10 |
| Complete the required private usability-data/repository/recording deletion procedure and place the actual dated confirmation in the private Moodle wrapper. | @Magel0n | Week 10 |
| Await the university IT department's shutdown/removal of the VM; the team will not initiate shutdown. Record the actual IT confirmation/date in the private Moodle wrapper. No VM data export is required. | @Magel0n | Week 10 |
| Preserve the group-only folder assignment and group-scoped export decisions, and describe unimplemented or unverified parts as limitations rather than claiming they are delivered. | @Magel0n | Week 10 |
| Conduct UT-01 usability sessions and record task outcomes, task times, SEQ/SUS, themes, and severity; retain the Not run status if the sessions cannot be completed. | @Doosuur14 | Week 10 |
| Finalize the satisfaction survey instrument and numerical threshold once usability evidence exists; otherwise document the unresolved measure. | @Magel0n | Week 10 |
| Complete or explicitly defer the container-isolation refresh/restart prototype and record its limitation. | @Doosuur14 | Week 10 |
| Define and implement the operator-side teacher/student account-provisioning boundary; the current roster import only reserves email-to-group membership for later registration. | @Tedor49 | Week 10 |
| Verify the learner's update/reconciliation flow when a teacher update conflicts with local work, or retain it as an unverified limitation. | @Tedor49 | Week 10 |
| Agree the results CSV identifier and complete an external Moodle or other agreed validation check; keep compatibility unclaimed without this evidence. | @Magel0n | Week 10 |
| Define and verify explicit file-level sharing for public tests, private tests, and harness files, or retain the limitation. | @Tedor49 | Week 10 |
| Implement and verify folder-results filtering by the group assigned to the whole folder, and remove the single-exercise export option as requested. | @Tedor49 | Week 10 |

## Open questions

| Question | What it would change | Follow-up |
| -------- | -------------------- | -------- |
| Does the deployed folder-results export consistently include only students in the group assigned to the complete folder? | Whether the release meets the new group-scoped export decision. | Reproduce the behavior seen in the meeting against the tagged build; do not mark it verified based on the source comment alone. |
| What exact identifier and column schema does Moodle or the agreed validator require? | Whether the `email` column and `e1`/`e2` matrix are acceptable for grading. | Run the actual output through the customer's validator before claiming TOS-05. |
| Will the roster-import workflow be extended to provision accounts, or is pending self-registration sufficient? | The operator/teacher account lifecycle. | Define the account-provisioning boundary; current import does not create accounts. |
| Should UAT-02's written scope remain “student can open assigned exercise,” or should a local run be added as an explicit step? | Whether local verification is part of UAT-02 rather than only UAT-03. | Keep the actual result as Pass; record the customer's local-check suggestion for a future test-definition decision. |
| How should learner work be preserved and reconciled when a teacher update conflicts with local changes? | The update/reconciliation workflow and TOS-05. | Scenario not run; remains open. |
| Which files should teachers explicitly share with learners? | Public/private test and harness packaging. | No per-file selection decision was made at this review. |
| What is the server-stored exercise deletion policy? | Exercise lifecycle and permissions. | Not discussed at this review. |
| What is the required container/dependency refresh/restart behavior? | Exercise runtime and operator maintenance. | Not demonstrated or resolved at this review. |
| What survey scale/sample and satisfaction threshold should be used? | The focus metric and usability-success evidence. | UT-01 was not run; retain as open. |

## Disagreements

| Your position | Customer's position | What you changed |
| ------------- | ------------------- | ---------------- |
| The team described the folder export as returning results for students assigned to exercises contained in the folder, even when the folder itself was not assigned. | The customer wanted results only for the group assigned to the complete folder, so common exercises shared across multiple groups would not mix unrelated students into one export. | The target was changed to group-scoped folder export. The discrepancy between the live result observed in the meeting and the source's folder-level query remains to be reproduced ([DEC-054](../../docs/decisions.md#dec-054)). |
| The team demonstrated an individual-exercise results export and initially described it as useful for checking whether one exercise was difficult. | After considering the use case, the customer asked to remove that option and rely on group-based folder exports. | The handoff records removal as a customer-agreed requirement; it was not implemented in the published tag ([DEC-055](../../docs/decisions.md#dec-055)). |
| The team asked whether an exercise folder could be assigned to an individual student. | The customer did not see a use case and preferred always assigning folders to groups; a folder may still contain only one exercise. | The customer-agreed target is group-assigned folders, including one-exercise folders ([DEC-052](../../docs/decisions.md#dec-052)). |
