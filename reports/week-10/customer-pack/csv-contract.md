# Student import and exercise-results CSV formats

This page records the requested formats and the current implementation limits for the customer review. The examples are synthetic; the export sample is a template, not a file produced by the application.

## Student import

The requested header is:

```csv
email,first name,second name,group,course
```

- `email`: email/username the student will use when registering.
- `first name` and `second name`: accepted as non-empty columns in the current parser.
- `group`: group name used to create or locate a teacher-owned group.
- `course`: present in the requested format.

**Current implementation limit:** the import stores a pending email-to-group association for later student registration. It does not create accounts. The handler requires all five columns to be non-empty, but only uses the email and group values; it does not use the names to create a profile or validate the course against the schedule. A group is created if the teacher does not already have one with that name. Ask the customer whether this partial behavior is acceptable or whether account creation and schedule validation are required before the story can be accepted.

[Download the synthetic student-import header template](student-import-template.csv).

## Folder exercise-results export

The requested matrix format is:

```csv
email,e1,e2,...,eN
```

- One row represents one student assigned to the folder.
- Each `eN` column represents one exercise in that folder.
- `0` means not solved; `1` means solved.

The extension exposes folder-results export from **Manage → Exercise folders → Export folder results (CSV)**. The output is saved in the current VS Code workspace.

**Current implementation limit:** the output header calls the first column `email`, but the row value is the application's student username. Check that the usernames are the emails required by the external grading/Moodle workflow, and run an actual validation before claiming compatibility.

[Download the synthetic folder-results example](results-export-template.csv). This is an example, not product-generated output.

## Individual exercise export

An API endpoint for one exercise's results is present and returns an `email,e1` header with `0`/`1` status. The extension's teacher panel does not currently expose an individual-exercise export action, and the value in the `email` column is the account username. Confirm whether a user-facing individual export is required and whether the identifier is acceptable.

## Validation still required

The CSV shapes and the existence of API/teacher-panel actions do not prove that the import/export behavior satisfies the classroom workflow. Check the actual deployed build, the real (synthetic) sample file, the identifier values, and the customer's Moodle or other agreed validator. Record the observed result and any customer decision in the post-meeting artifacts.
