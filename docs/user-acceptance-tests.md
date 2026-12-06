# User acceptance tests

## The Tests

| Test                | Journey                                                   | Status | SPRINT-09 | SPRINT-10   |
| ------------------- | --------------------------------------------------------- | ------ | --------- | ----------- |
| [UAT-01](#uat-01)   | Install the VS Code extension from the web app and log in | Active | Pass      | Pass        |
| [UAT-02](#uat-02)   | Create an exercise that a student can start solving       | Active | Pass      | Pass        |
| [UAT-03](#uat-03)   | Solve an exercise as a student                            | Active | Pass      | Pass        |

**SPRINT-09 build:** `e72cf6f` — the locally prepared build supplied directly to the university VM for the customer review.

**SPRINT-10 build:** [`v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0), commit [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728). The operator had confirmed before the meeting that the production VM was serving this exact tagged commit.

## UAT-01

Install the VS Code extension from the web app and log in.

**Status:** Active

**Start state:** VS Code is installed. The deployed web application is available at `<production-url>`. A synthetic teacher account named `teacher` exists; its credentials are provided through the private Moodle submission wrapper.

**Steps:**

1. Open the web application at `<production-url>`.
2. Follow the web application's instructions to download the VS Code extension package.
3. In VS Code, open Extensions, choose **Install from VSIX**, and select the downloaded package.
4. Open the Debugging Gym extension.
5. Log in using the `teacher` test account.

**Expected result:** The extension successfully authenticates the teacher and exposes the teacher functionality needed to create exercises.

| Sprint    | Date       | Runner   | Build        | Result | Evidence                                                                      | DEC-nnn                         |
| --------- | ---------- | -------- | ------------ | ------ | ----------------------------------------------------------------------------- | ------------------------------- |
| SPRINT-09 | 2026-12-01 | Customer | `e72cf6f`    | Pass   | [Sprint 9 review](../reports/week-09/meeting-report.md#user-acceptance-tests) | [DEC-043](decisions.md#dec-043) |
| SPRINT-10 | 2026-12-06 | Customer | [`v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0) | Pass | [Sprint 10 review](../reports/week-10/meeting-report.md#user-acceptance-tests) — installed VSIX from the web app and authenticated as teacher | [DEC-049](decisions.md#dec-049) |

## UAT-02

Create an exercise that a student can start solving.

**Status:** Active

**Start state:** VS Code is installed. The extension is installed and enabled, and the user is logged in as the synthetic teacher `teacher`. The deployed web application is available at `<production-url>`.

**Steps:**

1. Generate an exercise named `uat-exercise`.
2. Upload the exercise to the server.
3. Create a synthetic student account named `student`.
4. Assign `uat-exercise` to the student.
5. Log out of the teacher account.
6. Log in using the `student` test account and check the **Assigned** section for the exercise.

**Expected result:** The student can log in and sees `uat-exercise` in the **Assigned** section.

| Sprint    | Date       | Runner   | Build        | Result | Evidence                                                                      | DEC-nnn                         |
| --------- | ---------- | -------- | ------------ | ------ | ----------------------------------------------------------------------------- | ------------------------------- |
| SPRINT-09 | 2026-12-01 | Customer | `e72cf6f`    | Pass   | [Sprint 9 review](../reports/week-09/meeting-report.md#user-acceptance-tests) | [DEC-044](decisions.md#dec-044) |
| SPRINT-10 | 2026-12-06 | Customer | [`v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0) | Pass | [Sprint 10 review](../reports/week-10/meeting-report.md#user-acceptance-tests) — after recovering from an unusable draft, student opened the uploaded assignment; local verification not checked in this journey | [DEC-050](decisions.md#dec-050) |

## UAT-03

Solve an exercise as a student.

**Status:** Active

**Start state:** The synthetic student account `student` exists, `uat-exercise` is assigned to it, and the student is logged in to the VS Code extension.

**Steps:**

1. Open `uat-exercise` from the **Assigned** category in the extension.
2. Read the exercise description.
3. Fix the intended defect in the exercise code.
4. Verify the solution on the server.
5. Open the web application at `<production-url>` and log in as `student`.
6. Open **Assigned tasks** and check the status of `uat-exercise`.

**Expected result:** Server-side verification accepts the corrected solution, and the web application shows the exercise as solved with a checkmark.

| Sprint    | Date       | Runner   | Build        | Result | Evidence                                                                      | DEC-nnn                         |
| --------- | ---------- | -------- | ------------ | ------ | ----------------------------------------------------------------------------- | ------------------------------- |
| SPRINT-09 | 2026-12-01 | Customer | `e72cf6f`    | Pass   | [Sprint 9 review](../reports/week-09/meeting-report.md#user-acceptance-tests) | [DEC-045](decisions.md#dec-045) |
| SPRINT-10 | 2026-12-06 | Customer | [`v0.10.0`](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0) | Pass | [Sprint 10 review](../reports/week-10/meeting-report.md#user-acceptance-tests) — local harness, remote server verification, and web-app completion marker all passed | [DEC-051](decisions.md#dec-051) |
