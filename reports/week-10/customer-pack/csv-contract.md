# Student import and exercise-results CSV formats

This page records the formats shown during the 2026-12-06 customer review, the decisions reached, and the limits that remain. The example files are synthetic templates, not files produced by the application.

## Student import

The requested header is:

```csv
email,first name,second name,group,course
```

- `email`: email/username the student will use when registering.
- `first name` and `second name`: required non-empty columns in the current parser.
- `group`: group name used to create or locate a teacher-owned group.
- `course`: required by the current parser, but not validated against a schedule.

During the review, the customer imported a synthetic CSV and saw the result message **Students for later registration; no accounts created**. The import stores a pending email-to-group association. It does not create accounts or use the name/course fields to provision a profile. When the student later registers with that email as their username, the pending group association is applied.

**Status:** Partial. The customer saw this behavior but did not accept it as proof that the full operator-side account-provisioning requirement is met.

[Download the synthetic student-import header template](student-import-template.csv).

## Group-scoped folder-results export

The export shape shown in the release is a matrix:

```csv
email,e1,e2,...,eN
```

- Each row represents one student.
- Each `eN` column represents one exercise in the folder.
- `0` means not solved; `1` means solved.
- The customer agreed to keep the short `e1`, `e2`, … labels for now ([DEC-056](../../../docs/decisions.md#dec-056)).

The customer decided that this export must be scoped to the group assigned to the complete folder, not all students who happen to have one or more member exercises assigned. The customer described a use case where common exercises are shared across groups but each group also has unique exercises; an export for G1 should include only G1's students ([DEC-054](../../../docs/decisions.md#dec-054)). A student may belong to multiple groups ([DEC-053](../../../docs/decisions.md#dec-053)).

During the meeting, the customer observed results for students assigned to individual exercises even though the folder itself was not assigned. The release source contains a folder-level assignment query whose comments describe the intended whole-folder scope, so the live observation and source-level description do not agree. This discrepancy was not resolved during the meeting and must be reproduced before the group-scoping behavior is called verified.

The current implementation labels the first column `email`, but writes the application username. Confirm that the exported identifier is the required email value before external grading. No Moodle or other CSV validator was run during the review.

[Download the synthetic folder-results example](results-export-template.csv). This is an example, not product-generated output.

## Individual-exercise export

The team showed an individual-exercise results export during the meeting. The customer asked to remove this teacher-facing option and rely on group-based folder export instead ([DEC-055](../../../docs/decisions.md#dec-055)). The released source still contains an individual-exercise CSV route/helper; no removal was delivered in `v0.10.0`. Do not describe the option as removed.

## Validation still required

The customer agreed the grouping and export direction, but did not agree a complete external grading contract or validate a file. Still to establish:

- whether the first column must be an email address or can be the application username;
- the final matrix/header interpretation against the real Moodle or other agreed validator;
- whether the deployed folder export really filters by the group assigned to the complete folder;
- removal of the single-exercise export option from the teacher-facing workflow;
- the remaining account-provisioning workflow.

These unresolved parts mean [TOS-05](../../../docs/threshold-of-success.md#tos-05) was **Missed** at the end of Sprint 10.
