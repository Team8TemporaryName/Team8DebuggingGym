# Sprint 9 retrospective

> Draft prepared from the merged Sprint 9 issue history, customer review report, and repository evidence. No separate Sprint 9 retrospective discussion record was found; the team should validate the root-cause interpretations and action owners before treating this draft as endorsed.

## What Went Well

| What went well |
| --- |
| All fifteen user stories scheduled in the Sprint 9 milestone were completed, accounting for 73 story points. |
| The customer review took place and its report records all three UAT journeys as passing; the reported build hash is flagged in the Week 9 report because its GitHub commit timestamp postdates the review date. |
| The customer decisions and UAT verdicts were recorded as DEC-038–DEC-043, with a sanitized public transcript permitted by the customer. |
| The product increment, UAT preparation, and review outcomes were merged through reviewed pull requests #146, #147, and #148. |

## What Did Not

| Problem | Root cause |
| --- | --- |
| UAT-01 exposed a missing `http://` scheme in the extension's default server URL, so the customer needed a manual correction before logging in. | The pre-review verification did not catch the default URL configuration on the customer's installation path. |
| UAT-03 failed in the local harness even though remote server verification passed and the web app displayed completion. | The local-versus-remote discrepancy was not diagnosed during the review; the recorded evidence does not establish its technical cause. |
| The review did not inspect individual QRT results and did not ask the handoff-expectations question. | The meeting was not closed against a verified checklist of every required review topic, so those checks remained uncompleted. |

## Actions

| Action | Owner | Impact | Reason | Carried |
| --- | --- | --- | --- | --- |
| Correct the extension's default server URL and add a pre-review smoke check for extension installation and login. | Tedor49 | High | UAT-01 needed a manual URL-scheme correction during the customer review. | Yes |
| Reproduce and diagnose the local-versus-remote harness discrepancy, then record the verified cause and fix. | Tedor49 | High | UAT-03 passed remotely but the local harness failed; the cause remains unknown. | Yes |
| Use a review checklist that explicitly reserves time for QRT results and the customer's handoff expectations. | Magel0n | High | Both topics were required but were not completed in the Sprint 9 meeting. | Yes |
| Locate any Week 7/8 customer meeting notes and reconcile the earlier action points and open questions. | Magel0n | Medium | The public repository has no Week 7 or Week 8 customer meeting report to reconcile. | Yes |

## Carried Actions

The Week 7 retrospective marked all of its actions `Carried: No`, so none were carried into Sprint 8. The Week 8 retrospective is absent from the repository; there is no intervening action list to reconcile for Sprint 9. The Week 6 carried actions were already reconciled in the Week 7 retrospective.
