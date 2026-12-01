# Week 6 — technical feature issue drafts

Draft issue bodies for the technical feature work requested before the analytics
week. Each maps to a `US-nn` story and (where relevant) an `FR-nnn`. Paste each
into the `user-story` GitHub issue form. The `MoSCoW` field and the `Story
Points` field are set on the issue after creation; the `user-story` label is
applied by the form.

Priority grouping per the request: **US-013..US-017 are Must Haves**
(server-stored exercises, teacher/student interfaces, teacher generation,
student browse-only, extension download); **US-018..US-019 are Should Haves**
(user accounts/login, completed-exercise tracking).

---

## US-013: Store generated exercises on the server and re-fetch them

**Summary:** As a learner, I want the exercises I generate to be stored on the server and retrievable by id, so that I can reopen and verify them without relying on my local state.

**Value proposition:** VP-02

**Traces to:**
- Week 5 action point "Check the file submissions and the package system"
- `DEC-014`

**Rests on:**
- `ASM-03`

**Acceptance criteria:**
- [ ] AC-01: Given I generate an exercise, when the server responds, then the exercise is persisted server-side with a stable `id`.
- [ ] AC-02: Given a stored exercise, when I request it by `id`, then the server returns its program, harness, and task, independent of any local files.
- [ ] AC-03: Given an exercise generated earlier, when I verify a fix for it, then the server evaluates against the stored exercise and returns a pass/fail verdict.
- [ ] AC-04: Given the server restarts, when I request a previously stored exercise, then it is still retrievable.

**Priority reason:** Must Have: without server-side storage the learner's progress depends on local state, which the customer asked to move away from; the core task (solve and verify) needs a stable server record.

---

## US-014: Separate teacher and student interfaces via a teacher access key

**Summary:** As a teacher, I want a button at the top of the app to enter a teacher access key, so that I can switch to the teacher interface when the key is valid.

**Value proposition:** VP-01

**Traces to:**
- Week 5 action point "Design the exercise-library and teacher-assignment flow (students vs. teachers)"
- `DEC-023`

**Rests on:**
- `ASM-01`

**Acceptance criteria:**
- [ ] AC-01: Given I am on the app, when I enter a valid teacher access key, then the interface switches to the teacher view.
- [ ] AC-02: Given I am on the app, when I enter an invalid teacher access key, then I stay on the student view and see an error.
- [ ] AC-03: Given I am in the teacher view, when I reload the page, then the teacher view persists for the session.

**Priority reason:** Must Have: the customer confirmed separate student and teacher access is core scope (`DEC-023`); without it a teacher cannot manage exercises.

---

## US-015: Teacher generates and stores an exercise with a prompt, name, and description

**Summary:** As a teacher, I want to generate an exercise from a prompt and save it with a name and description, so that the exercise is stored on the server and available to students.

**Value proposition:** VP-02

**Traces to:**
- `DEC-023`

**Rests on:**
- `ASM-03`

**Acceptance criteria:**
- [ ] AC-01: Given I am a teacher, when I enter a prompt and request generation, then the server generates an exercise and stores it with a name and description I provided.
- [ ] AC-02: Given a teacher-generated exercise, when students view the catalogue, then the exercise appears with its name and description.
- [ ] AC-03: Given I enter an empty prompt or missing name, when I submit, then the server rejects the request with a clear error.

**Priority reason:** Must Have: the customer asked for a small, extensible teacher-curated library (`DEC-023`); teacher generation is how exercises enter the server.

---

## US-016: Student browses and solves exercises without generating

**Summary:** As a student, I want to browse the exercises available on the server and solve them, but not generate new ones, so that I practise the curated set.

**Value proposition:** VP-01

**Traces to:**
- `DEC-023`

**Rests on:**
- `ASM-01`

**Acceptance criteria:**
- [ ] AC-01: Given I am a student, when I open the app, then I see the list of exercises available on the server.
- [ ] AC-02: Given I am a student, when I choose an exercise, then I can open and solve it.
- [ ] AC-03: Given I am a student, when I try to generate an exercise, then the server refuses and returns a student-role error.

**Priority reason:** Must Have: the customer confirmed only instructors generate and students access the curated gallery (`DEC-010`, `DEC-023`); browse-and-solve is the student's core task.

---

## US-017: Download the VS Code extension from the web app

**Summary:** As a learner, I want to download the VS Code extension from the web application page, so that I can install it without a separate source.

**Value proposition:** VP-03

**Traces to:**
- Week 5 action point "Release the extension with the GitHub release"
- `DEC-012`

