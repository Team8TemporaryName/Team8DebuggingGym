# Container-Based Exercise Isolation — Feasibility And Limitations

**Date:** 2026-11-30
**Sprint:** SPRINT-07
**Author:** @Doosuur14
**Source decision:** [DEC-033](../decisions.md#dec-033) — research and prototype container-based exercise isolation with a refresh/restart action, from the [Week 6 review](../../reports/week-06/meeting-report.md).

## Question

The customer asked the team to research which container-based approach can isolate
learner and teacher code for reproducibility and to prevent exercise code from
modifying files outside its workspace, and to prototype a run that can be
refreshed or restarted when the sandbox becomes unusable. This note records the
feasibility findings, the evidence of what already isolates today, and the
limitations that remain before a production solution is committed.

## What Already Isolates Today

- **Server-side verification.** `app/harness_runner.py` runs the learner's source
  together with the harness in an isolated, hardened container when the production
  setting `SANDBOX=docker` is set. The verification subprocess launches a gVisor
  (`runsc`-runtime) Docker container with no network, no capabilities, no new
  privileges, a non-root user, a read-only filesystem with a bounded tmpfs, and
  CPU/memory/process limits, so learner code cannot modify files outside its
  workspace. The default is `local`, where pytest runs directly on the host for
  development and tests. The sandbox image is built from
  [`deploy/Dockerfile.sandbox`](../../deploy/Dockerfile.sandbox).
  This is the isolation the customer asked for and it already exists for the
  official verdict; it does not require a separate per-session container in the
  verification path.
- **The debugging workflow** is separate from verification: a `debug-runtime`
  container exposes a Debug Adapter Protocol server the learner's VS Code attaches
  to during a session ([ADR-001](../architecture/adr/ADR-001.md),
  [FR-003](../functional-requirements/fr/FR-003.md)). It is the product's runtime
  isolation for debugging; it is not the verification sandbox.
- **Local verification** (the learner-editable harness run from the terminal) is
  *not* containerised today: when run with the default `SANDBOX=local`, the
  learner's source and the harness run in a temporary directory removed when the
  run finishes, without constraining what the code can reach on the learner's
  machine. This is the gap the customer flagged.

## Prototype Status

The Week 6 action asked for a prototype run that can be refreshed or restarted.
No such prototype was completed this sprint: the repository has the server-side
verification sandbox and the `Dockerfile.sandbox` image, but there is no
implemented refresh/restart interaction in the extension and no recorded
experiment demonstrating a local, restartable sandbox session. The prototype work
is therefore not complete and is carried forward rather than recorded as done.

## Feasibility

Container-based isolation for the *server* is feasible and already in place
through the hardened verification container. For the *learner's own machine*, the
customer's preferred direction — connect VS Code to a sandbox container, run every
terminal command and extension inside it, and let the learner restart the sandbox
if they break it — is technically feasible with a `devcontainer`/remote-container
workflow reusing the existing sandbox image:

- VS Code's remote-container support lets the extension open a window attached to
  the sandbox and run its terminals inside it.
- A refresh/restart action maps to the existing reconnect/restart flow in
  [FR-004](../functional-requirements/fr/FR-004.md): tear down the container and
  start a fresh one from the base image.
- The `Dockerfile.sandbox` image is the natural base, so local and remote
  verification environments can share one definition, which is the reproducibility
  the customer wanted.

## Limitations

- **Resource cost on the shared VM.** A container per learner session already
  strains the single 16 GB / 8 CPU VM of `CON-01`; a local container per learner on
  top of that must be bounded ([DEC-016](../decisions.md#dec-016)). The product
  must cap how many runtimes run at once.
- **Learner onboarding.** Starting a local container adds setup steps (Docker must
  be installed) that the re-scoped core task deliberately removes from ordinary use
  ([DEC-027](../decisions.md#dec-027)). A local sandbox is therefore a separate
  opt-in experience, not part of the default learner flow.
- **Work lost on restart.** Restarting a sandbox discards its filesystem state, so
  the refresh/restart action must be paired with the existing per-exercise Git
  repository ([DEC-018](../decisions.md#dec-018)) so learner work survives a
  sandbox reset.
- **No production promise.** As agreed in [DEC-033](../decisions.md#dec-033), this
  is a research/prototype commitment. The full production local-sandbox solution is
  not implemented and is deferred to later sprints; server-side verification
  remains the authoritative protection.

## Conclusion

Server-side verification is already container-isolated in the hardened sandbox and
remains the authoritative verdict. Local container-based sandboxing for the learner
machine is feasible and can reuse the existing `Dockerfile.sandbox`, but is deferred
because of VM resource limits, onboarding cost, and the need to pair a sandbox
restart with the per-exercise Git repository so no learner work is lost. The
refresh/restart prototype was not completed this sprint and is carried forward.
