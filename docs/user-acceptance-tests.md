# User acceptance tests

## The Tests

| Test              | Journey                                              | Status  | SPRINT-09 |
| ----------------- | ---------------------------------------------------- | ------- | --------- |
| [UAT-01](#uat-01) | Install the VS Code extension from web app and login | Active  | Pass      |
| [UAT-02](#uat-02) | Create an exersize that a student can start solving  | Active  | Pass      |
| [UAT-03](#uat-03) | Solve an exersize as a student                       | Active  | Pass      |

## UAT-01

Install the VS Code extension from web app and login

**Status:** Active

**Start state:** User has VS Code downloaded

**Steps:**
1. Open the web application
2. Follow instructions on the web app to download the extension and install it
3. Login as teacher using the provided credentials

**Expected result:** The user successfully logs in as a teacher and is ready to create exersizes

| Sprint    | Date       | Runner   | Build     | Result | Evidence                                                                        | DEC-nnn                         |
| --------- | ---------- | -------- | --------- | ------ | ------------------------------------------------------------------------------- | ------------------------------- |
| SPRINT-09 | 2026-12-01 | Customer | `e72cf6f` | Pass   | [Sprint 9 review](../reports/week-09/meeting-report.md#user-acceptance-tests)   | *TODO* |

## UAT-02

Create an exersize that a student can start solving

**Status:** Active

**Start state:** Extension is installed on the user's VS Code and is enabled, user is logged in as a teacher in VS Code

**Steps:** 
1. Generate an exersize
2. Upload the exersize
3. Create a student account in manage groups tab
4. Assign the newly created exersize to the newly created account
5. Log out from the teacher account
6. Log into the newly created student account

**Expected result:** The newly created student can log in using the provided credentials and see the exersize in the "Assigned" section

| Sprint    | Date       | Runner   | Build     | Result | Evidence                                                                        | DEC-nnn                         |
| --------- | ---------- | -------- | --------- | ------ | ------------------------------------------------------------------------------- | ------------------------------- |
| SPRINT-09 | 2026-12-01 | Customer | `e72cf6f` | Pass   | [Sprint 9 review](../reports/week-09/meeting-report.md#user-acceptance-tests)   | *TODO* |

## UAT-03

Solve an exersize as a student

**Status:** Active

**Start state:** A student account exists on the server, and an exersize is assigned to that account, user has extension installed and is logged in as said student account in VS Code

**Steps:** 
1. Open the exersize from the "Assigned" category
2. Examine its description
3. Fix the code
4. Verify the solution on the server
6. Log in as the same student on the web application

**Expected result:** The assignment is also shown on the web application, with a checkmark beside it to indicate it is solved

| Sprint    | Date       | Runner   | Build     | Result | Evidence                                                                        | DEC-nnn                         |
| --------- | ---------- | -------- | --------- | ------ | ------------------------------------------------------------------------------- | ------------------------------- |
| SPRINT-09 | 2026-12-01 | Customer | `e72cf6f` | Pass   | [Sprint 9 review](../reports/week-09/meeting-report.md#user-acceptance-tests)   | *TODO* |
