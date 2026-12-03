# Sprint 9 customer review script

## Context

**Problem space.** Learners need practical debugging exercises that they can complete in their own development environment.

**What we already believe.** The main workflow is teacher creates and assigns an exercise, then a learner opens it in VS Code, fixes it, and receives a server verdict. The three UATs cover this route; some quality checks and wider classroom-workflow goals still need evidence.

**Target.** Review the three core journeys, check the remaining quality and success goals, and clarify what the customer expects at handoff.

## Agenda

1. **Opening and permissions** (2 min) — ask questions 1–3 separately: permission to record, publish a sanitized transcript, and share it privately with instructors if publication is refused. **Show:** nothing.
2. **Core workflow** (8 min) — walk through [UAT-01](../../docs/user-acceptance-tests.md#uat-01), [UAT-02](../../docs/user-acceptance-tests.md#uat-02), and [UAT-03](../../docs/user-acceptance-tests.md#uat-03) using the web app and VS Code extension; ask question 4.
3. **Quality and success goals** (5 min) — review the [quality testing plan](../../docs/project-plan.md#quality-requirement-testing-plan) and [thresholds of success](../../docs/threshold-of-success.md); ask question 5.
4. **Handoff** (3 min) — show the [project README](../../README.md), setup instructions, and current release; ask question 6.
5. **Read-back** (2 min) — read the decisions and action points back to the customer; ask question 7.

**Total: 20 minutes.**

## Questions

1. May we record this meeting? (open)
2. May we publish a sanitized transcript in the repository? (open)
3. If publication is not permitted, may we share the recording or transcript privately with the instructors? (open)
4. Do these three journeys cover the main teacher-to-student workflow? What important step or problem is missing? (open)
5. Which open quality checks or success goals need more evidence before handoff? (open)
6. What do you expect us to hand over, and what information or access will you need? (open)
7. Have we captured the decisions and action points correctly? (closed)

## Roles

- **Moderator:** Magel0n
- **Note taker:** Doosuur14
- **Observer:** Tedor49

## Key improvements

1. **Question 4, before:** "Are the UATs okay?" — **after:** "Do these journeys cover the main teacher-to-student workflow? What is missing?" — *principle:* ask about coverage and gaps rather than general approval.
2. **Question 6, before:** "Are you ready for handoff?" — **after:** "What do you expect us to hand over, and what information or access will you need?" — *principle:* turn a broad readiness question into concrete handoff needs.