**Rests on:**
- `ASM-02`

**Acceptance criteria:**
- [ ] AC-01: Given I am on the web app, when I look for the extension, then I see a download link/button.
- [ ] AC-02: Given I click the download link, when the server serves it, then the served file is the correct extension package.
- [ ] AC-03: Given I download the extension, when I install it in VS Code, then it loads and connects to the web app.

**Priority reason:** Must Have: the customer asked how the extension is delivered and suggested serving it from the web app (`DEC-012`); a static download link is the simplest delivery.

---

## US-018: Log in with separate student and teacher accounts

**Summary:** As a user, I want to log in with a student or teacher account, so that the app knows who I am and what I am allowed to do.

**Value proposition:** VP-01

**Traces to:**
- `DEC-023`

**Rests on:**
- `ASM-01`

**Acceptance criteria:**
- [ ] AC-01: Given I am a registered user, when I log in with my credentials, then I am authenticated and the app shows my role (student or teacher).
- [ ] AC-02: Given I am not logged in, when I use the app, then I am limited to what an anonymous or student role allows.
- [ ] AC-03: Given two accounts, when one is a teacher and one a student, then each sees the interface for their role.

**Priority reason:** Should Have: separate accounts formalise the teacher/student roles (`DEC-023`), but the access-key approach in US-014 already covers the core need, so full accounts can follow.

---

## US-019: Track which exercises a student has completed

**Summary:** As a student, I want the server to record which exercises I have completed and show it to me, so that I can see my progress.

**Value proposition:** VP-01

**Traces to:**
- Week 4 decision on progress
- `DEC-023`

**Rests on:**
- `ASM-01`

**Acceptance criteria:**
- [ ] AC-01: Given I complete an exercise, when the harness passes, then the server records that I completed it.
- [ ] AC-02: Given I view the exercise list, when an exercise is completed, then it shows a checkmark or equivalent marker.
- [ ] AC-03: Given I complete the same exercise again, when I finish, then the record stays completed and is not duplicated.

**Priority reason:** Should Have: progress tracking is valuable for the learner and matches the plan, but the browse-and-solve flow (`US-016`) works without it.

---

## US-020: See how the product is used

**Summary:** As a product analyst, I want to read how the product is used from recorded events and a focus metric, so that the team can act on real usage.

**Value proposition:** VP-01

**Traces to:**
- `FR-016`, `ADR-005`

**Rests on:**
- `ASM-01`

**Acceptance criteria:**
- [ ] AC-01: Given learners use the product, when the product records an event for each core-task step, then the analytics backend stores those events with their fields.
- [ ] AC-02: Given the recorded events, when I query the focus metric, then I get the number the product's value is read from.
- [ ] AC-03: Given the staging dashboard, when I view it, then a chart shows the focus metric or its L1 input and excludes `source=smoke` events.

**Specified by:**
- [FR-016](https://github.com/Team8TemporaryName/Team8DebuggingGym/blob/main/docs/functional-requirements/fr/FR-016.md)
- [ADR-005](https://github.com/Team8TemporaryName/Team8DebuggingGym/blob/main/docs/architecture/adr/ADR-005.md)

**Priority reason:** Must Have: the analytics capability is Week 6 scope; without it the team cannot read the product's value from real use.

---

## US-021: Diagnose a quality problem from the operating signals

**Summary:** As a system operator, I want to diagnose a quality problem from the product's signals and an SLI, so that a failed request is traceable to its cause.

**Value proposition:** VP-01

**Traces to:**
- `FR-017`, `QR-05`, `ADR-006`

**Rests on:**
- `ASM-04`

**Acceptance criteria:**
- [ ] AC-01: Given a failed request in the core task, when I query the staging organization, then it returns the request's log point with its `request_id`, route, and outcome within five seconds.
- [ ] AC-02: Given the `SLI` is `Active`, when I run its query, then it returns a numeric P95 for the failure series within one minute.
- [ ] AC-03: Given the observability dashboard, when I view it, then a chart names the `SLI` and runs its recorded query.

**Specified by:**
- [FR-017](https://github.com/Team8TemporaryName/Team8DebuggingGym/blob/main/docs/functional-requirements/fr/FR-017.md)
- [ADR-006](https://github.com/Team8TemporaryName/Team8DebuggingGym/blob/main/docs/architecture/adr/ADR-006.md)

**Priority reason:** Must Have: the observability capability is Week 6 scope and names the `SLI` the diagnosability test reads; without it the team cannot keep the product diagnosable.