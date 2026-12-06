# Project plan

## Milestones

### MLS-03

- **Due:** 2026-10-17
- **Sprints:** [SPRINT-03](#sprint-03)
- **Advances:** [TOS-01](threshold-of-success.md#tos-01), [TOS-02](threshold-of-success.md#tos-02), [TOS-03](threshold-of-success.md#tos-03)

A learner chooses a curated debugging problem from a public gallery, opens it, and verifies a fix against a non-modifiable harness — the candidate's core task, built as one working slice and released as `REL-03`.
This increment also publishes the documentation site and the setup page so the slice is reachable without cloning.

### MLS-05

- **Due:** 2026-10-31
- **Sprints:** [SPRINT-04](#sprint-04), [SPRINT-05](#sprint-05)
- **Advances:** [TOS-01](threshold-of-success.md#tos-01)

A learner completes the core debugging exercise in VS Code: the task is visible in the extension sidebar, the learner can run the local editable harness, and the official verdict is determined by server-side verification tests. The verification service is deployed to staging and production on the university VM and is reachable from the university network.

This increment shifts the learner experience from the web application's editable code field to the VS Code extension while keeping official verification under server control.

### MLS-07

- **Due:** 2026-11-14
- **Sprints:** [SPRINT-06](#sprint-06), [SPRINT-07](#sprint-07)
- **Advances:** [TOS-01](threshold-of-success.md#tos-01)

The in-environment guide helps a stuck learner without solving the exercise: a coached debug session that respects the "coach, do not solve" constraint, and a usability-tested onboarding that a complete beginner can follow.
The increment turns the core task into a guided, measurable learning loop.

## Sprints

### SPRINT-03

A learner can choose a problem kind, get a generated exercise, connect their own VS Code, and verify the fix against the harness.

- **Due:** 2026-10-17
- **Sprint Backlog:** [the issues scheduled into SPRINT-03](https://github.com/Team8TemporaryName/Team8DebuggingGym/milestone/1)

#### REL-03

### SPRINT-04

The product carries the requirements and the architecture behind the MUP: quality requirements that can be failed, a container view of what the product runs as, functional requirements behind the stories, architectural decision records, and the sprint records behind them, released as `REL-04`.

- **Due:** 2026-10-24
- **Sprint Backlog:** [the issues scheduled into SPRINT-04](https://github.com/Team8TemporaryName/Team8DebuggingGym/milestone/2)
- **Planned Velocity:** 13
- **Actual Velocity:** 16

#### REL-04

### SPRINT-05

A learner reaches the product through a browser and the product is deployed to a production host, so a learner can return to their practice.

- **Due:** 2026-10-31
- **Sprint Backlog:** [the issues scheduled into SPRINT-05](https://github.com/Team8TemporaryName/Team8DebuggingGym/milestone/3)
- **Planned Velocity:** 10
- **Actual Velocity:** 10

#### REL-05

### SPRINT-06

The product records a learner's progress after each exercise and tells the team how it is used and how it operates: server-stored exercises with teacher/student roles, and the analytics and observability pipelines that make the product's use and operation visible, released as `REL-06`.

- **Due:** 2026-11-08
- **Sprint Backlog:** [the issues scheduled into SPRINT-06](https://github.com/Team8TemporaryName/Team8DebuggingGym/milestone/4)
- **Planned Velocity:** 18
- **Actual Velocity:** 44

The planned baseline of 18 is the value recorded in [Issue #78 AC-10](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/78) when the sprint-planning task was closed. The completed SPRINT-06 stories total 44 points; the difference reflects additional/reworked work included in the sprint during the extended closeout.

Work deferred from the SPRINT-06 increment: the expanded TOS-05 operator–teacher–learner workflow (operator-created accounts, exercise-set assignment, update reconciliation, learner submissions, and validated CSV export) remains in the product backlog for later refinement; it has not yet been assigned to a numbered sprint milestone. The customer added this wider classroom scenario during the Week 6 review, while REL-06 retained the narrower teacher access-key and server-stored-exercise slice. [US-18](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/89) remains unscheduled because the access-key flow covers the current scope. Multi-language support is not work moved out of SPRINT-06: [US-08](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/27) remains Won't Have for the first release under [DEC-001](decisions.md#dec-001) and [DEC-003](decisions.md#dec-003).

#### REL-06

- **Released:** [v0.6.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.6.0) on 2026-11-20.
- **Checked QRs:**
  - [QR-02](quality-requirements/qr/QR-02.md) — [QRT-02](quality-requirements/qr/QR-02.md#qrt-02).
  - [QR-03](quality-requirements/qr/QR-03.md) — [QRT-03](quality-requirements/qr/QR-03.md#qrt-03).
  - [QR-05](quality-requirements/qr/QR-05.md) — [QRT-01](quality-requirements/qr/QR-05.md#qrt-01).

  See the [Quality Requirement Testing Plan](#quality-requirement-testing-plan) for each test's result, last check, and evidence.

### SPRINT-07

Expand exercise management to meet the customer's expectations, including support for multi-file exercises, editing, copying, folders, and sharing. The sprint also prepares UT-01 usability testing, including the test tasks, protocol, surveys, instrumentation, participant recruitment, consent, data handling, and quality requirements, ready for customer review before testing begins in SPRINT-08.

- **Due:** 2026-11-14
- **Sprint Backlog:** [the issues scheduled into SPRINT-07](https://github.com/Team8TemporaryName/Team8DebuggingGym/milestone/5)
- **Planned Velocity:** 0
- **Actual Velocity:** 0

#### REL-07

- **Released:** [v0.7.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.7.0) on 2026-12-03.
- **Checked QRs:** [QR-02](quality-requirements/qr/QR-02.md) — [QRT-02](quality-requirements/qr/QR-02.md#qrt-02) passed in SPRINT-10. See the [Quality Requirement Testing Plan](#quality-requirement-testing-plan) for each test's result, last check, and evidence..

  See the [Quality Requirement Testing Plan](#quality-requirement-testing-plan) for each test's result, last check, and evidence.

### SPRINT-08

UT-01 usability testing is conducted with recruited participants to evaluate the onboarding and first-session experience. Test sessions are documented, usability data is collected and analyzed, findings are prioritized, and the team evaluates the onboarding experience against the defined quality requirements.

- **Due:** 2026-11-21
- **Sprint Backlog:** [the issues scheduled into SPRINT-08](https://github.com/Team8TemporaryName/Team8DebuggingGym/milestone/6)

#### REL-08

### SPRINT-09

The usability findings are addressed or documented for future work, the repository and project documentation are finalized, the final release is prepared, and the presentation and submission materials are ready.

- **Due:** 2026-11-29
- **Sprint Backlog:** [the issues scheduled into SPRINT-09](https://github.com/Team8TemporaryName/Team8DebuggingGym/milestone/7)
- **Planned Velocity:** 73
- **Actual Velocity:** 73; all fifteen scheduled user stories (US-22–US-36) were completed. No unfinished Sprint 9 user story remained; the sole open milestone issue is this closeout task (#145). Customer follow-up actions are recorded in the [Sprint 9 meeting report](../reports/week-09/meeting-report.md#action-points) for Sprint 10.

#### REL-09

- **Released:** [v0.7.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.7.0) on 2026-12-03.
- **Checked QRs:** None.

  See the [Quality Requirement Testing Plan](#quality-requirement-testing-plan) for each test's result, last check, and evidence.
- **Checked UATs:** [UAT-01](user-acceptance-tests.md#uat-01), [UAT-02](user-acceptance-tests.md#uat-02), and [UAT-03](user-acceptance-tests.md#uat-03), SPRINT-09.

### SPRINT-10

The customer can inspect the published MVP, understand the limits of the delivered classroom workflow, and decide whether to accept the handoff.

- **Due:** 2026-12-06
- **Sprint Backlog:** [the issues scheduled into SPRINT-10](https://github.com/Team8TemporaryName/Team8DebuggingGym/milestone/8)
- **Planned Velocity:** 18
- **Actual Velocity:** 18. All 18 story points selected for Sprint 10 were completed; there is no later sprint, so unfinished work remains open in the unscheduled product backlog.

#### REL-10

- **Released:** [v0.10.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0) on 2026-12-06.
- **Checked QRs:** [QR-02](quality-requirements/qr/QR-02.md) — [QRT-02](quality-requirements/qr/QR-02.md#qrt-02) passed in SPRINT-10.

  See the [Quality Requirement Testing Plan](#quality-requirement-testing-plan) for each test's result, last check, and evidence.
- **Checked UATs:** [UAT-01](user-acceptance-tests.md#uat-01), [UAT-02](user-acceptance-tests.md#uat-02), and [UAT-03](user-acceptance-tests.md#uat-03), SPRINT-10. See the [Week 10 customer handoff report](../reports/week-10/meeting-report.md#user-acceptance-tests) for runners, caveats, and decisions.

## Quality Requirement Testing Plan

| QR | QRT | Status | Checked | Planned for sprint | Evidence |
| --- | --- | --- | --- | --- | --- |
| [QR-01](quality-requirements/qr/QR-01.md) | [QR-01 QRT-01](quality-requirements/qr/QR-01.md#qrt-01) | Not verified | None | [SPRINT-06](#sprint-06) | None |
| [QR-02](quality-requirements/qr/QR-02.md) | [QR-02 QRT-02](quality-requirements/qr/QR-02.md#qrt-02) | Passes | [SPRINT-10](#sprint-10) | [SPRINT-06](#sprint-06) | [SPRINT-10 Product Code CI run 47698258825](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/47698258825); [SPRINT-06 evidence](../reports/week-06/qr-02-qr-03-automated-qrt-evidence.md#qr-02-qrt-02--ci-testability) |
| [QR-03](quality-requirements/qr/QR-03.md) | [QR-03 QRT-03](quality-requirements/qr/QR-03.md#qrt-03) | Passes | [SPRINT-06](#sprint-06) | [SPRINT-06](#sprint-06) | [QR-03 QRT-03 CI evidence](../reports/week-06/qr-02-qr-03-automated-qrt-evidence.md#qr-03-qrt-03--local-verification-workspace-cleanup) |
| [QR-03](quality-requirements/qr/QR-03.md) | [QR-03 QRT-04](quality-requirements/qr/QR-03.md#qrt-04) | Not verified | None | [SPRINT-06](#sprint-06) | None |
| [QR-04](quality-requirements/qr/QR-04.md) | [QR-04 QRT-05](quality-requirements/qr/QR-04.md#qrt-05) | Not verified | None | [SPRINT-06](#sprint-06) | None |
| [QR-05](quality-requirements/qr/QR-05.md) | [QR-05 QRT-01](quality-requirements/qr/QR-05.md#qrt-01) | Passes | [SPRINT-06](#sprint-06) | [SPRINT-06](#sprint-06) | [QR-05 QRT-01 staging evidence](../reports/week-06/qr-05-qrt-01-evidence.md) |
| [QR-06](quality-requirements/qr/QR-06.md) | [QR-06 QRT-01](quality-requirements/qr/QR-06.md#qrt-01) | Not verified | None | [SPRINT-08](#sprint-08) | Moved to SPRINT-08: sessions are scheduled for the testing sprint. |

## Progress Monitoring

- **Review:** the team's weekly review, Thursdays at 17:00 before the customer meeting; it reviews [threshold-of-success.md](threshold-of-success.md) and [risks.md](risks.md).
- **Checked by:** the accountable member of each scheduled issue reports its state, and the team walks the sprint backlog against the sprint's goal and the open risks.
- **Visible at:** the [project's table view](https://github.com/orgs/Team8TemporaryName/projects/1) and the sprints' GitHub milestones.
