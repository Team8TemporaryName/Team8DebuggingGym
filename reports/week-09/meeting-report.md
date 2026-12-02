# Week 9 customer Sprint Review report

## Metadata

- **Date:** 2026-12-01
- **Duration:** 49 min 39 sec
- **Participants:** Magel0n, Tedor49, NikitaRUniverse, Doosuur14, Customer
- **Presented:** The customer shared the deployed web application and VS Code extension. The team walked through the three UAT journeys, teacher exercise creation and assignment, student retrieval and remote verification, the web-app completion marker, the threshold of success, the Git/update flow, and the public/private test-file arrangement.
- **Format:** Live screen-share review. The transcript does not establish whether the participants were physically together, so in-person attendance cannot be confirmed from this record.
- **Reviewed build:** Not recorded. The UAT file previously named `e72cf6f`, but that merge commit was created on 2026-12-02, after this review. The exact deployed candidate must be recovered from the deployment record; no other commit is substituted here.
- **Recording permission:** Granted before recording.
- **Public sanitized-transcript permission:** Granted before recording.
- **Private instructor-sharing permission:** Granted before recording; public transcript publication was also permitted.
- **Transcript:** [meeting-transcript.md](meeting-transcript.md)
- **Script:** [meeting-script.md](meeting-script.md)

## Previous action points

