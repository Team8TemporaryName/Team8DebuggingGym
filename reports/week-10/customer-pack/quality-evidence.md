# Quality requirement evidence for the Sprint 10 review

This summary is based on the quality-testing plan at product `main` commit [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728). It does not claim that a quality test was rerun in Sprint 10.

| Quality requirement | Test | Recorded status | Last recorded check | Evidence |
| --- | --- | --- | --- | --- |
| [QR-01](../../../docs/quality-requirements/qr/QR-01.md) — VS Code attach operability | QRT-01 | Not verified | None | No passing test evidence recorded. |
| [QR-02](../../../docs/quality-requirements/qr/QR-02.md) — automated testability | QRT-02 | Passes | SPRINT-10 | [Product Code CI run 47698258825](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/47698258825) (111 passed); [historical SPRINT-06 evidence](../../week-06/qr-02-qr-03-automated-qrt-evidence.md#qr-02-qrt-02--ci-testability). |
| [QR-03](../../../docs/quality-requirements/qr/QR-03.md) — local verification workspace cleanup | QRT-03 | Passes | SPRINT-06 | [CI evidence](../../week-06/qr-02-qr-03-automated-qrt-evidence.md#qr-03-qrt-03--local-verification-workspace-cleanup). |
| [QR-03](../../../docs/quality-requirements/qr/QR-03.md) — deployed runtime/source cleanup | QRT-04 | Not verified | None | No staging evidence for exception, resource exhaustion, disconnect, the 60-second cleanup measure, and fresh-session isolation. |
| [QR-04](../../../docs/quality-requirements/qr/QR-04.md) — 99.9% availability | QRT-05 | Not verified | None | No complete seven-day monitoring run with the required fault injection is recorded. |
| [QR-05](../../../docs/quality-requirements/qr/QR-05.md) — diagnosability | QRT-01 | Passes | SPRINT-06, staging | [Staging evidence](../../week-06/qr-05-qrt-01-evidence.md). |
| [QR-06](../../../docs/quality-requirements/qr/QR-06.md) — usability | QRT-01 | Not verified | None | Assignment 8 was not completed; no UT-01 participant sessions/results are available. |

## QRT-04: deployed debug-runtime cleanup

QRT-04 is a manual staging test of the deployed debug-session lifecycle. It requires runtime stop and source removal within 60 seconds after program exception, resource exhaustion, and learner disconnect, followed by a fresh isolated session.

The current verification-container temporary-directory cleanup and Docker `--rm` behavior are not evidence of this separate VS Code debug-runtime lifecycle. No staging result for the three required termination scenarios or the one-minute measure is recorded. Keep QRT-04 **Not verified**.

## QRT-05: availability

QRT-05 requires once-per-minute endpoint checks over a complete seven-day window (604,800 seconds), plus the approved staging-only fault injection. No complete observation window and fault-injection evidence are recorded. The application-side request-success indicator is not the independent external availability probe. Keep QRT-05 **Not verified**.

## QR-06 and Assignment 8

Assignment 8 was skipped due to time constraints. UT-01 sessions were not run, so there are no participant outcomes, SEQ/SUS measures, findings, or usability conclusion. The configuration plan and goal-based configuration evaluation were also not completed. QR-06 QRT-01 remains **Not verified**; planned targets are not results.

## Sprint 10 review boundary

The Week 10 meeting transcript records the three UAT journeys and classroom-workflow demonstrations, but does not contain itemized QRT procedures or outcomes. After the meeting, Product Code CI run [47698258825](https://github.com/Team8TemporaryName/Team8DebuggingGym/actions/runs/47698258825) ran from a fresh checkout and passed the full `python -m pytest tests/ -q` suite (111 passed, 2 warnings), satisfying QR-02 QRT-02 in SPRINT-10. Accordingly, `REL-10 Checked QRs` lists QR-02. The quality plan also has two other historical Pass results last checked in SPRINT-06 (QR-03 QRT-03 and QR-05 QRT-01) and four tests still Not verified (QR-01 QRT-01, QR-03 QRT-04, QR-04 QRT-05, and QR-06 QRT-01). The SPRINT-06 results are not checks of `v0.10.0` or new Sprint 10 evidence. UATs are not substitutes for the individual QRT procedures: QR-01 QRT-01 requires ten timed attach attempts; QR-03 QRT-04 requires three separate deployed termination scenarios; QR-04 QRT-05 requires a complete seven-day monitoring window; and QR-06 QRT-01 requires counted UT-01 participant sessions.

## Dashboard evidence

The available screenshots are historical Week 6 evidence, not proof of the current live deployment. The [dashboard evidence page](dashboard-evidence.md) links those sanitized images. Show live dashboards only if the operator can access the currently deployed services during the review.
