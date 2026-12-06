<!-- markdownlint-disable MD041 -->

## Context

Teachers need a reliable workflow to prepare debugging exercises and follow learner progress; the core learner journeys passed on the Sprint 9 review build, while the published Sprint 10 release adds folder and CSV workflows whose full classroom behavior still needs customer review.

**Target:** Review the published MVP on the matching production deployment, check the three active UAT journeys, settle the remaining classroom and operational gaps, and decide whether to accept the handoff with the recorded limitations.

**Build to review:** [v0.10.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0), tagged at commit [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728).

**Pre-meeting deployment gate:** The repository confirms the published release and tag, not the university VM's deployed version. Before starting the UATs, the operator must confirm that production is serving the exact commit above. If the VM is unavailable or serves another commit, do not record the UATs as runs against `v0.10.0`; agree whether to reschedule within the review window and record the actual outcome in the meeting report.

## Agenda

1. **Permissions and release identity — 5 min.** Ask the three meeting permissions; confirm the tag, full commit SHA, and whether the production VM is serving that exact commit. **Show:** [release status](customer-pack/release-status.md), the GitHub release, and the production application if the deployment gate passes; otherwise show the missing-deployment status. **Questions:** 1–3.
2. **Quality and carried actions — 10 min.** Review what is verified and what remains open: extension default URL, file-level sharing, update/conflict behavior, QRT gaps, and dashboard visibility. **Show:** [quality evidence](customer-pack/quality-evidence.md), [historical dashboard evidence](customer-pack/dashboard-evidence.md), the deployed extension, and the relevant live screens if available. **Questions:** 4–7.
3. **User acceptance tests — 21 min.** Run UAT-01, UAT-02, and UAT-03 on the deployed `v0.10.0` build, approximately seven minutes each. Let the customer run them where possible; otherwise the team runs them live for the customer to observe. Record the actual runner, build, result, and evidence. **Show:** [the three UAT definitions](../../docs/user-acceptance-tests.md) and the deployed web application/extension. **Questions:** 8–10.
4. **Classroom workflow — 14 min.** Demonstrate folders, group assignment, roster import, and folder-results export. Explain the current behavior and limitations before asking for the customer's verdict; do not present CSV templates as product-generated output. **Show:** the VS Code extension's **Manage** panels, [classroom workflow status](customer-pack/classroom-workflow.md), and [CSV contract and examples](customer-pack/csv-contract.md). **Questions:** 11–15.
5. **Handoff and read-back — 10 min.** Review product documentation, deployment instructions, limitations, the missing usability study, and deployed-data handling. Ask for the handoff verdict, then read back the decisions, action points, owners, due weeks, and open questions. **Show:** [handoff](../../handoff.md), [customer quick guide](customer-pack/README.md), [setup](../../docs/setup.md), [deployment runbook](../../docs/deployment.md), and [usability-results status](customer-pack/usability-results.md). **Questions:** 16–18.

**Total: 60 minutes.**

## Questions

1. **Open.** May we record this meeting?
2. **Open.** May we publish a sanitized transcript in the repository?
3. **Open.** If publication is refused, may we share the recording or transcript privately with the instructors?
4. **Open.** Are the recorded operational gaps—runtime cleanup, the seven-day availability check, and refresh/restart behavior—blockers to accepting the product with the limitations documented?
5. **Open.** Does the VS Code extension connect using its default server URL without the manual correction needed during the Sprint 9 review?
6. **Open.** Can a teacher choose which exercise files are shared with learners while private tests and harness material remain protected?
7. **Open.** Does the teacher update flow preserve learner work and give a usable recovery path when an update conflicts with local changes?
8. **Open.** Can a teacher open the application, download/install the extension, and sign in without manual server-URL correction?
9. **Open.** Can a teacher create and publish an exercise, assign it, and have the learner find it under **Assigned**?
10. **Open.** Can the learner solve the assigned exercise in VS Code, receive the server verdict, and see the completion marker in the application?
11. **Open.** Does the folder workflow—create a folder, add exercises, and assign the folder to a group—meet your classroom need? The current interface does not provide an action to remove one exercise from a folder; is that a required gap?
12. **Open.** The current roster import records an email-to-group association for later student registration; it does not create accounts, and the name/course values are not used to provision or validate accounts. Does this partial flow meet your onboarding need, or should the roster import be treated as incomplete?
13. **Open.** The folder-results CSV has an `email` header, but the current implementation writes the student's application username in that column. Is that identifier acceptable for your grading workflow, and does a sample file pass your Moodle or agreed validation check?
14. **Open.** Do you also require an individual-exercise export action in the teacher interface? The current release has an API endpoint, but no separate user-facing export action in the teacher panel.
15. **Open.** Given the demonstrated workflow and these gaps, can the operator, teacher, and learner complete the whole TOS-05 workflow, or should TOS-05 remain open?
16. **Open.** Assignment 8's UT-01 usability sessions were not run, so there are no participant results and QR-06 remains unverified; are there any additional usability risks observed in today's walkthrough that we should record as product limitations?
17. **Open.** What export, access, backup, retention, and deletion arrangements should apply to deployed student data and stored exercises, including before the university VM is shut down?
18. **Open.** Do you accept the handoff of the exact deployed `v0.10.0` build with the UAT results and limitations recorded today, or do you decline/pause the handoff?

## Roles

- **Moderator:** @Magel0n
- **Note taker:** @Doosuur14
- **Observer:** @Tedor49
- **Attending team:** @Magel0n, @Tedor49, @NikitaRUniverse, and @Doosuur14

## Key improvements

1. **Before:** "Are the folders what you wanted?" **After:** "Does the folder workflow—create, add, and assign—meet your classroom need, and is removing one exercise from a folder required?" **Principle:** Ask about observable actions and missing behavior, not a feature label.
2. **Before:** "Is the CSV okay?" **After:** "Does the exported identifier match the email column your grading workflow expects, and does a sample pass your Moodle or agreed validation check?" **Principle:** Replace vague approval with a testable data contract.
