# Decisions

This file records each decision the team has made, one `DEC-nnn` section per
decision, in identifier order. A decision is written here before anything
cites it, and any artifact it changes cites it back.

## DEC-001

Debugging in the user's own IDE is the first priority.

- **Status:** Active
- **Date:** 2026-10-02
- **Made by:** Customer
- **Source:** [the kickoff meeting](../reports/week-01/meeting-report.md)
- **Why:** the customer judged "debugging in the user's own IDE" the most
  technically risky part — can the user's VS Code or browser connect to a VM
  we host? — and so the part to de-risk first.
  Exercise generation is second priority; the public gallery is lower.

## DEC-002

Target university students and non-beginners, not complete beginners.

- **Status:** Active
- **Date:** 2026-10-02
- **Made by:** Customer
- **Source:** [the kickoff meeting](../reports/week-01/meeting-report.md)
- **Why:** university students (bachelor and, depending on program, master)
  feel the pain of repeating the same kind of bug most acutely, and masters
  learning a new language are also candidates; a general audience is possible,
  but only students allow controlled assessment, which we need to show
  learning.

## DEC-003

Problems are self-contained and reproducible on the provided VM.

- **Status:** Active
- **Date:** 2026-10-02
- **Made by:** Customer
- **Source:** [the kickoff meeting](../reports/week-01/meeting-report.md)
- **Why:** problems must be self-contained (program + harness), reproducible
  via Docker containers or NixOS VMs on the provided 16 GB / 8 CPU VM, with
  minimal student prerequisites, so the environment stays invariable and the
  student's environment state is a non-issue for instructors.

## DEC-004

Debugging stays in the learner's own installed IDE, as a local debugging experience, with files available locally.

- **Status:** Active
- **Date:** 2026-10-14
- **Made by:** Customer
- **Source:** [the Week 2 validation meeting](../reports/week-02/meeting-report.md)
- **Why:** after the prototype demo the customer confirmed that debugging in
  VS Code installed locally is the right priority: "I think this code is a
  very capable IDE. And so yeah, let's keep it as a debugging tool, debugging
  environment." The standalone-application-vs-browser question is left open,
  but having the files available locally and a local debugging experience is
  closed.

## DEC-005

Accept the minimum usable product candidate, pulling the multi-language and public-gallery stories out of it.

- **Status:** Active
- **Date:** 2026-10-14
- **Made by:** Customer
- **Source:** [the Week 2 validation meeting](../reports/week-02/meeting-report.md)
- **Why:** the customer advised making the story set "a bit less ambitious"
  so a minimal usable product is reached more easily, and said both the
  multi-language story and the public-gallery story can be pulled out of the
  candidate. The core task they defined is: go to the site, get an exercise,
  connect to the server, solve the bug, get the harness verdict, and finish.

## DEC-006

The harness must not be modifiable by the student, so the success state is fixed.

