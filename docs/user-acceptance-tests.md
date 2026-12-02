# User acceptance tests

## The Tests

| Test                | Journey                                                   | Status | SPRINT-09 | SPRINT-10   |
| ------------------- | --------------------------------------------------------- | ------ | --------- | ----------- |
| [UAT-01](#uat-01)   | Install the VS Code extension from the web app and log in | Active | Pass      | Not yet run |
| [UAT-02](#uat-02)   | Create an exercise that a student can start solving       | Active | Pass      | Not yet run |
| [UAT-03](#uat-03)   | Solve an exercise as a student                            | Active | Pass      | Not yet run |

**SPRINT-09 build:** The meeting record does not identify the deployed commit or release tag. The previously entered `e72cf6f` is a merge commit created on 2026-12-02, after the 2026-12-01 review, so it is not used as the tested build. The deployment record must be checked before this field can be completed.

## UAT-01

Install the VS Code extension from the web app and log in.

**Status:** Active

**Start state:** VS Code is installed. The deployed web application is available at `<production-url>`. A synthetic teacher account named `teacher-uat09` exists; its credentials are provided through the private Moodle submission wrapper.

**Steps:**

1. Open the web application at `<production-url>`.
2. Follow the web application's instructions to download the VS Code extension package.
3. In VS Code, open Extensions, choose **Install from VSIX**, and select the downloaded package.
4. Open the Debugging Gym extension.
5. Log in using the `teacher-uat09` test account.

**Expected result:** The extension successfully authenticates the teacher and exposes the teacher functionality needed to create exercises.

| Sprint    | Date       | Runner   | Build        | Result | Evidence                                                                      | DEC-nnn                         |
| --------- | ---------- | -------- | ------------ | ------ | ----------------------------------------------------------------------------- | ------------------------------- |
| SPRINT-09 | 2026-12-01 | Customer | Not recorded | Pass   | [Sprint 9 review](../reports/week-09/meeting-report.md#user-acceptance-tests) | [DEC-038](decisions.md#dec-038) |

## UAT-02

Create an exercise that a student can start solving.

**Status:** Active

**Start state:** VS Code is installed. The extension is installed and enabled, and the user is logged in as the synthetic teacher `teacher-uat09`. The deployed web application is available at `<production-url>`.

**Steps:**

1. Generate an exercise named `uat-09-exercise`.
2. Upload the exercise to the web application.
3. Open **Manage Groups** and create a group named `uat-09-group`.
4. Create a synthetic student account named `student-uat09`.
5. Enroll `student-uat09` in `uat-09-group`.
6. Assign `uat-09-exercise` to the student or the group.
7. Log out of the teacher account.
8. Log in using the `student-uat09` test account.
9. Open the **Assigned** section and check that the exercise is listed.

**Expected result:** The student can log in and sees `uat-09-exercise` in the **Assigned** section.

| Sprint    | Date       | Runner   | Build        | Result | Evidence                                                                      | DEC-nnn                         |
| --------- | ---------- | -------- | ------------ | ------ | ----------------------------------------------------------------------------- | ------------------------------- |
| SPRINT-09 | 2026-12-01 | Customer | Not recorded | Pass   | [Sprint 9 review](../reports/week-09/meeting-report.md#user-acceptance-tests) | [DEC-039](decisions.md#dec-039) |

## UAT-03

Solve an exercise as a student.

**Status:** Active

**Start state:** The synthetic student account `student-uat09` exists, `uat-09-exercise` is assigned to it, and the student is logged in to the VS Code extension.

**Steps:**

1. Open `uat-09-exercise` from the **Assigned** category in the extension.
2. Read the exercise description.
3. Fix the intended defect in the exercise code.
4. Verify the solution on the server.
5. Open the web application at `<production-url>` and log in as `student-uat09`.
6. Open **Assigned tasks** and check the status of `uat-09-exercise`.

**Expected result:** Server-side verification accepts the corrected solution, and the web application shows the exercise as solved with a checkmark.

| Sprint    | Date       | Runner   | Build        | Result | Evidence                                                                      | DEC-nnn                         |
| --------- | ---------- | -------- | ------------ | ------ | ----------------------------------------------------------------------------- | ------------------------------- |
| SPRINT-09 | 2026-12-01 | Customer | Not recorded | Pass   | [Sprint 9 review](../reports/week-09/meeting-report.md#user-acceptance-tests) | [DEC-040](decisions.md#dec-040) |
