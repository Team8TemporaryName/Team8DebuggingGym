
# Analytics Plan

## Purpose

Debugging Gym uses privacy-conscious product analytics to understand how learners and teachers use the system and whether they find it useful.

The focus metric is user satisfaction across learners and teachers, measured through surveys. Product telemetry remains useful for diagnosing exercise usage and verification outcomes, but it is supporting evidence rather than a substitute for satisfaction data.

Analytics must not interfere with exercise generation, debugging, or verification.

## Analytics Provider

The application uses OpenPanel for event collection.

Configuration is provided through environment variables:

- `OPENPANEL_API_URL`: OpenPanel tracking endpoint.
- `OPENPANEL_CLIENT_ID`: OpenPanel client ID.
- `OPENPANEL_CLIENT_SECRET`: OpenPanel client secret.
- `COOKIE_SECURE`: Set to `true` when running behind HTTPS.

Analytics delivery is disabled when OpenPanel credentials are missing.

Staging and production must use separate OpenPanel projects and credentials to prevent test activity from contaminating production metrics.

## Focus Metric

The focus metric is **User Satisfaction Across Learners And Teachers**.

It measures whether both learner and teacher users find the system useful and usable, using survey responses. This was selected at the Week 6 customer review ([DEC-029](decisions.md#dec-029)) because weekly learner activity may fall to zero when a course ends, even if the product remains useful.

The customer asked the team to define the survey instrument and the numerical success threshold after usability testing. The example of four out of five respondents being satisfied was illustrative, not an agreed target. The exact questions, scale, aggregation method, sample size, and threshold therefore remain open. There is no satisfaction value yet.

### Supporting Usage Metric

**Weekly Active Learners Completing an Exercise** remains a supporting usage metric, not the focus metric.

Definition:

- Count distinct learner identifiers (`profileId`) that generate an `exercise_completed` event.
- Use a rolling seven-day reporting window.
- Include only events with `source = web`.
- Exclude events with `source = smoke` and `source = usability-test`.
- Use the production OpenPanel project for production reporting.

This metric provides context about exercise usage and completion while satisfaction is measured separately through surveys. Staging data must not be combined with production data.

## Counter-Metric

The counter-metric is **Exercise Verification Pass Rate**.

Definition:

- Numerator: number of `verification_run` events where `passed = true`.
- Denominator: total number of `verification_run` events.
- Calculation: successful verification runs divided by all verification runs, multiplied by 100.
- Include only events with `source = web` for production reporting.

This metric acts as a quality guardrail. An increase in exercise completions should not come at the expense of exercise difficulty or verification quality.

A sudden increase in pass rate may indicate that exercises have become too easy, while a significant decrease may indicate unclear instructions, faulty exercises, or verification problems.

## Supporting Usage Metric Tree

The supporting usage metric tree connects learner activity to successful exercise completion. It does not replace the survey-based focus metric.

```text
Weekly Active Learners Completing an Exercise
|
+-- Active Learners
|   |
|   +-- First Visits
|   +-- Returning Learners
|
+-- Exercise Engagement
|   |
|   +-- Exercises Generated
|   +-- Exercises Started
|
+-- Verification Activity
    |
    +-- Verification Attempts
    +-- Successful Verification Runs
    +-- Exercise Completions
```

Supporting measures include:

- Unique active learners.
- First visits and returning learners.
- Exercises generated.
- Exercises started.
- Verification attempts.
- Successful verification runs.
- Exercise completion count.
- Verification pass rate.
- Exercise usage by kind.
- Exercise generator distribution.

## Rejected Vanity Metric

**Total Application Opens** was considered but rejected as the focus metric.

Although `app_opened` events are useful for understanding visits and first-time usage, total application opens do not demonstrate that learners are completing exercises or receiving value from the application.

Repeated visits, refreshes, and automated tests could increase this number without improving the learner experience.

Application opens will therefore remain a supporting metric rather than the primary measure of product success.

## Event Schema

Every event includes a valid `source` property.

Allowed sources:

- `web`: Normal application usage.
- `usability-test`: Facilitated usability testing.
- `smoke`: Deployment smoke testing.

| Event | Required properties | Description |
| --- | --- | --- |
| `app_opened` | `first_visit`, `source` | Learner opens the application. |
| `exercise_generated` | `exercise_id`, `kind`, `generator`, `source` | An exercise is generated. |
| `exercise_started` | `exercise_id`, `kind`, `source` | Learner requests the launch configuration. |
| `verification_run` | `exercise_id`, `passed`, `source`, `participant_code` (optional, staging only) | Learner submits a fix for verification. |
| `exercise_completed` | `exercise_id`, `kind`, `source` | Learner successfully passes verification. |
| `usability_task_started` | `task_id`, `source` | Emitted when the user starts a task (source=usability-test). |
| `usability_task_completed` | `task_id`, `source` | Emitted when the task is completed (source=usability-test). |
| `usability_help_requested` | `task_id`, `source` | Emitted when the user clicks a hint button (source=usability-test). |

The `source` property is required for every event and identifies the origin of the activity.

### Event Triggers

- `app_opened`: Recorded when a learner opens the application.
- `exercise_generated`: Recorded after an exercise is successfully generated.
- `exercise_started`: Recorded when a learner requests an exercise launch configuration.
- `verification_run`: Recorded after a verification attempt finishes.
- `exercise_completed`: Recorded when verification succeeds.

A smoke test should use an existing event, such as `app_opened`, with `source = smoke`. It should not introduce a separate product event.

## Logical Metric Query Definitions

The following definitions describe the intended query logic independently of OpenPanel's exact query-builder syntax.

| Metric | Event | Calculation | Filters |
| --- | --- | --- | --- |
| Weekly active learners completing an exercise | `exercise_completed` | Distinct learner identifiers over seven days | `source = web` |
| First visits | `app_opened` | Count events where `first_visit = true` | `source = web` |
| Exercises generated | `exercise_generated` | Count events | `source = web` |
| Exercises started | `exercise_started` | Count events | `source = web` |
| Verification attempts | `verification_run` | Count events | `source = web` |
| Verification pass rate | `verification_run` | Passed attempts / all attempts × 100 | `source = web` |
| Successful completions | `exercise_completed` | Count events | `source = web` |

All production queries must use the production project and exclude smoke and usability-test traffic.

Exact saved OpenPanel query configurations and dashboard screenshots will be added after deployment in Sprint 7.

## Learner Identification

Each learner receives a randomly generated opaque identifier using UUID4.

The identifier is stored in the `dg_learner_id` cookie:

- HTTP-only.
- SameSite=Lax.
- One-year expiry.
- Secure flag configurable through `COOKIE_SECURE`.

The identifier is reused across visits and is not derived from names, email addresses, or other personal information.

## Privacy Requirements

Analytics events must not contain:

- Learner source code.
- Exercise solution contents.
- Passwords, API keys, or authentication tokens.
- Names, email addresses, or other direct personal identifiers.

Only event metadata required for product analysis should be collected.

The numbers this product is judged by, the events that produce them, and the pipeline that stores them.

## The Value And The Metrics

The focus metric is [user satisfaction](#user-satisfaction), measured by surveys, per the customer's decision at the Week 6 review ([`DEC-028`](decisions.md#dec-028)).
The exact measure and target are set once the Week 8 usability test supplies real user metrics, because the team does not yet have the measurement instruments in place.
The completed-exercises metric below is retained as the proxy the product is judged by while satisfaction data does not yet exist.

### The Metric Tree

The label is the metric's level: `Focus` is the focus metric, `L1` an input metric one level under it, and `L2` an input under an L1 input.
`(counter-metric)` marks the counter-metric, which guards the focus metric rather than feeding it.
Each metric's name links to its section.

- **Focus:** [User satisfaction](#user-satisfaction) (measured by surveys; exact measure pending)
  - **L1:** [Completed exercises per active learner per week](#completed-exercises-per-active-learner-per-week)
  - **L1 (counter-metric):** [Exercise starts per active learner per week](#exercise-starts-per-active-learner-per-week)
    - **L2:** [Active learners per week](#active-learners-per-week)

### Why This Focus Metric

The focus metric is user satisfaction, measured by surveys. It follows the customer's steer at the Week 6 review ([`DEC-028`](decisions.md#dec-028)): a completions-per-week metric depends on sustained real-learner traffic that the team cannot produce or guarantee after the course, whereas satisfaction is the value the value propositions promise and is measurable once the usability test supplies instruments.

Why the previous focus metric was rejected: "completed exercises per active learner per week" depends on real learner traffic and weekly submissions that may fall to zero once the course ends, so it cannot be sustained as a North Star metric by this team. It is retained as an L1 input and as the product's operating proxy, but it is no longer the focus.

### User satisfaction

- **Definition:** Users' (learners' and teachers') reported satisfaction with the system, collected by survey. Unit: a rating (e.g. a 1–5 scale) or the share of respondents who rate the product positively.
- **Source:** A survey instrument the team runs during and after the Week 8 usability test; the exact question and scale are set once the test defines the measurement.
- **Query:** none — survey results are collected and reported, not computed from the event pipeline.
- **Status:** pending. The measure and the target (the customer suggested e.g. "four out of five users are satisfied") are finalised at the usability test, per [`DEC-028`](decisions.md#dec-028).

### Completed exercises per active learner per week

- **Definition:** The number of exercises whose harness a learner made pass in a week, divided by the number of learners who were active that week (opened the app or an exercise). Unit: exercises per learner per week.
- **Source:** The [`exercise_completed`](#the-events) event, summed per learner, and the [`exercise_started`](#the-events) and [`app_opened`](#the-events) events that define an active learner. The [`exercise_completed`](#the-events) event's `source` field filters it.
- **Query:** `sum(exercise_completed where source != 'smoke') by (learner_id) / count(learners active that week)` over a seven-day window, excluding `source = smoke`.

### Exercise starts per active learner per week

- **Definition:** The number of times a learner opened an exercise in a week, divided by the number of active learners. Unit: starts per learner per week. This is the counter-metric: it guards the focus metric against being bought by inflated activity (many starts, few completions).
- **Source:** The [`exercise_started`](#the-events) event, per learner, excluding `source = smoke`.
- **Query:** `sum(exercise_started where source != 'smoke') by (learner_id) / count(active learners)` over a seven-day window. A rising starts-per-learner with a flat completions-per-learner signals learners starting but not finishing, which the team reads as a quality problem.

### Active learners per week

- **Definition:** The number of distinct learners who emitted at least one [`app_opened`](#the-events), [`exercise_started`](#the-events), or [`exercise_completed`](#the-events) event in a week. Unit: learners.
- **Source:** The [`app_opened`](#the-events), [`exercise_started`](#the-events), and [`exercise_completed`](#the-events) events, deduplicated per learner, excluding `source = smoke`.
- **Query:** `count(distinct learner_id where (app_opened or exercise_started or exercise_completed) and source != 'smoke')` over a seven-day window.

## The Events

The event table is the one registry of events. Every event name is `object_action` in snake case, and every event carries a `source` field whose value is `web`, `usability-test`, or `smoke`; `smoke` marks the team's own pipeline check and is excluded from every metric.
No event carries personal data; a learner is identified by an opaque `learner_id` generated at random, not derived from personal data and not reversible to a person.

| Event | Fires when | Fields | Collected at |
| ----- | ---------- | ------ | ------------ |
| `app_opened` | A learner opens the web app | `learner_id` (string, required), `first_visit` (boolean, optional), `source` (enum, required) | `webapp`, staging and production |
| `exercise_started` | A learner opens an exercise to solve it | `learner_id` (string, required), `exercise_id` (string, required), `kind` (string, required), `source` (enum, required) | `webapp`, staging and production |
| `exercise_completed` | A learner's fix passes the harness | `learner_id` (string, required), `exercise_id` (string, required), `kind` (string, required), `duration_ms` (integer, optional), `source` (enum, required) | `webapp`, staging and production |
| `exercise_generated` | A teacher or the system generates an exercise | `exercise_id` (string, required), `kind` (string, required), `generator` (string, required), `source` (enum, required) | `webapp`, staging and production |
| `verification_run` | A learner submits a fix for verification | `learner_id` (string, required), `exercise_id` (string, required), `outcome` (enum: pass/fail, required), `source` (enum, required) | `webapp`, staging and production |

The events cover the core task end to end: a learner opens the app (`app_opened`), opens an exercise to solve (`exercise_started`), submits a fix (`verification_run`), and completes it (`exercise_completed`), with generation recorded separately (`exercise_generated`).

## The Pipeline

The `webapp` container sends each event over an HTTP POST to the analytics backend, one per action, with the fields the table above records.
The analytics backend is OpenPanel, self-hosted on the university VM, with one environment scope per environment: a `staging` project and a `production` project, each with its own client credential.
The page records the retention as 30 days, which covers the longest metric window (one week) by a wide margin.
Collection is enabled by the environment variable `ANALYTICS_ENABLED` (default `false`); when disabled, the `webapp` records no event and the metrics read nothing.
The backend's deployment steps and configuration live in [`docs/deployment.md`](deployment.md#analytics-deployment), which this page links and does not repeat.
A test event is sent only to the staging scope and tagged `source=smoke`; the production scope contains only real traffic.
The backend's and dashboards' addresses and credentials are private-only and are never tracked.

## The Dashboard

Each environment has a dashboard: one in the `staging` scope and one in the `production` scope.
Each dashboard carries a chart for the focus metric's L1 input, active learners per week, named after the metric, which runs the `**Query:**` recorded in that metric's section.
A chart in the `staging` scope excludes `source=smoke` from the metric, and the staging dashboard carries an event list that shows the smoke event so the exclusion is visible; the production dashboard carries the same chart and query and receives no test traffic.
The dashboards' addresses and credentials are private-only and are never tracked.
Evidence is two sanitized screenshots, one per environment, in `reports/week-06/images/`, linked from the weekly report.

## Collected Data

The events collect an opaque `learner_id`, exercise and kind identifiers, a boolean `first_visit`, a `generator` name, and an `outcome` and `duration_ms`; the data lives in the OpenPanel instance on the university VM.
The product never collects a personal name, an email address, a phone number, a postal address, free text typed by a learner, or payment data, per the telemetry rules, and the `learner_id` is an opaque random identifier, not derived from personal data.
Collection is disabled by setting `ANALYTICS_ENABLED=false`.