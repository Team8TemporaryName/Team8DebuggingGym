

# UT-01: Core Learner Workflow Usability

**Status:** Planned  
**Design sprint:** SPRINT-07  
**Run sprint:** SPRINT-08

**Goal:** Evaluate whether learners can complete the core debugging workflow using the VS Code extension.

## Research Questions

- Can users find and open an exercise?
- Do users understand the task instructions?
- Can users identify and fix the bug?
- Can users run tests and verify their solution?
- Is the feedback provided by the extension clear?

## Test Criteria

- **Sub-characteristic:** Usability — effectiveness
- **Measure:** Task completion, errors, and assistance required.


## Consent And Data

Participation is voluntary. Participants will be informed about the purpose of the test, the data collected, and how the data will be used. Consent will be obtained before each session.

See [consent.md](consent.md).

## Evidence Map

| Evidence | Location |
|---|---|
| Session records | [sessions/](sessions/) |
| Screenshots | [images/](images/) |
| Questionnaire | [surveys.md](surveys.md) |
| Consent records | [consent.md](consent.md) |
| Results | [results.md](results.md) |

## Participants

Participants should have basic Python programming knowledge and experience using a code editor, but no prior experience with Debugging Gym.

## Test Environment

- VS Code with the Debugging Gym extension installed.
- Python environment configured.
- A prepared exercise available to participants.
- Each participant starts with the original, unmodified exercise.

##  Usability Test Tasks

### Task 1: Open an Exercise

Find and open the available debugging exercise.

**Success criteria:** The participant successfully opens the exercise and accesses its task description.

### Task 2: Understand the Problem

Read the task description and explain what the program is expected to do.

**Success criteria:** The participant correctly understands the expected behavior.

### Task 3: Debug the Program

Investigate the code and attempt to fix the identified bug.

**Success criteria:** The participant makes an appropriate code change that addresses the problem.

### Task 4: Run Tests

Run the local test harness to check the solution.

**Success criteria:** The participant successfully runs the tests and understands the output.

### Task 5: Verify the Solution

Submit the solution for verification using the extension.

**Success criteria:** The participant receives the verification result and understands whether the solution passes.


## Data Collection

During each session, record:

- Task completion (successful, partially successful, unsuccessful).
- Errors and difficulties encountered.
- Actions and navigation choices.
- Requests for assistance (Whether participant needed moderator assistance).
- Participant comments and observations.

## Results

See [results.md](results.md).



