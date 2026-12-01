# Container-Based Exercise Isolation — Feasibility And Limitations

**Date:** 2026-11-30
**Sprint:** SPRINT-07
**Author:** @Doosuur14
**Source decision:** [DEC-033](../../decisions.md#dec-033) — research and prototype container-based exercise isolation with a refresh/restart action, from the [Week 6 review](../../reports/week-06/meeting-report.md).

## Question

The customer asked the team to research which container-based approach can isolate
learner and teacher code for reproducibility and to prevent exercise code from
modifying files outside its workspace, and to prototype a run that can be
refreshed or restarted when the sandbox becomes unusable. This note records the
feasibility findings and the limitations that remain before a production solution
is committed.

## What Already Isolates Today

- **Server-side verification** already runs each learner's submission inside the
  `debug-runtime` container, a per-session, resource-limited container that owns
  the uploaded source for the session lifetime and exposes a Debug Adapter
  Protocol server the learner's VS Code attaches to ([ADR-001](../../architecture/adr/ADR-001.md),
  [FR-003](../../functional-requirements/fr/FR-003.md)). This is the sandboxing the
  customer asked for and it already exists for the official verdict.
- **Local verification** (the learner-editable harness run from the terminal) is
  *not* containerised today: `app/harness_runner.py` runs the learner's source
  together with the harness in an isolated `subprocess` inside a temporary
  directory that is removed when the run finishes. It isolates the workspace and
  caps the run with a 10-second timeout, but it does not constrain what the code
  can reach on the learner's machine, which is exactly the gap the customer flagged.

## Feasibility

Container-based isolation for the *server* is feasible and already in place
through the `debug-runtime` container. For the *learner's own machine*, the
customer's preferred direction — connect VS Code to a sandbox container, run every
terminal command and extension inside it, and let the learner restart the sandbox
if they break it — is technically feasible with the existing Docker host and a
`devcontainer`/remote-container workflow:

- A per-exercise `Dockerfile` is already part of the exercise scaffolding the
  product exposes to teachers ([DEC-034](../../decisions.md#dec-034)), so a
  container can be built from the same definition used on the server, giving
  reproducible local and remote environments.
- VS Code's remote-container support lets the extension open a window attached to
  the sandbox and run its terminals inside it.
- A refresh/restart action maps to the existing reconnect/restart flow in
  [FR-004](../../functional-requirements/fr/FR-004.md): tear down the container and
  start a fresh one from the base image.

## Limitations

- **Resource cost on the shared VM.** A container per learner session already
  strains the single 16 GB / 8 CPU VM of `CON-01`; a local container per learner on
  top of that must be bounded ([DEC-016](../../decisions.md#dec-016)). The product
  must cap how many runtimes run at once.
- **Learner onboarding.** Starting a local container adds setup steps (Docker must
  be installed) that the re-scoped core task deliberately removes from ordinary use
  ([DEC-027](../../decisions.md#dec-027)). A local sandbox is therefore a separate
  opt-in experience, not part of the default learner flow.
- **Work lost on restart.** Restarting a sandbox discards its filesystem state, so
  the refresh/restart action must be paired with the existing per-exercise Git
  repository ([DEC-018](../../decisions.md#dec-018)) so learner work survives a
  sandbox reset.
- **No production promise.** As agreed in [DEC-033](../../decisions.md#dec-033), this
  is a research/prototype commitment. The full production local-sandbox solution is
  not implemented and is deferred to later sprints; server-side isolation remains
  the authoritative protection.

## Conclusion

Server-side container isolation is already delivered and remains the authoritative
verdict. Local container-based sandboxing for the learner machine is feasible and
reuses the existing per-exercise `Dockerfile`, but is deferred because of VM
resource limits, onboarding cost, and the need to pair a sandbox restart with the
per-exercise Git repository so no learner work is lost. A refresh/restart action
should be added to the extension only once a local-sandbox slice is scheduled in a
later sprint.
