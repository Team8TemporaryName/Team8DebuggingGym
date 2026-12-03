# SPRINT-09 Sprint Retrospective

## What Went Well

| What went well |
| --- |
| The team completed all fifteen user stories scheduled in the Sprint 9 milestone, accounting for 73 story points. |
| The customer reviewed the deployed increment and accepted all three UAT journeys, including the student solving and remote-verification flow. |
| The team recorded the customer review in a meeting report, retained the permitted sanitized transcript, and captured the outcomes as DEC-038–DEC-043. |
| The product increment, UAT preparation, and review outcomes were merged through PRs #146, #147, and #148, with the current-main product checks passing. |

## What Did Not

| Problem | Root cause |
| --- | --- |
| UAT-01 required the team to add an explicit `http://` scheme to the extension's server URL before the customer could log in. | The default URL used by the extension was not tested through the same installation and first-login path the customer followed. |
| UAT-03 failed in the local harness even though remote server verification succeeded and the web app displayed the completion marker. | The team did not identify the cause of the local-versus-remote discrepancy during the review. |
| The Sprint 9 review and closeout ran after the planned sprint due date, and the release and repository report were still unfinished after the customer meeting. | The team continued product work and same-sprint rework close to the review, leaving too little time for the release, retrospective, and reporting work that follows it. |
| The review did not cover individual QRT results or ask the customer what they expected at handoff. | The agenda and meeting time were not checked against a complete closeout checklist before the meeting. |

## Actions

| Action | Owner | Impact | Reason | Carried |
| --- | --- | --- | --- | --- |
| Correct the extension's default server URL and add a first-install/login smoke check. | @Tedor49 | High | UAT-01 needed a manual URL-scheme correction during the customer review. | Yes |
| Reproduce and diagnose the local-versus-remote harness discrepancy, then record the verified cause and fix. | @Tedor49 | High | UAT-03 passed remotely but the local harness failed; the cause remains unknown. | Yes |
| Use a customer-review checklist that reserves time for QRT results and the handoff-expectations question. | @Magel0n | High | Both topics were required but were not completed in the Sprint 9 review. | Yes |
| Confirm the exercise-set model and Moodle-compatible result CSV schema with the customer, and record the agreed validation contract. | @Magel0n | High | The export and exercise-set semantics remain open parts of TOS-05. | Yes |

## Carried Actions

The Sprint 8 retrospective is not present in the public repository, so its carried-action list cannot be reconciled. The available Sprint 7 retrospective marked all of its actions `Carried: No`; no Sprint 7 action is carried forward here.