| Action | Outcome | Decision |
| ------ | ------- | -------- |
| [Week 6 action points](../week-06/meeting-report.md#action-points): “Re-scope TOS-01, add TOS-05, and update the threshold and analytics documentation to reflect the review decisions.” | Done. TOS-01 and TOS-05 were added/re-scoped and the documentation reflects the Week 6 decisions. | [DEC-027](../../docs/decisions.md#dec-027), [DEC-028](../../docs/decisions.md#dec-028) |
| [Week 6 action points](../week-06/meeting-report.md#action-points): “Research container-based exercise isolation and prototype a run that can be refreshed/restarted; report feasibility and limitations.” | Partly done. The repository has a Docker/gVisor verification path in [app/harness_runner.py](../../app/harness_runner.py) and a sandbox image in [deploy/Dockerfile.sandbox](../../deploy/Dockerfile.sandbox). A customer-visible refresh/restart interaction and the complete feasibility report were not reviewed here; carry the remaining work forward. | None |

No Week 7 or Week 8 customer meeting report is present in the public repository, so any additional action points from those weeks cannot be reconciled from the repository record.

## Previous open questions

| Question | Answer | Decision |
| -------- | ------ | -------- |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): “How should a student reconcile local work when a teacher's update is too large for an automatic Git-stash application or produces conflicts?” | The customer asked for a one-click teacher update/commit action and the team showed the existing **Update** control. The student's conflict-reconciliation flow was not run, so the question remains open. | None |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): “What is the exact submission flow and what CSV structure or validation contract must teacher exports satisfy?” | The customer suggested an initial two-column export containing student email and the number of exercises solved from a set. No final schema or validation contract was agreed, and export was not ready. | None |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): “Should teachers be able to delete server-stored exercises, and if so, who may delete which exercises and how prominent should the action be?” | Not discussed; remains open. | None |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): “How does the operator create, invite, and manage teacher and student accounts?” | Partly answered: the operator should import student accounts from Moodle or another existing source, while teachers select students or groups for assignment. Teacher-account provisioning and the exact import procedure remain open. | [DEC-041](../../docs/decisions.md#dec-041) |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): “Which survey questions, scale, sample, and satisfaction threshold will be used for the focus metric?” | Not discussed; remains open. | None |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): “Which container approach and per-exercise environment model are practical for the supported languages?” | Not discussed in this review; remains open. The file-sharing discussion is recorded separately below. | None |

No Week 7 or Week 8 customer meeting report is present in the public repository; their open questions cannot be checked from the available meeting records.

## Summary

- The customer accepted all three UAT journeys. UAT-01 required a manual `http://` correction to the extension's server URL; the customer still accepted the login test and asked the team to fix the default URL. UAT-03 had a local harness failure, but remote verification succeeded and the web app showed the solved marker.
- The customer considered the three tests comprehensive and the extension discoverable. They asked for numbered UAT steps so a tester can identify where they get stuck.
- The customer clarified that an operator should provision student accounts from existing institutional data and that teachers should assign exercises by selecting students or groups ([DEC-041](../../docs/decisions.md#dec-041)). They also preferred explicit file-level sharing controls with private tests kept separate ([DEC-042](../../docs/decisions.md#dec-042)).
- TOS-01 and TOS-05 were reviewed against their existing 2026-11-28 measures and are recorded as missed ([TOS-01](../../docs/threshold-of-success.md#tos-01), [TOS-05](../../docs/threshold-of-success.md#tos-05)): the core learner flow was demonstrated after the deadline, while several operator, exercise-set, update-reconciliation, and export steps for TOS-05 were incomplete or untested. The customer did not approve a new target date.
- The meeting discussed quality requirements generally, but did not review individual QRT results from the [Quality Requirement Testing Plan](../../docs/project-plan.md#quality-requirement-testing-plan). It did not ask the handoff-expectations question. No individual `US-nn` story verdicts were identified in the transcript, so none are inferred from the UAT results. The review took place on 2026-12-01, after the 2026-11-29 Assignment 9 review deadline; the transcript does not establish in-person attendance.

## User acceptance tests

The customer ran the three journeys. The exact deployed commit or tag is not present in the transcript or the public deployment record available to this report. The `e72cf6f` reference in the edited UAT file is dated after the meeting and is therefore not accepted as the reviewed build.

| Test | Runner | Build | Result | Evidence and decision |
| ---- | ------ | ----- | ------ | --------------------- |
| [UAT-01](../../docs/user-acceptance-tests.md#uat-01) | Customer | Not recorded | Pass | The teacher logged in after the team added the missing URL scheme. The customer accepted the journey and requested a default-URL correction. [DEC-038](../../docs/decisions.md#dec-038) |
| [UAT-02](../../docs/user-acceptance-tests.md#uat-02) | Customer | Not recorded | Pass | The teacher created and assigned an exercise; the student signed in and saw it in **Assigned**. [DEC-039](../../docs/decisions.md#dec-039) |
| [UAT-03](../../docs/user-acceptance-tests.md#uat-03) | Customer | Not recorded | Pass | The local harness failed, but remote server verification succeeded and the customer confirmed the solved marker in the web app. [DEC-040](../../docs/decisions.md#dec-040) |

**Story verdicts:** The transcript does not identify the demonstrated stories by `US-nn` or record individual acceptance-criterion verdicts. The report records the customer's UAT verdicts only; mapping these to story verdicts requires the team's story/demo record.

## Decisions

- [DEC-038](../../docs/decisions.md#dec-038): Accept UAT-01 as passing after the teacher signs in using the corrected server URL.
- [DEC-039](../../docs/decisions.md#dec-039): Accept UAT-02 as passing after the student signs in and sees the assigned exercise.
- [DEC-040](../../docs/decisions.md#dec-040): Accept UAT-03 as passing after remote verification and the web-app completion marker are confirmed.
- [DEC-041](../../docs/decisions.md#dec-041): The operator should provision student accounts from existing institutional data, while teachers assign exercises to selected students or groups.
- [DEC-042](../../docs/decisions.md#dec-042): Teachers should explicitly choose which exercise files are shared with students, while private tests remain unshared.

## Action points

| Action | Owner | Due |
| ------ | ----- | --- |
| Correct the extension's default server URL so the teacher does not need to add the missing scheme manually. | Tedor49 | Week 10 |
| Recover the exact deployed build commit/tag from the VM deployment record and update all three UAT run rows. | Tedor49 | Week 10 |
| Define operator-side student-account import and the teacher's student/group assignment workflow. | Tedor49 | Week 10 |
| Verify the teacher update/commit action and the learner's reconciliation flow when local work conflicts with an update. | Tedor49 | Week 10 |
| Clarify exercise-set semantics and agree the Moodle result CSV schema/validation with the customer. | Magel0n | Week 10 |
| Define explicit file-level sharing for public tests, private tests, and harness files; document any part deferred beyond the release. | Tedor49 | Week 10 |
| Ask the customer what they expect to receive at handoff. | Magel0n | Week 10 |
| Review the QRT procedures and update the quality plan only where test evidence supports a result. | Magel0n | Week 10 |
| Locate any Week 7/8 meeting notes and reconcile any outstanding customer actions or questions not represented in the public repository. | Magel0n | Week 10 |
| Confirm whether the review was physically in person and record the result or the required deviation from the Sprint 9 meeting rule. | Magel0n | Week 10 |
| Map the demonstrated journeys to the relevant `US-nn` stories and `AC-nn` criteria, recording only verdicts supported by the team's demo notes. | Magel0n | Week 10 |

## Open questions

| Question | What it would change | Follow-up |
| -------- | -------------------- | -------- |
| What is the final exercise-set model, and how should a teacher assign one or more exercises to individuals and groups? | Teacher assignment and the TOS-05 workflow. | Clarify the set concept and assignment semantics with the customer. |
| What is the exact Moodle-compatible CSV schema and validation contract? | Teacher result export under TOS-05. | Confirm columns, grouping, and validation with the customer before implementing export. |
| How should learner work be preserved and reconciled when a teacher publishes an exercise update? | The Git/update workflow and learner data safety. | Run a conflict scenario and confirm the expected recovery behavior. |
| Which files should be shared with students, and how should teachers select them? | Public/private test and harness packaging. | Refine the per-file selection behavior and document deferred parts. |
| Who provisions teacher accounts, and what is the exact operator import process? | Account lifecycle and deployment/handoff procedures. | Confirm the teacher-account workflow and the import format. |
| What should the customer receive at handoff, and what access or operating information is required? | Handoff contents and readiness. | Ask the customer at the next review; it was not asked during this meeting. |
| What survey questions, scale, sample, and satisfaction threshold should define the focus metric? | The satisfaction focus metric. | Carry forward the Week 6 open question. |
| What is the expected deletion policy for server-stored exercises? | Exercise lifecycle and permissions. | Carry forward the Week 6 open question. |
| Which container/dependency model and refresh/restart behavior are needed for teacher-created exercises? | Exercise execution, isolation, and maintenance. | Complete the Week 6 research/prototype follow-up. |
| Which `US-nn` stories and `AC-nn` criteria received customer verdicts during the demo? | Story acceptance and sprint closeout records. | Check the team's demo notes and obtain explicit verdicts where they were not recorded. |

## Disagreements

| Your position | Customer's position | What you changed |
| ------------- | ------------------- | ---------------- |
| The UAT setup had the teacher create an individual student account in **Manage Groups**. | Creating accounts one at a time is tedious; the operator should bulk-provision students using Moodle or another existing source. | Record the operator/teacher split in [DEC-041](../../docs/decisions.md#dec-041) and carry the provisioning workflow forward. |
| The team suggested using an underscore prefix to distinguish private files. | This can conflict with special filenames such as `__init__.py`; the teacher should explicitly choose which files are shared with students. | Record explicit file-level sharing and keep private tests separate in [DEC-042](../../docs/decisions.md#dec-042). |
