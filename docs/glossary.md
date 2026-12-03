# Glossary

The words this project uses in one way only.

## Exercise Flow

### Exercise

A self-contained unit of practice: a program with a planted defect, a problem kind, and a harness that reports whether the defect is gone.

**Defined by:** [`FR-002`](functional-requirements/fr/FR-002.md).

### Problem kind

A named category of debugging problem a learner trains, such as a null pointer, an off-by-one, or a race condition.

**Defined by:** [`FR-001`](functional-requirements/fr/FR-001.md).

### Harness

The learner-accessible test program included with an exercise, which can be run and edited locally, while separate server-side tests determine the official pass/fail verdict.

**Defined by:** [`FR-003`](functional-requirements/fr/FR-003.md), [`FR-009`](functional-requirements/fr/FR-009.md).

## Gallery

### Gallery

The public, instructor-curated list of problems a learner can choose to practice, separate from on-demand generation.

**Defined by:** [`FR-005`](functional-requirements/fr/FR-005.md).

### Instructor

The user who generates and verifies problems for the gallery; only instructors generate exercises, per [`DEC-010`](decisions.md#dec-010).

**Defined by:** [the product vision's boundary](product-vision.md#boundary).

## Debug Environment

### Debug runtime

The isolated container that runs a learner's exercise and harness and exposes a Debug Adapter Protocol server the learner's VS Code attaches to.

**Defined by:** [the container view](architecture/README.md#container-responsibilities).

### VS Code extension

The client that brings the choose, generate, verify, and task flow into the learner's own VS Code, calling the web app's API.

**Defined by:** [`FR-006`](functional-requirements/fr/FR-006.md).

## Product Analytics

### Focus metric

The one number the product's value is read from. It represents the outcome that the product exists to deliver, rather than activity for its own sake.

**Defined by:** [the analytics plan](analytics.md#focus-metric).

### Input metric

A measure of a user or system action that contributes to the focus metric and that the team can influence through product changes.

**Defined by:** [the analytics plan](analytics.md#supporting-usage-metric-tree).

### Counter-metric

A guardrail metric that reveals whether improving the focus metric is causing harm elsewhere. It guards the focus metric; it is not an input that feeds it.

**Defined by:** [the analytics plan](analytics.md#counter-metric).

### Metric tree

A nested map of the focus metric, its counter-metric, and the input metrics that contribute to it. The levels show the relationship between outcomes and the actions or measures beneath them.

**Defined by:** [the analytics plan](analytics.md#supporting-usage-metric-tree).

### Usability Test

A test where representative users attempt tasks on a product while observers record their actions and feedback to evaluate usability.

### Participant

A representative user who takes part in a usability test.

### Usability Session

A single instance of a participant completing the usability test tasks with a facilitator, observer, and recorder.

### Consent

The agreement a participant gives before taking part, confirming they understand the recording, data use, and their right to withdraw.

### Recording

The audio and/or video capture of a usability session, stored privately for analysis.

### Measure

The specific behavior or outcome a test observes (e.g., task completion, time on task, SEQ rating).

### Metric

The numeric aggregation of a measure across participants (e.g., median time on task, SUS mean).

### Statistic

A calculated value describing a sample (e.g., mean, median) used to summarize the metric.

### SUS (System Usability Scale)

A 10-item questionnaire scored 0–100 that measures perceived usability.

### SEQ (Single Ease Question)

A 7-point question asked after each task to rate perceived difficulty.

### Event

One action the product records, with its fields and where it was emitted, named `object_action` in the event table.

**Defined by:** [the analytics plan's events](analytics.md#the-events).

### Instrumentation

The code in the product's containers that records an event or emits a signal for the telemetry pipeline.

**Defined by:** [the analytics plan's pipeline](analytics.md#the-pipeline).

### Analytics backend

The self-hosted service (OpenPanel) that stores the product's events and serves the analytics dashboards.

**Defined by:** [the analytics plan's pipeline](analytics.md#the-pipeline).

## Observability

### Signal

What the product reports about its own operation: a metric, a log, or a trace.

**Defined by:** [the observability plan's signals](observability.md#the-signals).

### SLI

A service level indicator: a product quality signal the product emits and the pipeline records, in a unit, over a window, by a query.

**Defined by:** [the observability plan's SLIs](observability.md#the-slis).

### Service level indicator

The full name of an `SLI`, a service level indicator.

**Defined by:** [the observability plan's SLIs](observability.md#the-slis).

### Observability

The practice of turning the product's operating signals into numbers an operator reads, via the observability plan and its dashboards.

**Defined by:** [the observability plan](observability.md).

### Telemetry

The events and signals the product records and sends to the telemetry backends.

**Defined by:** [the analytics plan](analytics.md) and [the observability plan](observability.md).

### Observability backend

The self-hosted service (OpenObserve) that stores the product's signals and serves the observability dashboards.

**Defined by:** [the observability plan's pipeline](observability.md#the-pipeline).

### Dashboard

The environment-scoped view, in a telemetry backend, that charts a metric or an `SLI` by running the query its section records.

**Defined by:** [the analytics plan's dashboard](analytics.md#the-dashboard) and [the observability plan's dashboard](observability.md#the-dashboard).
