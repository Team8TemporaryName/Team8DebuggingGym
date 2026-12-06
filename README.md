# Debugging Gym

Debugging Gym is a web application and Visual Studio Code extension for teachers and learners to practise debugging real code. Teachers prepare and publish exercises; learners open assigned exercises in VS Code, fix the planted defect, and submit their work for server-side verification.

## Use the product

### Learners

1. Open the production application using the address supplied by your operator.
2. Register or sign in with your student account.
3. Download the Debugging Gym VS Code extension from the application and install the downloaded VSIX package in VS Code.
4. Sign in to the extension, open an exercise under **Assigned**, and work on its files.
5. Submit the solution for server-side verification and check the result and completion status.

### Teachers

1. Sign in with the teacher account provisioned by the operator.
2. Create an exercise, review the generated draft, edit it, and publish it when ready.
3. Manage student groups and enroll registered students; use folders assigned to groups for classroom exercises.
4. Use **Manage → Exercise folders** in the extension to create folders, add exercises, and assign a folder to a group.
5. Use **Manage → Create student accounts** to import a CSV roster. The current import records email-to-group membership for students who register later; it does not create student accounts.
6. Use **Manage → Exercise folders → Export folder results (CSV)** to save a folder-results file in the current VS Code workspace.

The roster-import and results-export limitations are described in the [customer quick guide](reports/week-10/customer-pack/README.md). In particular, check the exported student identifier before using the file for external grading.

## Product documentation

- [Customer quick guide](reports/week-10/customer-pack/README.md)
- [Setup and local run instructions](docs/setup.md)
- [Deployment runbook](docs/deployment.md)
- [Maintained documentation site](https://team8temporaryname.github.io/Team8DebuggingGym/)

## Support

Report a reproducible problem or request through the [GitHub issue tracker](https://github.com/Team8TemporaryName/Team8DebuggingGym/issues). Do not post passwords, access tokens, private deployment addresses, or student personal data in an issue.

## Course information

- **Project name:** Debugging Gym
- **Team number:** 8
- **Course:** Built for the Innopolis University ITPD course.
- **Customer handoff:** [handoff.md](handoff.md)
- **Week 10 report:** [Final release and customer handoff](reports/week-10/README.md)
