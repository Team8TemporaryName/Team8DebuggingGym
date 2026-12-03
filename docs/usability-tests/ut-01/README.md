# UT-01: Core Learner Workflow Usability

**Status:** Planned
**Design sprint:** SPRINT-07
**Run sprint:** SPRINT-08

**Goal:** Evaluate whether learners can complete the core debugging workflow using the VS Code extension.

*Scope per [DEC-038](../../../docs/decisions.md#dec-038): UT-01 stays focused on the VS Code extension; the web site is covered by at least one task in the later user-acceptance testing, not in this usability test.*

## Research Questions

- Can users find and open an exercise?
- Do users understand the task instructions?
- Can users identify and fix the bug?
- Can users run tests and verify their solution?
- Is the feedback provided by the extension clear?

## Test Criteria

- **Sub-characteristic:** Usability — effectiveness
- **Measure:** Task completion, errors, and assistance required.
- **Quality Requirement:** [QR-06](../../quality-requirements/qr/QR-06.md)

## Consent And Data

Participation is voluntary. Participants will be informed about the purpose of the test, the data collected, and how the data will be used. Consent will be obtained before each session.

See [consent.md](consent.md).

## Evidence Map

- **Session records:** [sessions/](sessions/)
- **Screenshots:** [images/](images/)
- **Questionnaire:** [surveys.md](surveys.md)
- **Consent records:** [consent.md](consent.md)
- **Results:** [results.md](results.md)

## Participants

Participants should have basic Python programming knowledge and experience using a code editor, but no prior experience with Debugging Gym.

## Test Environment

- VS Code with the Debugging Gym extension installed.
- Python environment configured.
- A prepared exercise available to participants.
- Each participant starts with the original, unmodified exercise.

## The Tasks

### Task 1: Debug and Verify a Basic Function (Main Task)

**Scenario:** You are a learner trying to complete a basic Python debugging exercise. Open the Debugging Gym extension, find the available exercise, understand what the code is supposed to do, fix the bug, and use the verification tool to confirm your solution is correct.

- **Start point:** The VS Code workspace is open to the Debugging Gym extension.
- **End state:** The participant has fixed the code and sees a verification success message.
- **Success criterion:** `Unaided` if completed alone. `Assisted` if they needed a hint. `Failed` if not completed.
- **Time limit:** 10 minutes.
- **Help rule:** If the participant asks a direct question, the facilitator may answer with "What do you think is happening here?" (This counts as `Assisted`). No direct answers are given.

### Task 2: Run Tests Locally

**Scenario:** You have made some changes to the code. Now, run the local test harness to see if your changes pass the tests.

- **Start point:** The participant is looking at the modified code in the editor.
- **End state:** The participant sees the local test results output.
- **Success criterion:** `Unaided` if completed alone. `Assisted` if they needed help finding the command. `Failed` if not completed.
- **Time limit:** 5 minutes.
- **Help rule:** Point to the terminal if they are lost (counts as `Assisted`).

### Task 3: Explore the Gallery

**Scenario:** In the Debugging Gym **extension**, explore the public gallery to see what other exercises are available. Find an exercise category that interests you and open an exercise from it. Do not use the website.

- **Start point:** The participant is at the main Debugging Gym interface **in the VS Code extension**.
- **End state:** The participant navigates to the gallery in the extension, identifies an exercise category, and selects an exercise.
- **Success criterion:** `Unaided` if completed alone. `Assisted` if they needed help navigating. `Failed` if not completed.
- **Time limit:** 5 minutes.
- **Help rule:** No help unless they are completely stuck for more than 2 minutes (counts as `Assisted`).

*Changed per [DEC-041](../../../docs/decisions.md#dec-041) (the task ends by selecting an exercise so it finishes with an observable action that produces an event in the system) and [DEC-038](../../../docs/decisions.md#dec-038) (the task stays in the VS Code extension; the web site is covered in the user-acceptance test instead).*

## Protocol

The session follows the steps in sessions/README.md. Before the timed tasks begin, the facilitator runs a short onboarding walkthrough of the VS Code editor — opening the sidebar and the terminal — so that not knowing those basic editor actions is not counted as in-task assistance. *Added per [DEC-040](../../../docs/decisions.md#dec-040).* The facilitator then reads the pre-test, gives the think-aloud instruction, reads the scenario, enforces the no-help rule, collects SEQ, SUS, and post-test, and debriefs the participant.

## Measures

- **Task completion and assistance:** Recorded as `Unaided`, `Assisted`, or `Failed` per task.
- **Time on task:** The time taken for each task (up to the time limit).
- **SEQ:** The participant's rating (1-7) after each task.
- **SUS:** The participant's final usability score (0-100).

### Target numbers

Per [DEC-042](../../../docs/decisions.md#dec-042), the team reports explicit targets for the usability measures, not just the observed values:

- **Main task (Task 1) completion:** at least 80% of counted participants complete with `Unaided` or `Assisted`, with at most one `Assisted` (matching [QR-06 QRT-01](../../quality-requirements/qr/QR-06.md#qrt-01)).
- **Median time on Task 1:** at most 8 of the 10 minutes.
- **Median SEQ for each task:** at least 5 out of 7.
- **SUS:** a mean of at least 68 (the SUS industry benchmark).

These targets are declared before the sessions; the results report the observed values against them.

## Instrumentation

**What we must observe:** We need to track task completion, where users get stuck, and whether they use the verification flow.

**Week 6 events reused:** `code_run_started`, `exercise_loaded`, `verification_requested`.

**Events added:** `usability_task_started`, `usability_task_completed`, `usability_help_requested`.

**Environment and store:** Staging deployment, writing to the standard PostHog/analytics store.

**Session linking:** We will use the participant code (`P-nn`) passed as a property in the event payload (staging test only).

**Cannot cover:** We cannot automatically measure the SEQ or SUS scores, as those are collected manually on paper.

## Roles

- **Facilitator:** @Magel0n
- **Observer:** @NikitaRUniverse
- **Recorder:** @Tedor49

## Data Collection

During each session, record:

- Task completion (successful, partially successful, unsuccessful).
- Errors and difficulties encountered.
- Actions and navigation choices.
- Requests for assistance (Whether participant needed moderator assistance).
- Participant comments and observations.

## Results

See [results.md](results.md).

## Participant Profile

We are looking for participants who are **18 or older** and have **basic Python programming knowledge** and experience using a code editor (like VS Code). They must have **no prior experience** with Debugging Gym.

- **Recruitment target:** At least 3 participants (5 is our design target).
- **Recruitment plan:** We will reach out to classmates who are not on the team and match the profile.

## Schedule

- **Dates:** Sessions will be arranged in SPRINT-08.
- **Location:** In person, on the university network.
- **Session plan:** If sessions straddle SPRINT-07 and SPRINT-08, the first session will be in SPRINT-08.

## Environment

- **Deployment:** Staging deployment on the university network.
- **Data:** The seed will be reset to synthetic data before each session.
- **Payment:** No real payment is made.
- **Instrumentation:** Verified before the first counted session.

## Analysis Plan

- **Per-participant table:** Columns for each task's outcome (Unaided/Assisted/Failed), time, and SEQ.
- **Aggregate:** Main task completion rate and median time.
- **SEQ:** Median SEQ for each task.
- **SUS:** Mean and median (`n=<count>` caveat).
- **Thematic analysis:** Coding of open-ended post-test answers.
- **Severity rating:** For each finding.
- **Instrumentation comparison:** Compare our manual notes with the analytics events.
- **Limitations:** Small sample size, single location.

## Consent And Data

See [consent.md](consent.md).

**Private Repository:** [Team8DebuggingGym-usability-data](https://github.com/Team8TemporaryName/Team8DebuggingGym-usability-data) (Private, team and instructors as readers).

**Recordings Folder:** [UT-01 Recordings](https://drive.google.com/drive/folders/15jI9EAHsgmFUmr0gnh1GZ9TbXtMSwXNH?usp=sharing) (Shared with team and instructors).

## Evidence Map

- **Public record:** This file (`docs/usability-tests/ut-01/README.md`).
- **Private text repository:** `Team8DebuggingGym-usability-data` (consent records, identity mapping, working analysis).
- **Telemetry export:** The test's telemetry export (from the analytics store).
- **Cloud recordings folder:** The team-owned cloud folder.
- **Moodle wrapper:** The submission PDF.
- **Week 8 report:** `reports/week-08/README.md`.

No item is in two places, and no raw participant data is in the product repository.