- **Status:** reversed by [DEC-017](#dec-017)
- **Date:** 2026-10-14
- **Made by:** Customer (agrees with the team)
- **Source:** [the Week 2 validation meeting](../reports/week-02/meeting-report.md)
- **Why:** the team argued that if a student can change the check for success,
  they could just tell themselves they succeeded; the customer agreed: "the
  part that checks whether we have fixed the bug shouldn't be modifiable."

## DEC-007

Add a "choose an exercise you have not yet practiced" story; the public gallery exists so students can pick from a public pool and teachers can reuse exercises.

- **Status:** Active
- **Date:** 2026-10-14
- **Made by:** Customer
- **Source:** [the Week 2 validation meeting](../reports/week-02/meeting-report.md)
- **Why:** the customer reworded the "choose a problem kind" story into
  choosing an exercise not yet practiced ("as a user, I want to choose an
  exercise that I don't practice / what I already saw"), and justified the
  gallery by letting a student "choose exercises from a public pool... solve
  the same problems that my friend solves" and letting a teacher "select
  exercises prepared by someone else".

## DEC-008

Task authors may not modify the containers; the server controls what runs.

- **Status:** Active
- **Date:** 2026-10-14
- **Made by:** Customer
- **Source:** [the Week 2 validation meeting](../reports/week-02/meeting-report.md)
- **Why:** the customer agreed with the team that allowing task authors to
  supply their own container tools invites malicious software: "let's not give
  regular task creators options to modify the containers in any way so that we
  can control what's running on our server."

## DEC-009

Build the minimum usable product on a Python stack: a FastAPI backend, a minimal web front end, and debugpy-based debug environments, with LLM-based exercise generation.

- **Status:** Active
- **Date:** 2026-10-15
- **Made by:** Team
- **Source:** the stack decision for Week 3
- **Why:** the Week 2 prototype already proved the riskiest part — attaching a
  learner's own VS Code to a hosted runtime over the Debug Adapter Protocol —
  in Python with `debugpy`. Reusing that proven path and keeping one language
  across the backend, the debug environments, and the generator lets the team
  reach a working slice fastest. FastAPI is a small, modern backend; a minimal
  HTML/JS front end is enough to choose a problem kind and get an exercise;
  exercise generation goes through the LLM provider's API with a deterministic
  local fallback for the constrained budget ([RISK-02](risks.md#risk-02)).

## DEC-010

Only instructors generate exercises; students access instructor-curated problems from a public gallery, and do not generate their own.

- **Status:** Active
- **Date:** 2026-10-24
- **Made by:** Customer
- **Source:** [the Week 3 validation meeting](../reports/week-03/meeting-report.md)
- **Why:** the customer re-scoped the MUP around the course use case: a teacher
  produces a problem, verifies it, and students practice what is provided. For
  the current version "we should let only instructors to generate problems for
  a given topic... students should not have this opportunity; they should only
  be able to access curated problems." A student's request for a generated
  exercise is not stored or executed on the platform — they only receive the
  code and harness.

## DEC-011

The public gallery, with instructor-curated and instructor-moderated problems, is a core part of the product.

- **Status:** Active
- **Date:** 2026-10-24
- **Made by:** Customer
- **Source:** [the Week 3 validation meeting](../reports/week-03/meeting-report.md)
- **Why:** the customer said a public gallery "is a very important part of the
  system": it lets an instructor author problems, pass them to students, and
  reuse them. Only problems verified by instructors can be stored, to keep the
  gallery free from malicious problems; a student's generated exercise is not
  stored or executed on the platform.

## DEC-012

The product moves toward a VS Code extension in future releases, with pre-installed relevant plugins.

- **Status:** Active
- **Date:** 2026-10-24
- **Made by:** Customer
- **Source:** [the Week 3 validation meeting](../reports/week-03/meeting-report.md)
- **Why:** the customer concluded that using VS Code "makes it necessary to have
  an extension for VS Code where the user can interact with the system: run some
  tests, click buttons, see the instructions for a problem right inside VS Code."
  The team agreed the product should move toward VS Code in future releases; the
  extension was not included in the MUP because the testing functionality could
  not be finished in time.

## DEC-013

No AI agent inside the learner's environment for now; keep the experience static with clear instructions and read-only code parts.

- **Status:** Active
- **Date:** 2026-10-24
- **Made by:** Customer
- **Source:** [the Week 3 validation meeting](../reports/week-03/meeting-report.md)
- **Why:** the customer is not sure an in-environment agent benefits education,
  so "let's keep things more or less static and not introduce an agent." Focus
  first on clear instructions for the learner (probably inside the VS Code
  extension) and on limiting where the learner should expect to find the bug,
  for example by making some parts of the code read-only. An agent, if any,
  comes last.

## DEC-014

Multi-file exercises are required; the web-app's editable code field is deprecated in favour of the VS Code extension.

- **Status:** Active
- **Date:** 2026-10-26
- **Made by:** Customer
- **Source:** [the Week 4 validation meeting](../reports/week-04/meeting-report.md)
- **Why:** the customer wants multi-file setups because they let students train
  realistic conditions where they jump between files to find bugs: "I think we
  do need multi-file setups." Because VS Code is already a full editor, the
  customer sees no need for the editable code field on the site: "I don't think
  we need this code preview on the site, honestly. Like, we already have an
  editor, like VS Code."

## DEC-015

Prioritize the VS Code extension over the web application for the learner experience.

- **Status:** Active
- **Date:** 2026-10-26
- **Made by:** Customer
- **Source:** [the Week 4 validation meeting](../reports/week-04/meeting-report.md)
- **Why:** the customer confirmed the product should "move away from a web
  application and focus our efforts on the extension", because the web-app
  editor cannot handle large or multi-file exercises and lacks language-server
  tooling. The extension is the primary surface going forward.

## DEC-016

Learner-submitted code runs on the server inside sandboxed containers with capped resources.

- **Status:** Active
- **Date:** 2026-10-26
- **Made by:** Customer
- **Source:** [the Week 4 validation meeting](../reports/week-04/meeting-report.md)
- **Why:** the customer and team agreed that remote evaluation is the only way
  to prevent a student from falsely claiming success, and that student-submitted
  code may crash the server unless sandboxed. The decision is to run code in
  separate containers, cap the resources a program may use, and limit networking
  inside containers.

## DEC-017

The harness is editable by the learner, with an option to restore the server version.

- **Status:** Active
- **Reverses:** [DEC-006](#dec-006)
- **Date:** 2026-10-26
- **Made by:** Customer
- **Source:** [the Week 4 validation meeting](../reports/week-04/meeting-report.md)
- **Why:** the customer agreed the harness is a learning tool and the learner
  should be able to edit it, while also being able to revert it to the server
  version. The harness as an ordinary, editable file lets the learner run it
  from the terminal, and hidden tests on the server decide the true verdict.

## DEC-018

Each exercise opens as its own folder/workspace with automatic versioning, so learners manage and back up their work.

- **Status:** Active
- **Date:** 2026-10-26
- **Made by:** Customer
- **Source:** [the Week 4 validation meeting](../reports/week-04/meeting-report.md)
- **Why:** the customer wants a per-exercise folder so a learner can manage and
  delete exercises and see their progress, and wants versioning (a git
  repository per exercise) so learners do not lose progress and can back up to
  GitHub. This also lets teachers review a student's work as proof of work.

## DEC-019

The recommended VS Code settings and language extensions are generated dynamically per exercise.

- **Status:** Active
- **Date:** 2026-10-26
- **Made by:** Customer
- **Source:** [the Week 4 validation meeting](../reports/week-04/meeting-report.md)
- **Why:** the customer asked for a ready-to-use `settings.json` and recommended
  extensions generated dynamically depending on the languages an exercise
  covers, rather than packaging every language extension up front. Language
  extensions should be recommended (not force-installed) as the learner takes
  exercises in a given language.

## DEC-020

The exercise workspace uses one top-level git repository rather than a repository per exercise folder.

- **Status:** Active
- **Date:** 2026-10-30
- **Made by:** Customer
- **Source:** [the Week 5 validation meeting](../reports/week-05/meeting-report.md)
- **Why:** the customer preferred one repository at the top level so history survives deleting an exercise folder and is easy to back up; per-file history and per-exercise commit naming cover the clutter.

## DEC-021

Exercises are grouped visually into packages without changing the physical layout, and dependencies can be provided per package.

- **Status:** Active
- **Date:** 2026-10-30
- **Made by:** Customer
- **Source:** [the Week 5 validation meeting](../reports/week-05/meeting-report.md)
- **Why:** the customer agreed to a packages concept for grouping exercises by name without moving files, and to run dependencies with `uv` for now; local container running is a later "should have".

## DEC-022

Hidden tests on the server are protected so the learner cannot read them, and the product uses `uv` for dependencies for now.

- **Status:** Active
- **Date:** 2026-10-30
- **Made by:** Customer
- **Source:** [the Week 5 validation meeting](../reports/week-05/meeting-report.md)
- **Why:** the customer asked to protect hidden tests via server file permissions so printing the harness does not reveal them, and to use `uv` for dependencies rather than sandboxing immediately.

## DEC-023

Students and teachers have separate access and interfaces, a teacher interface in the extension and on the site, and a public, instructor-curated exercise library.

- **Status:** Active
- **Date:** 2026-10-30
- **Made by:** Customer
- **Source:** [the Week 5 validation meeting](../reports/week-05/meeting-report.md)
- **Why:** the customer confirmed separate student/teacher access and a teacher interface, assignment of exercises to students, and a public (instructor-curated) library as confirmed scope for later sprints. Only instructors generate; students browse and solve. The access-key interface and teacher exercise creation are delivered as the first slice; assigning exercise sets to students is explicitly deferred to a separately refined future story and is not part of Issue #78.

## DEC-024

Support at least two languages (Python and one more), and one exercise and one package use one language.

- **Status:** Active
- **Date:** 2026-10-30
- **Made by:** Customer
- **Source:** [the Week 5 validation meeting](../reports/week-05/meeting-report.md)
- **Why:** the customer asked for at least two supported languages in the exercise format, with each exercise and package tied to one language.

## DEC-025

After the MUP, run user-acceptance tests with real students, then hand the project over to the customer at the course's end.

- **Status:** Active
- **Date:** 2026-10-30
- **Made by:** Customer
- **Source:** [the Week 5 validation meeting](../reports/week-05/meeting-report.md)
- **Why:** the customer requested user-acceptance testing with real students after the minimum usable product, and handover at the end of the course.

## DEC-026

Use OpenPanel for privacy-conscious product analytics, with separate staging and production scopes and best-effort event delivery.

- **Status:** Active
- **Date:** 2026-11-12
- **Made by:** Development Team
- **Source:** Issue [#79](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues/79)
- **Why:** The team needs reliable product metrics to understand learner engagement and exercise outcomes. OpenPanel provides event collection, while separate environment scopes prevent staging and smoke-test traffic from contaminating production metrics. Analytics failures must not interrupt core application functionality.

## DEC-027

Re-scope the learner core task around the current VS Code extension workflow.

- **Status:** Active
- **Date:** 2026-11-09
- **Made by:** Customer
- **Source:** [the Week 6 customer Sprint Review](../reports/week-06/meeting-report.md)
- **Why:** The customer said the original measure no longer reflected the product as it now works. The ordinary learner flow should use the VS Code extension to obtain and work on an exercise, without requiring the learner to follow the deployment/setup guide as part of normal exercise use.

## DEC-028

Add the operator–teacher–learner workflow as a separate end-to-end threshold of success.

- **Status:** Active
- **Date:** 2026-11-09
- **Made by:** Customer
- **Source:** [the Week 6 customer Sprint Review](../reports/week-06/meeting-report.md)
- **Why:** The customer described the wider classroom workflow: an operator deploys the system and creates accounts; a teacher creates and assigns an exercise set; learners discover, solve, and submit exercises and receive verdicts; learners reconcile later teacher updates; and the teacher exports results in a CSV accepted by Moodle or an agreed validation check. The team agreed to express this as a role-split end-to-end goal, recorded as TOS-05.

## DEC-029

Use user satisfaction across learners and teachers as the focus metric, measured through surveys.

- **Status:** Active
- **Date:** 2026-11-09
- **Made by:** Customer
- **Source:** [the Week 6 customer Sprint Review](../reports/week-06/meeting-report.md)
- **Why:** The customer considered weekly exercise completions too dependent on a particular course's ongoing activity. Satisfaction across both learners and teachers is a more durable measure. The survey instrument and numerical success threshold are to be defined after usability testing; the customer's example of four out of five satisfied respondents was not an agreed target.

## DEC-030

Model assignment groupings as exercise sets with shared exercise references.

- **Status:** Active
- **Date:** 2026-11-09
- **Made by:** Customer
- **Source:** [the Week 6 customer Sprint Review](../reports/week-06/meeting-report.md)
- **Why:** The customer agreed on an exercise-set concept for assigning several exercises together, including a set containing one exercise. The same exercise may be referenced from more than one set without duplicating the underlying exercise files.

## DEC-031

Let teachers choose whether an edit affects one exercise or all of its linked uses.

- **Status:** Active
- **Date:** 2026-11-09
- **Made by:** Customer
- **Source:** [the Week 6 customer Sprint Review](../reports/week-06/meeting-report.md)
- **Why:** A teacher may want to change only one exercise-set copy or propagate a change everywhere the exercise is used. The customer asked for this choice to be made in the teacher workflow. A teacher who is not the author of a public-gallery exercise must create a new exercise rather than modify the original.

## DEC-032

Use a visible update indicator and a manual reconciliation flow when a teacher changes an exercise.

- **Status:** Active
- **Date:** 2026-11-09
- **Made by:** Customer
- **Source:** [the Week 6 customer Sprint Review](../reports/week-06/meeting-report.md)
- **Why:** The customer preferred manual retrieval of teacher-published updates because automatic propagation could create merge conflicts and lose learner work. The team proposed Git-based preservation and Git stash as an initial option; the customer considered it plausible, with conflict handling still to be validated.

## DEC-033

Research and prototype container-based exercise isolation with a refresh/restart action.

- **Status:** Active
- **Date:** 2026-11-09
- **Made by:** Customer
- **Source:** [the Week 6 customer Sprint Review](../reports/week-06/meeting-report.md)
- **Why:** The customer wanted learner and teacher code isolated for reproducibility and to prevent exercise code from modifying files outside its workspace. The team agreed to research or try a container-based approach and provide a way to restart a sandbox that has become unusable; this is a research/prototype commitment, not a promise that the complete production solution is already implemented.

## DEC-034

Provide per-exercise dependency environments and teacher-editable exercise scaffolding.

- **Status:** Active
- **Date:** 2026-11-09
- **Made by:** Customer
- **Source:** [the Week 6 customer Sprint Review](../reports/week-06/meeting-report.md)
- **Why:** Different exercises may require different dependency versions. The customer agreed to exercise-specific environments that teachers can adjust, together with scaffolding for the exercise source, public and private harness material, settings, and a Dockerfile that can be tuned for the execution environment. The private harness remains unavailable to learners.

## DEC-035

Generate a private ground-truth solution and build the verification harness against it.

- **Status:** Active
- **Date:** 2026-11-09
- **Made by:** Customer
- **Source:** [the Week 6 customer Sprint Review](../reports/week-06/meeting-report.md)
- **Why:** The customer asked whether exercise generation produces a correct reference version. The team agreed to generate a private ground-truth solution and use it as the basis for the harness, so the intended defect and its correction have an explicit oracle.

## DEC-036

Retain learner submissions for post-deadline audit rather than require complete run-time anti-tampering.

- **Status:** Active
- **Date:** 2026-11-09
- **Made by:** Customer
- **Source:** [the Week 6 customer Sprint Review](../reports/week-06/meeting-report.md)
- **Why:** The customer proposed retaining submitted work on the server and in Git history, then reviewing submissions after the deadline with an agent for workarounds or malicious behavior. This removes the requirement to make every run-time tampering technique impossible. It does not reverse [DEC-022](#dec-022)'s server-side protection of hidden tests.

## DEC-037

Use neutral “product user” wording for the documentation-access threshold.

- **Status:** Active
- **Date:** 2026-11-09
- **Made by:** Customer
- **Source:** [the Week 6 customer Sprint Review](../reports/week-06/meeting-report.md)
- **Why:** The customer noted that setup and deployment documentation may be used by an operator rather than a learner, and suggested replacing “learner” with the neutral term “product user” in TOS-04.

## DEC-038

Keep UT-01 usability testing focused on the VS Code extension; cover the web site in the user-acceptance test instead.

- **Status:** Active
- **Date:** 2026-11-30
- **Made by:** Customer
- **Source:** [the Week 7 design review](../reports/week-07/meeting-report.md)
- **Why:** During the Week 7 design review the customer confirmed the usability test should stay on the extension — "let's not focus on the site. I confirm this" — because the extension is the primary learner surface, while asking that at least one test covering the web site be introduced into the later user-acceptance testing rather than the usability test.

## DEC-039

Delete private participant data and the private repository by a fixed date, not after the course is graded.

- **Status:** Active
- **Date:** 2026-11-30
- **Made by:** Customer
- **Source:** [the Week 7 design review](../reports/week-07/meeting-report.md)
- **Why:** The customer pointed out that "after the course is graded" could be as late as a year later, so the consent form should instead commit to removing personal data and the private repository by a specific fixed date written in the consent form. The consent form states the end-of-course date, **Sunday 6 December 2026**, to avoid an accidental privacy leak.

## DEC-040

Add a short VS Code onboarding step (opening the sidebar and the terminal) to the UT-01 pre-test briefing so it is not counted as assistance.

- **Status:** Active
- **Date:** 2026-11-30
- **Made by:** Customer
- **Source:** [the Week 7 design review](../reports/week-07/meeting-report.md)
- **Why:** The customer observed that not every participant knows how to open the VS Code sidebar or terminal, and asked for a short tutorial on that specific editor before the timed tasks begin, so it becomes onboarding rather than in-task assistance.

## DEC-041

Change UT-01 Task 3's end state so the participant finishes by selecting an exercise, not merely identifying a category.

- **Status:** Active
- **Date:** 2026-11-30
- **Made by:** Customer
- **Source:** [the Week 7 design review](../reports/week-07/meeting-report.md)
- **Why:** The customer noted the original end state ("identify an exercise category") finished without an observable action, so the task should end with the participant actually picking and opening an exercise, which is a more complete scenario and produces an event in the system.

## DEC-042

Report explicit target numbers for the usability measures (for example, a target median SEQ) alongside completion and time.

- **Status:** Active
- **Date:** 2026-11-30
- **Made by:** Customer
- **Source:** [the Week 7 design review](../reports/week-07/meeting-report.md)
- **Why:** When asked whether the planned results would answer what the customer needed to decide, the customer said the report was mostly fine but was "lacking... which numbers you target" — for example which median SEQ the team targets — so the team agreed to add explicit target values to the reported measures.
Accept UAT-01 as passing after the teacher signs in using the corrected server URL.

- **Status:** Active
- **Date:** 2026-12-01
- **Made by:** Customer
- **Source:** [the Sprint 9 customer review](../reports/week-09/meeting-report.md)
- **Why:** The teacher reached the teacher interface after the missing `http://` scheme was added manually. The customer accepted the test as passed and asked the team to correct the extension's default server URL so that the manual change is not needed.

## DEC-043

Accept UAT-01 as passing after the teacher installs the extension from the deployed application and authenticates successfully.

- **Status:** Active
- **Date:** 2026-12-01
- **Made by:** Customer
- **Source:** [the Sprint 9 customer review](../reports/week-09/meeting-report.md)
- **Why:** The customer signed in after the team corrected the extension's default server URL to include its scheme. The customer accepted the journey as passing and asked the team to correct the default so a manual URL change would not be required.

## DEC-044

Accept UAT-02 as passing after the student signs in and sees the assigned exercise.

- **Status:** Active
- **Date:** 2026-12-01
- **Made by:** Customer
- **Source:** [the Sprint 9 customer review](../reports/week-09/meeting-report.md)
- **Why:** The customer confirmed that the newly created student account could sign in and find the assigned exercise in the **Assigned** section.

## DEC-045

Accept UAT-03 as passing after remote verification and the web-app completion marker are confirmed.

- **Status:** Active
- **Date:** 2026-12-01
- **Made by:** Customer
- **Source:** [the Sprint 9 customer review](../reports/week-09/meeting-report.md)
- **Why:** The local harness run failed, but the learner's corrected exercise passed remote server verification and the customer confirmed the solved marker in the web application's assigned-task view.

## DEC-046

The operator should provision student accounts from existing institutional data, while teachers assign exercises to selected students or groups.

- **Status:** Active
- **Date:** 2026-12-01
- **Made by:** Customer
- **Source:** [the Sprint 9 customer review](../reports/week-09/meeting-report.md)
- **Why:** Creating student accounts one at a time would be tedious for teachers. The operator is better placed to import student data from Moodle or another existing institutional source; teachers should then select students or groups when assigning exercises.

## DEC-047

Teachers should explicitly choose which exercise files are shared with students, while private tests remain unshared.

- **Status:** Active
- **Date:** 2026-12-01
- **Made by:** Customer
- **Source:** [the Sprint 9 customer review](../reports/week-09/meeting-report.md)
- **Why:** A filename convention such as an underscore prefix can conflict with special filenames such as `__init__.py`. Explicit file-level selection gives teachers clearer control over which public tests and harness files reach students and keeps private tests separate.

## DEC-048

Move the deadlines for TOS-01 and TOS-05 to the end of Sprint 10.

- **Status:** Active
- **Date:** 2026-12-01
- **Made by:** Customer
- **Source:** [the Sprint 9 customer review](../reports/week-09/meeting-report.md)
- **Why:** The week-based targets no longer matched the team's progress because work had slipped across sprint boundaries. The customer agreed to use the remaining sprint as the revised deadline: the core learner flow could be counted as achieved with the later date, while TOS-05 still had almost a sprint remaining for the outstanding classroom-workflow capabilities. Both measures therefore move to 2026-12-06, the end of Sprint 10.


## DEC-049

Accept UAT-01 as passing after the customer installs the v0.10.0 extension and authenticates as a teacher.

- **Status:** Active
- **Date:** 2026-12-06
- **Made by:** Customer
- **Source:** [the Sprint 10 customer handoff](../reports/week-10/meeting-report.md)
- **Why:** The customer downloaded the extension from the deployed application, installed the VSIX, signed in with the teacher account, and confirmed that the teacher functionality was available.

## DEC-050

Accept UAT-02 as passing after the student opens the assigned exercise, while recording that local verification was not checked in this journey.

- **Status:** Active
- **Date:** 2026-12-06
- **Made by:** Customer
- **Source:** [the Sprint 10 customer handoff](../reports/week-10/meeting-report.md)
- **Why:** After an initial generation and cached-draft problem, the customer created and uploaded a usable exercise, assigned it to a student, and confirmed that the student could open it from **Assigned**. The customer called the test a pass, while noting that a local check would also have been useful.

## DEC-051

Accept UAT-03 as passing after local checks, server-side verification, and the web-app completion marker all succeed.

- **Status:** Active
- **Date:** 2026-12-06
- **Made by:** Customer
- **Source:** [the Sprint 10 customer handoff](../reports/week-10/meeting-report.md)
- **Why:** The customer ran the local harness, received a pass from remote verification, and then confirmed the solved marker in the web application's assigned-task view.

## DEC-052

Assign exercise folders to groups, not directly to individual students, and allow a folder to contain a single exercise.

- **Status:** Active
- **Date:** 2026-12-06
- **Made by:** Customer
- **Source:** [the Sprint 10 customer handoff](../reports/week-10/meeting-report.md)
- **Why:** The customer preferred consistent group assignment for every exercise set, including a one-exercise lab, rather than a separate individual-student assignment path.

## DEC-053

Allow a student to belong to more than one group.

- **Status:** Active
- **Date:** 2026-12-06
- **Made by:** Customer
- **Source:** [the Sprint 10 customer handoff](../reports/week-10/meeting-report.md)
- **Why:** The customer explicitly confirmed that a student may be a member of several groups, which is needed when common exercises and group-specific exercises are combined.

## DEC-054

Export folder results only for students in the group assigned to the complete folder.

- **Status:** Active
- **Date:** 2026-12-06
- **Made by:** Customer
- **Source:** [the Sprint 10 customer handoff](../reports/week-10/meeting-report.md)
- **Why:** The customer accepted group-scoped folder export so that a teacher can export one group's results even when some exercises are shared across several groups.

## DEC-055

Remove the single-exercise results export option from the teacher-facing workflow and rely on group-based folder exports instead.

- **Status:** Active
- **Date:** 2026-12-06
- **Made by:** Customer
- **Source:** [the Sprint 10 customer handoff](../reports/week-10/meeting-report.md)
- **Why:** The customer concluded that a single-exercise export does not identify the group context needed for interpreting results and preferred a group-scoped export of an exercise folder.

## DEC-056

Keep `e1`, `e2`, and subsequent exercise-column labels in the results CSV for now.

- **Status:** Active
- **Date:** 2026-12-06
- **Made by:** Customer
- **Source:** [the Sprint 10 customer handoff](../reports/week-10/meeting-report.md)
- **Why:** The customer considered exercise titles as possible column labels but preferred to keep the current short labels until a concrete use case justifies changing them.

## DEC-057

Accept the handoff on the condition that the team finalizes and submits the promised materials by the submission deadline.

- **Status:** Active
- **Date:** 2026-12-06
- **Made by:** Customer
- **Source:** [the Sprint 10 customer handoff](../reports/week-10/meeting-report.md)
- **Why:** The customer accepted the handoff knowing the team would complete the handoff links and final course artifacts, and said the handoff was accepted as it would stand at submission time. This is not an acceptance of every unresolved product capability.

## DEC-058

Keep the product repository public for the course closeout.

- **Status:** Active
- **Date:** 2026-12-06
- **Made by:** Customer
- **Source:** [the Sprint 10 customer handoff](../reports/week-10/meeting-report.md)
- **Why:** When asked whether the repository should become private, the customer preferred to keep it public.

## DEC-059

Do not export the university VM's deployed data before shutdown; shutdown and later IT removal are sufficient.

- **Status:** Active
- **Date:** 2026-12-06
- **Made by:** Customer
- **Source:** [the Sprint 10 customer handoff](../reports/week-10/meeting-report.md)
- **Why:** The customer said the deployed data had no value requiring export, that shutdown was sufficient, and that university IT would later remove the VM. The shutdown itself remains a separate operational action and is not recorded as completed here.
