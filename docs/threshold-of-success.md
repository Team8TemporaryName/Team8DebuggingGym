# Threshold of success

## TOS-01

A learner can complete the current core practice flow end to end using the VS Code extension, without following setup instructions during ordinary exercise use.

- **Status:** Achieved
- **Measure:** By the end of Sprint 10 (2026-12-06), a learner can use the VS Code extension to retrieve and open a server-stored exercise, debug and fix the intended defect in VS Code, submit the work for server verification, and receive a verdict. The setup guide remains available for installation and operators, but is not a required step in the ordinary learner flow.
- **Outcome:** The customer observed the learner retrieve the assigned exercise, fix the intended defect, receive a successful remote-verification verdict, and see the completion marker during the 2026-12-01 review ([UAT-03](user-acceptance-tests.md#uat-03), [DEC-045](decisions.md#dec-045)). With the customer-agreed deadline moved to the end of Sprint 10, the measure was met.
- **Changed:**
  - Re-scoped from the earlier choose/generate/connect flow to the current extension-based learner workflow, per [DEC-027](decisions.md#dec-027).
  - Moved the deadline from the end of Week 9 to the end of Sprint 10 (2026-12-06) because sprint work had slipped against the week-based target and the customer agreed that the target should follow the remaining sprint, per [DEC-048](decisions.md#dec-048).

## TOS-02

A generated exercise contains the intended defect, and the learner's fix receives a correct verification verdict.

- **Status:** Achieved
- **Measure:** During the Week 6 review, the demonstrated exercise failed verification while its intended defect was present and passed after the defect was fixed. The customer accepted the threshold as achieved.
- **Outcome:** At the Week 6 review, the customer explicitly accepted this threshold as achieved after removing the requirement that every run-time workaround be impossible. The customer also agreed that submissions should be retained on the server and in Git history for post-deadline audit; server-side hidden-test protection remains in place ([DEC-022](decisions.md#dec-022), [DEC-035](decisions.md#dec-035), [DEC-036](decisions.md#dec-036)).

- **Changed:**
  - Added as a goal after the customer required a non-modifiable success state, per [DEC-006](decisions.md#dec-006).
  - Replaced the run-time “learner cannot tamper with” condition with retained submissions and post-deadline audit, per [DEC-036](decisions.md#dec-036).

## TOS-03

Every story in the Week 2 candidate is built, shown, and either accepted by the customer or moved out of the candidate by the customer's decision at the Week 3 meeting.

- **Status:** Achieved
- **Measure:** Each candidate story has a customer verdict at the Week 3 meeting, each recorded as a `DEC-nnn`.
- **Outcome:** The customer had accepted the minimum usable product candidate and agreed that the team should continue from the settled direction ([DEC-005](decisions.md#dec-005); [Week 6 review](../reports/week-06/meeting-report.md)).

- **Changed:**
  - Added as a goal: the Week 3 build scope is exactly the candidate's stories, per [DEC-005](decisions.md#dec-005).

## TOS-04

A product user can reach the product and its documentation without cloning the repository.

- **Status:** Achieved
- **Measure:** `docs/` is published as a GitHub Pages site, linked from the root `README.md`, and reachable by the end of Week 3.
- **Outcome:** The customer opened the published documentation site during the Week 6 review and confirmed it was reachable without cloning. The audience wording was made neutral because the setup instructions may serve an operator as well as a learner ([DEC-037](decisions.md#dec-037); [Week 6 review](../reports/week-06/meeting-report.md)).

- **Changed:**
  - Added as a goal: the repository requirements call for a published documentation site in Week 3.
  - Replaced “learner” with “product user” to cover operators and other people who may use the setup documentation, per [DEC-037](decisions.md#dec-037).

## TOS-05

The operator, teacher, and learner can each complete their part of the product's end-to-end classroom workflow.

- **Status:** Missed
- **Measure:** By the end of Sprint 10 (2026-12-06), an operator can deploy from a clean checkout and create teacher/student accounts; a teacher can create an exercise, place one or more exercises in a folder (including a one-exercise folder), assign that folder to a group, and export results scoped to that group; learners can retrieve, solve, and submit the exercise, receive a server verdict, and reconcile a later teacher update; and the teacher can export results in a CSV accepted by Moodle or by an agreed validation check. A student may belong to more than one group.
- **Outcome:** The customer reviewed the roster import, folder creation and group assignment, student folder view, and UAT journeys. The student could retrieve, solve, and verify an exercise, and the customer accepted the demonstrated folder view. However, the full measure was not met by the end of Sprint 10: the operator's production deployment was confirmed to match the release, but a clean-checkout deployment was not demonstrated; roster import reserves email-to-group membership for later self-registration rather than showing the operator provisioning accounts; the group-scoped folder export was not re-tested after the folder was assigned to G1 and the earlier export observation did not match the intended group scope; no Moodle or other agreed CSV validation was run; and learner update-conflict reconciliation was not tested. See the [Week 10 meeting report](../reports/week-10/meeting-report.md#user-acceptance-tests), [classroom workflow status](../reports/week-10/customer-pack/classroom-workflow.md), and [CSV contract](../reports/week-10/customer-pack/csv-contract.md), together with [DEC-052](decisions.md#dec-052)–[DEC-056](decisions.md#dec-056). The customer's qualified closing comment that the team had “probably” met the threshold concerned the project overall and did not settle these individual TOS-05 measures.
- **Changed:**
  - Added after the customer described the extended operator–teacher–learner scenario and agreed to split it by role, per [DEC-028](decisions.md#dec-028).
  - Moved the deadline from the end of Week 9 to the end of Sprint 10 (2026-12-06), retaining the goal as open for the remaining sprint work, per [DEC-048](decisions.md#dec-048).
  - Clarified that teachers assign folders to groups (including one-exercise folders), students may belong to multiple groups, and exports should be group-scoped; the individual-exercise export should be removed. The released behavior is not yet fully verified against these decisions, and the CSV has not been validated with Moodle, per [DEC-052](decisions.md#dec-052), [DEC-053](decisions.md#dec-053), [DEC-054](decisions.md#dec-054), and [DEC-055](decisions.md#dec-055).

## Failure And Success Statements

| Goal | Success statement | Failure statement |
| ---- | ----------------- | ----------------- |
| [TOS-01](#tos-01) | A learner completes the core task end to end. | We never put a runnable core task in front of anyone. |
| [TOS-01](#tos-01) | A clean checkout runs the slice by following the setup. | Nobody outside the team could run the product code. |
| [TOS-02](#tos-02) | The harness reports the planted defect and its fix. | The learner could not tell whether the bug was actually gone. |
| [TOS-03](#tos-03) | The customer accepts the Week 2 candidate stories. | The customer never accepted the candidate. |
| [TOS-04](#tos-04) | A reader reaches the docs site without cloning. | Only the team could see the documentation. |
| [TOS-05](#tos-05) | An operator, teacher, and learner complete their parts of the end-to-end workflow, including assignment, submission, update reconciliation, and results export. | The product cannot support a complete classroom workflow from deployment through validated results. |
