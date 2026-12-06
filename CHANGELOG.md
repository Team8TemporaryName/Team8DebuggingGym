# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/), and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.10.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.10.0) - 2026-12-06

### Added

- Design the UT-01 usability study, surveys, protocol, instrumentation, and QR-06 requirement.
- Add the Week 7 design-review meeting script and report.
- Add the private usability-data repository and recordings folder.
- Let teachers create exercise folders, add exercises, and assign a folder's exercises to groups.
- Accept student roster CSVs to record pending email-to-group memberships for students who register later; importing does not create accounts.
- Export folder results as CSV and provide an individual-exercise results CSV API endpoint.

### Changed

- Record the Week 7 design-review decisions: keep UT-01 focused on the VS Code extension, delete private data by the assignment deadline, add a VS Code onboarding step before timed tasks, and end Task 3 by selecting an exercise.

## [0.7.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/tree/v0.7.0) - 2026-12-03

### Added

- Register student accounts from the web app and VS Code extension, and provision an initial teacher account from deployment configuration.
- Let teachers create student groups, manage membership, and assign exercises to individual students or groups.
- Generate exercise drafts for teacher review, edit and publish teacher-owned exercises, and copy another teacher's exercise into a separate collection.
- Support exercises containing multiple related files with their paths preserved.
- Validate generated exercises against a private reference solution and full test suite, and retry generation when its output is malformed.
- Track changes made while students solve assigned exercises, and let teachers inspect the resulting work history.

### Changed

- Make the VS Code workflow prominent in the web app and allow visitors to preview exercises and download the extension without signing in.
- Notify students when an assigned exercise is updated and provide a reconciliation flow that preserves their previous files.
- Keep private reference solutions and the full test suite on the teacher/server side while exposing only the learner-accessible test subset.

## [0.6.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.6.0) - 2026-11-20

### Added

- Store teacher-created exercises on the server so learners can browse, reopen, and solve the same exercise independently of their local copy.
- Add a teacher access-key interface and prompt-based exercise generation with a name and description.
- Let learners download the VS Code extension from the web application and see their completed server exercises.
- Add privacy-conscious product analytics and operational telemetry, with separate staging and production dashboard scopes.

### Changed

- Official verification uses the stored exercise and records successful completion for the learner.
- The customer-facing focus metric is user satisfaction across learners and teachers; event-derived exercise-usage metrics remain supporting measures until the survey instrument and threshold are agreed.

## [0.5.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.5.0) - 2026-11-1

### Added

- A Debugging Gym sidebar in VS Code that lists the problem kinds, generates exercises, and verifies a fix against the harness.
- Each exercise now opens in its own folder (with the program, an editable harness, and the task), versioned in a local git repository.

### Changed

- Exercise verification now runs under pytest, so the learner sees the standard expected-vs-got output and stack traces.
- The exercise harness is now an editable pytest file.

## [0.1.1](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.1.1) - 2026-10-25

### Added

- A VS Code extension that brings the choose, generate, and verify flow into the learner's editor (`vscode-extension/`).
- Syntax highlighting for the exercise program and harness in the web app.

### Changed

- The web app harness run now shows a busy/loading state, and passes horizontally for long output.
- A finish button completes an exercise and returns the learner to the problem kinds.

## [0.1.0](https://github.com/Team8TemporaryName/Team8DebuggingGym/releases/tag/v0.1.0) - 2026-10-24

### Added

- Choose a debugging problem kind from a catalogue.
- Get a generated exercise for the chosen kind.
- Edit the exercise program and verify the fix against a harness.
- A launch configuration to connect the learner's own VS Code to the debug environment over the Debug Adapter Protocol.
- A documentation site and setup page.
- A test suite asserting every generated exercise starts with a planted defect.
