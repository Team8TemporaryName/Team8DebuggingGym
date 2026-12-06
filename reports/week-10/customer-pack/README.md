# Customer quick guide

This guide describes the teacher and learner workflows in the published `v0.10.0` release and the decisions reached at the 2026-12-06 customer handoff. The operator confirmed that the university VM was running the matching tagged commit. See the [root handoff](../../../handoff.md), [Week 10 final report](../README.md), [meeting report](../meeting-report.md), [release status](release-status.md), and [classroom workflow status](classroom-workflow.md).

## Learners

1. Open the production application using the address supplied privately by the operator.
2. Register or sign in with a student account.
3. Download the VS Code extension from the application and install the VSIX package through VS Code's **Extensions → Install from VSIX** command.
4. Sign in to the extension, open an exercise from **Assigned**, and fix the intended defect.
5. Run the local harness, submit the work for server-side verification, and check the completion status in the application.

## Teachers

1. Sign in with the teacher account provisioned by the operator.
2. Create an exercise, review and edit its draft, then publish it.
3. Use the extension's **Manage** view to work with groups, folders, and assignments.
4. Create an exercise folder and add one or more exercises. A folder containing a single exercise is valid.
5. Use **Assign exercises** to assign the folder to a group. The customer prefers group-based folder assignment rather than individual-student assignment; a student may be enrolled in more than one group.
6. In **Manage → Create student accounts**, use **Import students (CSV)** to upload a roster file.
7. Use **Manage → Exercise folders → Export folder results (CSV)** for the group's folder results. The intended export is limited to students in the group assigned to the complete folder.

## Important limits of the current release

- **Roster import does not create accounts.** It records an email-to-group association that is applied when a student later registers with that email as their username. An operator must still arrange account registration separately.
- The import handler requires the name and course columns to be non-empty but does not use them to create accounts or validate the course against a schedule.
- The folder-results file labels its first column `email`, but the current implementation writes the student's application username there. Check the identifier before using the file for grading or Moodle import.
- The customer observed rows for students who had member exercises assigned when the folder itself was not assigned. Although the source describes folder-level filtering, the meeting did not resolve this live/source discrepancy. Group scoping is therefore not verified.
- The customer asked to remove individual-exercise results export and rely on group-based folder export. That change was not included in the released `v0.10.0` tag; do not assume the option has been removed.
- The release's folder-assignment API still permits an individual student target even though the customer wants folders assigned to groups. This policy is not fully enforced by the released API.
- A teacher can create a folder and add exercises. The interface does not expose removal of one exercise from an existing folder; deleting the whole folder is a different operation.
- No Moodle or external CSV validation was run. The templates are examples, not application-generated output.

The detailed requirements and decisions are in [classroom workflow status](classroom-workflow.md), [CSV contract](csv-contract.md), [DEC-052–DEC-056](../../../docs/decisions.md#dec-052), and the [Week 10 meeting report](../meeting-report.md).

## Operator and developer documentation

- [Setup and local run instructions](../../../docs/setup.md)
- [Deployment runbook](../../../docs/deployment.md)
- [Analytics plan](../../../docs/analytics.md)
- [Observability plan](../../../docs/observability.md)
- [Product issue tracker](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues)

Production addresses, dashboard URLs, credentials, and other private access details belong in the private Week 10 Moodle wrapper, not this public guide.
