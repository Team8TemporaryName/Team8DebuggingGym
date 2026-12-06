# Project reflection

## Lessons learned

The project produced a working release and a customer-accepted handoff, but the closeout also exposed process gaps that matter independently of whether the software runs. The following lessons are based on the team's shared practices and the evidence in the meeting reports and retrospective.

## Lesson 1 — A handoff package must be ready before the handoff meeting

**What happened:** The Week 10 customer accepted the handoff on the condition that the team complete and submit the promised materials. When the customer opened the draft, the direct documentation links were not yet present, and the team had only about ten minutes left for the handoff discussion. The customer explicitly asked for links.

**Lesson:** A release and a set of documents are not yet a usable handoff. The customer needs one reliable entry point, links that resolve, and enough meeting time to review the material and read back decisions. Completing those links during the post-meeting closeout was necessary, but it should not have been left until then.

**Next time:** Freeze the handoff package before the customer meeting. Have someone other than the author check every link from the customer's perspective, and reserve a dedicated handoff/read-back block in the meeting agenda.

## Lesson 2 — User-acceptance tests need a stable, repeatable starting state

**What happened:** During UAT-02, exercise generation/regeneration failed and a stale cached draft could not be opened. The customer and team replaced it with a new usable exercise, uploaded it, assigned it, and confirmed that the student could open it. The customer accepted the test as Pass but noted that local verification would also have been useful. UAT-03 then demonstrated both local and remote verification.

**Lesson:** A customer test can still answer its intended question after recovery, but setup failures consume scarce review time and make the result harder to interpret. A passing journey should record exactly what was checked; a local check in one journey should not be inferred from a different journey.

**Next time:** Seed and validate the test exercises and synthetic accounts before the meeting. Run the exact UAT steps from a clean state on the release build, and state whether local verification is part of each journey.

## Lesson 3 — Classroom workflows must be tested with realistic group combinations

**What happened:** The customer clarified that teachers should assign folders to groups, that a folder can contain a single exercise, that a student may belong to multiple groups, and that exports should include only students in the group assigned to the complete folder. A use case with exercises shared across groups exposed why a per-exercise export was not sufficient. The customer asked to remove the individual-exercise export option and keep the short `e1`, `e2` labels for now.

**Lesson:** Testing one student and one exercise is not enough to validate a classroom workflow. Shared exercises, group-specific exercises, and students with multiple memberships affect both assignment semantics and result interpretation. The customer discussion settled the intended behavior, but the observed export and source comments still need reconciliation, and no Moodle validator was run.

**Next time:** Model the common-exercise and group-specific-exercise cases before implementation. Test the same scenarios against the deployed release and validate the exact CSV output with the customer’s grading system before calling the workflow complete.

## Lesson 4 — Usability evidence needs its own schedule and fallback

**What happened:** UT-01 was not run because Assignment 8 was skipped. The Week 10 handoff meeting was a customer review, not a usability study with recruited participants; it did not produce completion rates, time measurements, SEQ, SUS, or participant findings. QR-06 therefore remains Not verified.

**Lesson:** A customer accepting a product flow does not substitute for observing representative learners. When usability work depends on recruitment and a separate assignment, it must be scheduled and tracked independently of feature delivery.

**Next time:** Start recruitment and consent preparation early, make a mid-sprint go/no-go decision on the usability study, and record the fallback and impact on the relevant quality requirement as soon as the study is at risk.

## Lesson 5 — Team coordination should be an explicit working practice

**What happened:** In the closing discussion, the customer encouraged the team to conduct retrospectives regularly, discuss concerns with teammates, and agree on actions to improve teamwork. The customer also suggested deciding who will lead a future team and help organize the work.

**Lesson:** Coordination does not happen automatically because people share a repository. A recurring review of work, blockers, and responsibilities helps the team detect schedule and handoff risks before they become final-submission problems.

**Next time:** Establish a recurring team retrospective from the start, maintain a short action list with owners, and agree on a team lead or rotating coordinator for planning and follow-through.
