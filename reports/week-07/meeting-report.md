# Week 7 customer Sprint Review / design review report

## Metadata

- **Date:** 2026-11-30
- **Duration:** ~42 min
- **Attended:** Magel0n, Tedor49, NikitaRUniverse, Doosuur14, Customer
- **Presented:** the deployed production instance; the UT-01 design on staging — research questions, participant profile and recruitment target, tasks, surveys; the instrumentation and its verification record; the consent, private repository, and recordings folder; and the session plan.
- **Recording:** permitted
- **Transcript publication:** permitted
- **Transcript shared privately:** not applicable — permission was also granted, but publication was allowed and the sanitized transcript is public in this repository.
- **Transcript:** [meeting-transcript.md](meeting-transcript.md)
- **Script:** [meeting-script.md](meeting-script.md)

## Previous action points

| Action | Outcome | Decision |
| ------ | ------- | -------- |
| [Week 6 action points](../week-06/meeting-report.md#action-points): re-scope TOS-01, add TOS-05, and update the threshold and analytics documentation to reflect the review decisions. | Done. [TOS-01](../../docs/threshold-of-success.md#tos-01) is re-scoped around the VS Code extension workflow and [TOS-05](../../docs/threshold-of-success.md#tos-05) is added as the operator–teacher–learner threshold; the [analytics plan](../../docs/analytics.md#focus-metric) records user satisfaction across learners and teachers as the focus metric with the supporting usage metric tree. | [DEC-027](../../docs/decisions.md#dec-027), [DEC-028](../../docs/decisions.md#dec-028), [DEC-029](../../docs/decisions.md#dec-029) |
| [Week 6 action points](../week-06/meeting-report.md#action-points): research container-based exercise isolation and prototype a run that can be refreshed/restarted; report feasibility and limitations. | Partly done. The [container-isolation research note](../../docs/research/container-isolation.md) reports that server-side verification already runs in a hardened, gVisor-isolated container (`SANDBOX=docker` in [app/harness_runner.py](../../app/harness_runner.py), image [deploy/Dockerfile.sandbox](../../deploy/Dockerfile.sandbox)) and records the feasibility and limitations of local sandboxing. The refresh/restart prototype was not completed this sprint and is carried forward. | [DEC-033](../../docs/decisions.md#dec-033), [DEC-034](../../docs/decisions.md#dec-034) |

## Previous open questions

The Week 7 meeting was scoped as a design review of the UT-01 usability test. The five TOS-05 backlog questions (reconciliation, submission/CSV export, deletion permissions, operator accounts, and the survey instrument) concern the wider product backlog rather than the usability-test design, and they were not reached in the meeting's agenda. They are carried forward to the next customer review rather than marked answered, because they were not put to the customer.

| Question | Answer | Decision |
| -------- | ------ | -------- |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): how should a student reconcile local work when a teacher's update is too large for an automatic Git-stash application or produces conflicts? | Not answered. Not put to the customer at this review; the stash-based flow from [DEC-032](../../docs/decisions.md#dec-032) remains to be validated and carried forward. | *None* |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): what is the exact submission flow and what CSV structure or validation contract must teacher exports satisfy? | Not answered. Not put to the customer at this review; the submission and export portion of TOS-05 remains to be refined before implementation. | *None* |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): should teachers be able to delete server-stored exercises, and if so, who may delete which exercises and how prominent should the action be? | Not answered. Not put to the customer at this review; deletion permissions and the delete interaction remain unsettled. | *None* |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): how does the operator create, invite, and manage teacher and student accounts? | Not answered. Not put to the customer at this review; the account-creation flow in TOS-05 remains to be refined. | *None* |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): which survey questions, scale, sample, and satisfaction threshold will be used for the focus metric? | Not answered. The customer confirmed the participant target and asked for explicit target numbers, but the full survey instrument and satisfaction threshold remain to be finalized after usability testing. | [DEC-029](../../docs/decisions.md#dec-029) |
| [Week 6 open questions](../week-06/meeting-report.md#open-questions): which container approach and per-exercise environment model are practical for the supported languages? | Partly answered. The [container-isolation research note](../../docs/research/container-isolation.md) records the feasibility and limitations of the container approach and that server-side verification already runs in a hardened sandbox; the refresh/restart prototype was not completed and the practical local-sandbox model remains open. | [DEC-033](../../docs/decisions.md#dec-033), [DEC-034](../../docs/decisions.md#dec-034) |

## Summary

- The team ran the Week 7 Sprint Review as a design review of UT-01. The customer reviewed the deployed production instance and the UT-01 design on staging: research questions, participant profile and target, the three tasks, the pre-test/SEQ/SUS/post-test surveys, the instrumentation and its verification record, the consent form, the private repository and recordings folder, and the session plan.
- The customer agreed the UT-01 test design answers the questions about how learners debug with the product and confirmed the participant target of at least 3 (5 as the goal) is right.
- The customer asked the team to keep UT-01 focused on the VS Code extension and to cover the web site with at least one task in the later user-acceptance testing.
- The customer requested several UT-01 changes: a short VS Code onboarding walkthrough (sidebar and terminal) before the timed tasks; a revised retention clause in the consent form that deletes private data by the assignment deadline rather than after the course is graded; an end state for Task 3 that finishes by selecting an exercise; and explicit target numbers (for example a target median SEQ) in the reported measures.
- The team agreed to hold the usability sessions in Week 8 and to meet with the customer to plan Week 9.
- The running change to drop assignments 7 and 8 in favour of completing assignments 9 and 10 was discussed; the customer was open to either, and the team decided to keep the usability testing to support the final presentation.

## Decisions

- [DEC-038](../../docs/decisions.md#dec-038): Keep UT-01 usability testing focused on the VS Code extension; cover the web site in the user-acceptance test instead.
- [DEC-039](../../docs/decisions.md#dec-039): Delete private participant data and the private repository by the assignment deadline (a fixed date), not after the course is graded.
- [DEC-040](../../docs/decisions.md#dec-040): Add a short VS Code onboarding step (opening the sidebar and the terminal) to the UT-01 pre-test briefing so it is not counted as assistance.
- [DEC-041](../../docs/decisions.md#dec-041): Change UT-01 Task 3's end state so the participant finishes by selecting an exercise, not merely identifying a category.
- [DEC-042](../../docs/decisions.md#dec-042): Report explicit target numbers for the usability measures (for example, a target median SEQ) alongside completion and time.

## Action points

| Action | Owner | Due |
| ------ | ----- | --- |
| Conduct the UT-01 usability sessions with the recruited participants and record the results (task outcomes, time, SEQ, SUS, themes, severity). | @Doosuur14 | Week 8 |
| Finalize the survey instrument and the numerical satisfaction threshold after usability testing, per [DEC-029](../../docs/decisions.md#dec-029). | @Magel0n | Week 8 |
| Introduce at least one web-site task into the user-acceptance test design, per [DEC-038](../../docs/decisions.md#dec-038). | @Tedor49 | Week 9 |
| Complete the container-isolation refresh/restart prototype that was not finished this sprint, per [DEC-033](../../docs/decisions.md#dec-033). | @Doosuur14 | Week 8 |

## Open questions

| Question | What it would change | Follow-up |
| -------- | -------------------- | -------- |
| How should a student reconcile local work when a teacher's update is too large for an automatic Git-stash application or produces conflicts? | The manual update/reconciliation flow in DEC-032. | Validate the proposed stash-based flow and document conflict recovery. |
| What is the exact submission flow and what CSV structure or validation contract must teacher exports satisfy? | The submission and export portion of TOS-05. | Refine the flow with the customer before implementation. |
| Should teachers be able to delete server-stored exercises, and if so, who may delete which exercises and how prominent should the action be? | The exercise-library management and deletion interaction. | Confirm the permissions and interaction during exercise-library refinement. |
| How does the operator create, invite, and manage teacher and student accounts? | The authentication and role lifecycle in TOS-05. | Refine the account-creation flow. |
| Which survey questions, scale, sample, and satisfaction threshold will be used for the focus metric? | The measurement definition in DEC-029. | Finalize after the usability test. |

## Disagreements

| Your position | Customer's position | What you changed |
| ------------- | ------------------- | ---------------- |
| The team focused UT-01 on the VS Code extension, as the extension is the primary learner surface. | The customer agreed, but asked that the web site still be covered somewhere, so it must appear in the user-acceptance testing rather than being dropped. | UT-01 stays on the extension; at least one web-site task moves to the user-acceptance test design ([DEC-038](../../docs/decisions.md#dec-038)). |
| The consent form committed to deleting private data after the course is graded. | The customer considered that too late ("can happen like a year after") and asked for deletion by the assignment deadline. | The consent form now commits to deleting private data and the private repository by the assignment deadline ([DEC-039](../../docs/decisions.md#dec-039)). |
