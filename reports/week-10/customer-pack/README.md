# Customer quick guide

This guide describes the teacher and learner workflows in the published `v0.10.0` release. The operator confirmed on 2026-12-06 that the university VM is running the matching tagged commit. The guide still distinguishes available controls from incomplete behavior.

## Learners

1. Open the production application using the address supplied privately by the operator.
2. Register or sign in with a student account.
3. Download the VS Code extension from the application and install the VSIX package through VS Code's **Extensions → Install from VSIX** command.
4. Sign in to the extension, open an exercise from **Assigned**, and fix the intended defect.
5. Submit the work for server-side verification and check the completion status in the application.

## Teachers

1. Sign in with the teacher account provisioned by the operator.
2. Create an exercise, review and edit its draft, then publish it.
3. Use the extension's **Manage** view to work with groups, folders, and assignments.
4. In **Manage → Exercise folders**, create a folder, add exercises, and use **Assign exercises** to assign the folder to a group.
5. In **Manage → Create student accounts**, use **Import students (CSV)** to upload a roster file.
6. In **Manage → Exercise folders**, select a folder and use **Export folder results (CSV)**. The generated file is saved in the current VS Code workspace.

## Important limits of the current CSV workflows

- **Roster import does not create accounts.** It records an email-to-group association that is applied when a student later registers with that email as their username. An operator or teacher must still arrange account registration separately.
- The import handler currently uses the email and group fields. It requires the name and course columns to be non-empty but does not use them to create accounts or validate the course against a schedule.
- The folder-results file labels its first column `email`, but the current implementation writes the student's application username there. Check that the username is the intended email before using the file for grading or Moodle import.
- The extension's teacher panel exposes folder-results export. It does not currently expose a separate individual-exercise export action, although an API endpoint exists.
- A teacher can create a folder and add exercises. The current interface does not expose removal of one exercise from an existing folder; deleting the whole folder is a different operation.

These are explicit limitations to review with the customer. Do not describe the CSV exports as Moodle-validated or the complete roster-import workflow as delivered until an actual check establishes that.

## Operator and developer documentation

- [Setup and local run instructions](../../../docs/setup.md)
- [Deployment runbook](../../../docs/deployment.md)
- [Analytics plan](../../../docs/analytics.md)
- [Observability plan](../../../docs/observability.md)
- [Product issue tracker](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues)

Production addresses, dashboard URLs, credentials, and other private access details are supplied through the Week 10 Moodle wrapper, not this public guide.
