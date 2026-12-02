# User acceptance tests

## The Tests

| Test              | Journey                                              | Status  |
| ----------------- | ---------------------------------------------------- | ------- |
| [UAT-01](#uat-01) | Install the VS Code extension from web app and login | Active  |
| [UAT-02](#uat-02) | Create an exersize that a student can start solving  | Active  |
| [UAT-03](#uat-03) | Solve an exersize as a student                       | Active  |

## UAT-01

Install the VS Code extension from web app and login

**Status:** Active

**Start state:** User has VS Code downloaded

**Steps:** Open the web application, download the extension, install it, and login as teacher using the provided credentials

**Expected result:** The user successfully logs in as a teacher and is ready to create exersizes

## UAT-02

Create an exersize that a student can start solving

**Status:** Active

**Start state:** Extension is installed on the user's VS Code and is enabled

**Steps:** Generate an exersize, upload it, create a student account in manage groups tab and assign it to this account

**Expected result:** The newly created student can log in using the provided credentials and solve the exersize

## UAT-03

Solve an exersize as a student

**Status:** Active

**Start state:** A student account exists on the server, and an exersize is assigned to that account

**Steps:** Log in as student, open the exersize, fix the code, and verify it on the server

**Expected result:** The notification reports the exersize as solver
