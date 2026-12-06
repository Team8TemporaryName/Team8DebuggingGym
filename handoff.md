# Debugging Gym handoff

**Prepared:** 2026-12-06  
**Published release:** [v0.10.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0)  
**Tagged commit:** [`bf1aa872e1a396fd4dc4c900182c67e73cda6728`](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728)

This is the pre-meeting handoff inventory. The release and tag are present in GitHub, but this repository does not establish that the university VM is serving the tagged commit. The operator must verify the deployed SHA before the customer UATs. Complete the UAT results, customer decision, action points, and any changed status after the meeting in the Week 10 report.

| Item | Status | Where it lives |
| --- | --- | --- |
| MVP and `REL-10` | GitHub release `v0.10.0` is published and its tag points to the commit above. Production deployment and tag-protection status must be checked before calling this the handoff build. | [GitHub release](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0), [tagged commit](https://github.com/Team8TemporaryName/Team8DebuggingGym/commit/bf1aa872e1a396fd4dc4c900182c67e73cda6728), and [release status](reports/week-10/customer-pack/release-status.md). |
| Repository | Available. | [Team 8 product repository](https://github.com/Team8TemporaryName/Team8DebuggingGym). |
| Deployment instructions | Public runbook is available; actual host addresses and credentials are private. | [Deployment runbook](docs/deployment.md); see `## For customer` in the Week 10 Moodle wrapper for private access details. |
| Handoff UAT results | Sprint 10 rerun is pending. Sprint 9's three Pass results belong to reviewed build `e72cf6f`, not to `v0.10.0`. | [UAT definitions and run history](docs/user-acceptance-tests.md); Sprint 10 outcomes will be linked from the Week 10 meeting report after the review. |
| Deployed data | To be agreed with the customer/operator: what must be exported or retained, who can access it, and what is deleted before VM shutdown. | Discuss and record the agreed handling in the Week 10 meeting report; private access values belong in the Moodle wrapper. |
| Product documentation | Product-facing entry point, quick guide, setup guide, and deployment runbook are prepared. | [Root README](README.md), [customer quick guide](reports/week-10/customer-pack/README.md), [setup](docs/setup.md), and [deployment](docs/deployment.md). |
| Dashboards and access | Definitions and historical screenshots are public; live dashboard addresses and credentials are private and must be checked during the review. | [Analytics plan](docs/analytics.md), [observability plan](docs/observability.md), and [dashboard evidence](reports/week-10/customer-pack/dashboard-evidence.md); live values belong in the Moodle wrapper. |
| Credentials | No credentials are included in this repository. | Supplied privately by the operator through `## For customer` in the Week 10 Moodle wrapper. |
| Limitations | Several classroom-flow and operational items are incomplete or not verified; do not present them as accepted capabilities. | [Classroom workflow status](reports/week-10/customer-pack/classroom-workflow.md), [quality evidence](reports/week-10/customer-pack/quality-evidence.md), and [usability status](reports/week-10/customer-pack/usability-results.md). |
| Open issues | The live tracker remains the source of truth; issues are not copied into this handoff. | [Product issue tracker](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues). |
| Private usability-data deletion | Confirmation and actual deletion date are pending. Complete the course deletion procedure and put the date in the Moodle wrapper; retain only the sanitized public record. | [Sanitized usability status](reports/week-10/customer-pack/usability-results.md); private repository, recordings, and deletion evidence are handled outside this public repository. |
| Usability results | No UT-01 sessions were run because Assignment 8 was not completed; there are no participant scores or findings to report. QR-06 remains Not verified. | [UT-01 results status](reports/week-10/customer-pack/usability-results.md) and [QR-06](docs/quality-requirements/qr/QR-06.md). |

