# UT-01: First-time learner onboarding and exercise flow

**Status:** Planned  
**Design sprint:** SPRINT-07  
**Run sprint:** SPRINT-08

## Goal

Evaluate whether a learner unfamiliar with Debugging Gym can find, open, work on, and verify a debugging exercise through the supported VS Code extension flow, and identify points of confusion in the first session.

## Research Questions

1. Can a participant independently find and open an exercise in the VS Code extension?
2. Can a participant understand the exercise, investigate the defect, and submit a fix for verification?
3. Can a participant find their completion status and understand the verification feedback?

## Participant Profile

Recruit people aged 18 or older who have basic programming experience and have used VS Code, but have not previously used Debugging Gym. Prefer students or programming learners who are practicing debugging. Do not recruit team members, the customer, the instructor, or course staff.

**Recruitment target:** 5 participants; minimum 3 valid sessions.

Participants are assigned codes (P-01, P-02, etc.) in session order. A replacement receives the next unused code.

## The Tasks

All participants receive the same three tasks in the same order. Scenario text must not name interface labels, buttons, screens, steps, or step counts.

### Task 1 — Complete a debugging exercise (main task)

**Scenario:** You are practicing debugging in Python. You have been given an exercise with a defect. Use Debugging Gym to investigate the problem, make a correction, and check whether your solution fixes it.

- **Start point:** VS Code is installed with the Debugging Gym extension available; the staging service is reachable; no exercise is currently open. A seeded exercise is available to every participant.
- **End state:** The exercise is opened in the participant's workspace, the intended defect is fixed, and the official verification reports success.
- **Success criterion:** Unaided, Assisted, or Failed (definitions in the Protocol).
- **Time limit:** 15 minutes.
- **Help rule:** The facilitator may repeat the scenario or clarify unfamiliar words, but may not suggest interface actions or explain how to complete the task. Any other help is recorded as Assisted.

### Task 2 — Find and open another saved exercise

**Scenario:** You want to practice a different debugging problem. Find another exercise in the product's saved exercise library and open it to inspect what you need to work on.

- **Start point:** Task 1 is complete; participant has access to the staging product.
- **End state:** A different saved exercise is opened and its task/source is visible.
- **Success criterion:** Unaided, Assisted, or Failed.
- **Time limit:** 5 minutes.
- **Help rule:** Same rule as Task 1.

### Task 3 — Check your completion status

**Scenario:** You want to confirm that the product recorded your successful work and identify which exercise you completed.

- **Start point:** Task 1 is complete and Task 2 has been attempted; participant can access the product's exercise library.
- **End state:** Participant locates the completion indicator for Task 1's exercise and explains what it means.
- **Success criterion:** Unaided, Assisted, or Failed.
- **Time limit:** 3 minutes.
- **Help rule:** Same rule as Task 1.

## Protocol

1. Welcome the participant, explain the session and obtain consent before recording.
2. Confirm eligibility and complete the pre-test survey.
3. Explain think-aloud: describe what they are looking for and thinking, without needing to narrate every action.
4. Read each scenario verbatim. Do not teach the interface.
5. Observe silently; record actions, confusion, errors, time, and help requested. Apply the help rule consistently.
6. After each task, ask the SEQ question and record its response.
7. After all tasks, administer SUS and the open-ended post-test survey.
8. Debrief, answer questions, and remind participants of the withdrawal and data-handling arrangements.

Stop a task at its time limit, if the participant asks to stop, or if continuing would risk participant data or system safety.

## Measures

- Task completion outcome: Unaided, Assisted, Failed.
- Task duration in minutes/seconds, excluding scenario-reading time.
- Errors, unexpected actions, requests for help, and observed friction points.
- Single Ease Question (SEQ), after each task, on a 1–7 scale.
- System Usability Scale (SUS), after all tasks.
- Open-ended participant feedback.

### Usability Quality Requirement

- **Characteristic:** Interaction Capability
- **Sub-characteristic:** Learnability
- **Measure:** Percentage of participants who complete Task 1 unaided within 15 minutes.
- **Proposed threshold:** At least 80% of valid participants complete Task 1 unaided within the time limit.
- **Rationale:** Task 1 represents the first core learner flow. Unaided completion within a fixed time is an observable indicator of whether a newcomer can learn and use the flow without facilitator instruction.

The proposed measure and threshold are to be reviewed before sessions begin and must not be changed after data collection starts.

## Instrumentation

Instrumentation design and implementation are tracked separately. Reuse existing analytics events where appropriate; test events must be tagged `source=usability-test` and sent only to staging. No participant names, contact details, source code, or solution contents are collected in telemetry.

## Analysis Plan

- Report each participant's task outcome, duration, SEQ score, help requests, and observed issues.
- Calculate Task 1 unaided completion percentage and median completion time.
- Calculate median SEQ per task.
- Calculate SUS score per participant and report mean and median with sample size (`n`).
- Group open-ended comments and observations into themes.
- Rate findings by severity and recommend a change or follow-up.
- Compare observation notes with telemetry; state instrumentation gaps and study limitations.

## Schedule

Design in SPRINT-07. Sessions, analysis, QRT verdict, and findings are planned for SPRINT-08. Session dates will be arranged once recruitment is confirmed.

## Environment

Use staging over the university network with seeded synthetic exercises and test accounts. Reset test data between participants. Do not use production or real personal/payment data.

## Roles

- **Facilitator:** TBD
- **Observer:** TBD
- **Recorder:** TBD

## Consent And Data

See [consent template](consent.md). Raw session data and recordings, if consented, are stored in the team's private usability-data repository and restricted recordings folder, not in this product repository. Publish only sanitized summaries and anonymized quotations when separately permitted. Delete private study data after grading according to the agreed retention rule.

## Evidence Map

| Evidence | Location |
| --- | --- |
| Test design and sanitized results | This public UT-01 folder |
| Session notes and identity mapping | Private usability-data repository |
| Telemetry export | Private usability-data repository |
| Recordings (if consented) | Restricted team cloud folder |
| Week 8 summary and submission | Week 8 report and Moodle wrapper |

## Results

Results are pending until SPRINT-08. See [results.md](results.md).
