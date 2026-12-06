# Week 10 customer handoff meeting transcript

- **Date:** 2026-12-06
- **Participants:** Customer, Magel0n, Tedor49, Doosuur14

The permissions for recording, public sanitized-transcript publication, and private instructor sharing were all granted before recording began. The permission exchange is not part of this transcript.

[00:00:00] Magel0n: Well, without further ado, I believe we should proceed by showcasing what we have.
[00:00:14] Tedor49: Okay, so first of all, I think the first thing we should do is rerun the user acceptance tests.
[00:00:14] Tedor49: So, if you would, please share your screen.
[00:00:14] Customer: Sure, I will share it in a couple of minutes.
[00:01:29] Customer: I am starting to share.
[00:01:29] Customer: Hopefully you can see it. Can you see it?
[00:02:08] Magel0n: It appears that my teammate may have some technical issues.
[00:02:08] Magel0n: I do believe that we will need for him to rejoin.
[00:02:08] Magel0n: Okay.
[00:02:08] Magel0n: Interestingly, we've had the same happen to me last time.
[00:02:30] Customer: Do you want to...
[00:02:30] Customer: Hopefully...
[00:02:30] Customer: Do you see my VS Code?
[00:02:37] Magel0n: I can see your VS code.
[00:02:37] Magel0n: Can you like...
[00:02:37] Magel0n: Yeah, I can see you acting.
[00:02:37] Magel0n: I'll enable your extension.
[00:02:37] Magel0n: Sure.
[00:02:37] Magel0n: Although I...
[00:02:37] Magel0n: Let's wait for my teammate.
[00:03:01] Customer: Also, maybe I will need to download a newer version.
[00:03:01] Customer: Here I am back.
[00:03:01] Customer: Okay.
[00:03:14] Tedor49: So I should have sent you the updated usability user acceptance tests.
[00:03:24] Customer: Telegram.
[00:03:24] Customer: Telegram, okay.
[00:03:27] Tedor49: Yes.
[00:03:27] Tedor49: And let me resend the credentials just in case.
[00:03:37] Customer: Okay, so I believe.
[00:04:08] Tedor49: You should open the UAT document and try to follow them once again install the VS Code extension from the web app and plugin.
[00:04:39] Customer: Okay.
[00:04:39] Customer: So, last time, I guess, this code is installed.
[00:04:39] Customer: Okay, I downloaded the extension.
[00:04:39] Customer: Secure.
[00:04:39] Customer: Download.
[00:04:39] Customer: Blocked.
[00:04:39] Customer: Okay, I downloaded it.
[00:04:39] Customer: And yes, after that I go here.
[00:04:39] Customer: Install the extension.
[00:04:39] Customer: Okay, that's installed.
[00:04:39] Customer: After that, what should I do?
[00:04:39] Customer: Yeah.
[00:04:39] Customer: Teacher account exists.
[00:04:39] Customer: Okay.
[00:04:39] Customer: Open the web application.
[00:04:39] Customer: Okay, I downloaded, installed and opened.
[00:04:39] Customer: Okay.
[00:04:39] Customer: And now I should log in as a teacher.
[00:04:39] Customer: Okay.
[00:04:39] Customer: The account exists.
[00:04:39] Customer: Yeah.
[00:04:39] Customer: All right, I have logged in.
[00:04:39] Customer: So extension successfully authenticates the teacher and exposes the teacher functionality needed to create exercises.
[00:04:39] Customer: Okay, I do see some functionality for that.
[00:04:39] Customer: So I guess it's a pass again.
[00:04:39] Customer: So, should I proceed to the next test?
[00:07:17] Tedor49: Yes, please do.
[00:07:24] Customer: UAT number 2.
[00:07:24] Customer: Create an exercise that a student can start solving.
[00:07:24] Customer: Start state.
[00:07:24] Customer: This code is installed.
[00:07:24] Customer: Extension has been installed and enabled.
[00:07:24] Customer: The user is logged in as a synthetic teacher.
[00:07:24] Customer: Okay, deployed web application is available.
[00:07:24] Customer: Great.
[00:07:24] Customer: Generate an exercise named uat-exercise.
[00:07:24] Customer: Okay, create exercise.
[00:07:24] Customer: Uat.
[00:07:24] Customer: Upload the exercise to the server.
[00:07:24] Customer: What was it last time?
[00:07:24] Customer: Generate exercise.
[00:07:24] Customer: Regeneration failed.
[00:07:24] Customer: Time to run.
[00:07:24] Customer: The model server returned [inaudible].
[00:07:24] Customer: Okay.
[00:07:24] Customer: But the exercise is here.
[00:08:45] Tedor49: Well, it is a test exercise.
[00:08:49] Customer: Find the bug in total.
[00:08:49] Customer: Yeah.
[00:08:49] Customer: It's not about list concatenation.
[00:08:49] Customer: Yeah.
[00:08:49] Customer: Okay.
[00:08:49] Customer: So, I don't know.
[00:08:49] Customer: Should I log out?
[00:08:49] Customer: Try again or maybe should i change something in the settings or since i connected normally i should not.
[00:09:27] Tedor49: I think you should well maybe try to modify the exercise so it is well about list concatenation but I will try to check what went wrong right now okay.
[00:09:56] Customer: I don't know which files do I have here.
[00:09:56] Customer: Reharness, solution, task.
[00:09:56] Customer: Maybe I have a wrong function.
[00:09:56] Customer: I don't really want to edit the harness.
[00:09:56] Customer: Maybe the codecs can help.
[00:09:56] Customer: Okay I believe I have fixed the problem and you can try to generate the exercise again okay so Now, what should I do?
[00:11:37] Tedor49: You can remove this exercise, I guess.
[00:11:37] Tedor49: You should maybe do it with the delete from local storage button so that it doesn't remain.
[00:11:48] Customer: Delete from local storage.
[00:11:48] Customer: Okay, exercise removal.
[00:11:48] Customer: But does it remove it from the server?
[00:11:57] Tedor49: It's not on the server while it's a draft that you have not uploaded.
[00:12:02] Customer: Yeah, great.
[00:12:03] Tedor49: I think this is cached.
[00:12:06] Customer: If I click it, draft.exe is not found.
[00:12:06] Customer: So I have a draft, but I can't access it, and it's not stored anywhere.
[00:12:22] Tedor49: It's displayed here.
[00:12:22] Tedor49: Well, yeah, it's displayed here.
[00:12:27] Customer: I create a new one.
[00:12:27] Customer: Hope there will be no name clash.
[00:12:27] Customer: I have no idea what this function does.
[00:12:27] Customer: Okay what do we have here but there is no bug with this they are concatenated we'll try to run the tests maybe okay verify run tests locally.
[00:13:28] Tedor49: No module?
[00:13:28] Tedor49: Oh, yeah.
[00:13:28] Tedor49: Oh, yeah.
[00:13:30] Customer: That still exists.
[00:13:30] Customer: Okay.
[00:13:30] Customer: What do I have?
[00:13:30] Customer: I can't install.
[00:13:38] Tedor49: And there should also be a solution file.
[00:13:45] Customer: Yeah, there is a solution.
[00:13:45] Customer: Okay.
[00:13:45] Customer: Okay, I don't know what extent this...
[00:13:54] Magel0n: I can see that the issue is that we are extending one of the input lists, which changes a list that was passed into the function.
[00:13:54] Magel0n: We should create a new list instead.
[00:13:54] Magel0n: Would we still return it, or does the operation return `None`?
[00:13:54] Magel0n: We return the new list.
[00:13:54] Magel0n: As I showed in the presentation, the tests check that the input lists remain unchanged.
[00:14:32] Customer: I just checked: `extend` returns `None`.
[00:14:32] Customer: So it technically modifies the list, but it does not return a list.
[00:14:32] Customer: I have a solution in Git. How do I run it with `uv`?
[00:14:32] Customer: I don't remember commands.
[00:14:32] Customer: I guess I need init.
[00:14:32] Customer: Maybe.
[00:14:32] Customer: Let's find it though.
[00:14:32] Customer: .vin Python.
[00:14:32] Customer: Okay, let's try.
[00:14:32] Customer: No module.
[00:14:32] Customer: Sorry, it uses my global Python.
[00:14:32] Customer: It has its own Python environment. How do I tell `uv` not to use my global Python?
[00:14:32] Customer: Could I run `pytest` manually? Which file should I target: the harness?
[00:14:32] Customer: Okay.
[00:14:32] Customer: Yeah, I got moms.
[00:14:32] Customer: All right.
[00:14:32] Customer: Okay, this way I think will be enough to run the UAT.
[00:14:32] Customer: Log out of the teacher account.
[00:14:32] Customer: So I should assign it first.
[00:17:30] Tedor49: Yeah, from the second step.
[00:17:35] Customer: Yeah.
[00:17:35] Customer: Actually, yeah.
[00:17:35] Customer: Okay, I generated.
[00:17:35] Customer: I uploaded.
[00:17:35] Customer: Uploaded.
[00:17:35] Customer: Uploaded.
[00:17:35] Customer: I guess I don't need to make it public, I guess.
[00:17:35] Customer: Okay, after that, I should create a synthetic student account named student.
[00:17:35] Customer: Create student accounts.
[00:17:35] Customer: Okay.
[00:17:35] Customer: No group g1 okay what's on can i can you see students g1 Okay, three students.
[00:17:35] Customer: Two of them from the last run and this one from this run.
[00:17:35] Customer: Now I should assign the exercise.
[00:17:35] Customer: Okay, I choose a student called student and assign the exercise.
[00:17:35] Customer: Assigned successfully.
[00:17:35] Customer: Not assigned yet.
[00:17:35] Customer: Okay.
[00:17:35] Customer: Log out of the teacher account.
[00:17:35] Customer: Yeah, log out.
[00:17:35] Customer: Log in using the student test account.
[00:17:35] Customer: Log in and check the assigned section for the exercise.
[00:17:35] Customer: Check the assigned Assigned exercises section for the exercise.
[00:17:35] Customer: Okay.
[00:17:35] Customer: Expect the results.
[00:17:35] Customer: The student can log in and see the UAT exercise in the assigned section.
[00:17:35] Customer: Yeah, I do see it.
[00:17:35] Customer: Okay.
[00:17:35] Customer: They can even open it.
[00:17:35] Customer: Great.
[00:17:35] Customer: Yeah, this is the same exercise.
[00:17:35] Customer: What else can I cheat, by the way?
[00:17:35] Customer: Exercise, harness, task description, something else.
[00:17:35] Customer: Okay, and VS Code settings.
[00:17:35] Customer: Yeah.
[00:17:35] Customer: Okay, I think this is also pass.
[00:17:35] Customer: And so we can proceed to the UAT number 3.
[00:17:35] Customer: Please let me know if I can proceed.
[00:20:56] Tedor49: Oh, yes, you can proceed.
[00:20:59] Customer: Okay.
[00:20:59] Customer: Solve an exercise as a student.
[00:20:59] Customer: Status active.
[00:20:59] Customer: Synthetic student account student exists.
[00:20:59] Customer: Yeah.
[00:20:59] Customer: UAT exercise assigned to it.
[00:20:59] Customer: The student is logged in to the VS Code extension.
[00:20:59] Customer: Open UAT exercise for the assigned category.
[00:20:59] Customer: In the extension, read the exercise description.
[00:20:59] Customer: Fix the list concatenation bug in MergeList that returns a new MergeList, without modifying either input.
[00:20:59] Customer: Fix the intended defect in the exercise code.
[00:20:59] Customer: Okay.
[00:20:59] Customer: And then verify the solution on the server.
[00:20:59] Customer: Verify fix remotely.
[00:20:59] Customer: Let's first check that it works.
[00:20:59] Customer: I should go to teacher or to student and then run Okay, all tests passed here.
[00:20:59] Customer: Now we verify fixed remotely.
[00:20:59] Customer: All harness cases passed.
[00:20:59] Customer: The bug is gone.
[00:20:59] Customer: Nice.
[00:20:59] Customer: Open the web application.
[00:20:59] Customer: Add production URL.
[00:20:59] Customer: Login as a student.
[00:20:59] Customer: Okay.
[00:20:59] Customer: Exercises.
[00:20:59] Customer: Okay.
[00:20:59] Customer: I see.
[00:20:59] Customer: What do you see here?
[00:20:59] Customer: Open assigned tasks.
[00:20:59] Customer: Okay.
[00:20:59] Customer: Check the status of the UAT exercise; you should see a check mark.
[00:20:59] Customer: The expected result is that server-side verification accepts the corrected solution and the web application shows the exercise as solved with a check mark.
[00:20:59] Customer: Okay, I see the check mark.
[00:20:59] Customer: I think it is a pass.
[00:20:59] Customer: So, we still have a problem with UAT01.
[00:20:59] Customer: Or do we use code?
[00:24:06] Tedor49: I think it was with UAT02.
[00:24:13] Customer: The problem was that I could not check it locally, and you did not ask me to check it locally.
[00:24:13] Customer: Technically, it is a pass, but it would be better if it could also be checked locally.
[00:24:13] Customer: Okay, so three tests passed.
[00:24:13] Customer: You can see that they are incomplete, but for the purpose of the assignment, they are enough.
[00:24:13] Customer: And good that they passed.
[00:24:13] Customer: What shall we do next?
[00:25:07] Tedor49: Okay, so next I think we should review the functionality of the extension that we want to hand off.
[00:25:07] Tedor49: So first of all, we have implemented user, well, importing students from CSV with the format that you've requested.
[00:25:07] Tedor49: So would you please log in as the teacher account?
[00:25:07] Tedor49: And on to manage groups and assignments go to manage groups and assignments okay and the tool create student accounts create student accounts Yes.
[00:25:07] Tedor49: So here you can load some file.
[00:25:07] Tedor49: The CSV, I can send you a test file if you would like.
[00:26:26] Customer: I might have some troubles with my mic.
[00:26:26] Customer: I hear you.
[00:26:36] Tedor49: So, what should I do now?
[00:26:36] Tedor49: Do you have any data in this format on hand, or should I send you a test file?
[00:26:36] Tedor49: I can send you one if needed.
[00:26:36] Tedor49: Okay, I have sent a CSV file in Telegram.
[00:27:43] Customer: Okay i received the file now what could i do load the file yes where was it in telegram desktop folder probably yeah.
[00:28:11] Tedor49: Oh, he has crashed.
[00:28:11] Tedor49: The Changis were too strong.
[00:28:27] Customer: Okay, I imported CSV.
[00:28:27] Customer: Students for later registration.
[00:28:27] Customer: No accounts created.
[00:28:37] Tedor49: So as no password is provided here, we just reserve the fact that the student should be in this group.
[00:28:37] Tedor49: And when they register and provide a password themselves, then they are immediately assigned to the group.
[00:28:37] Tedor49: And the group is created right now, so you can assign exercises to it.
[00:28:37] Tedor49: Okay.
[00:28:37] Tedor49: Next, we have implemented exercise folders that we were talking about earlier.
[00:28:37] Tedor49: Here.
[00:28:37] Tedor49: So here you can, well, group exercises, and then you can assign them in groups too.
[00:28:37] Tedor49: And then the student will see that they are also in a group.
[00:29:32] Customer: So, I can create a folder?
[00:29:32] Customer: Yes.
[00:29:32] Customer: Okay, assignment 1.
[00:29:32] Customer: Okay, I created a folder.
[00:29:32] Customer: Now I can add exercises to that folder.
[00:29:32] Customer: For example, okay.
[00:29:32] Customer: Yeah.
[00:29:32] Customer: This one not sure if it exists ah okay the folder okay i can export folder results so What is this?
[00:29:32] Customer: I see exercises.
[00:29:32] Customer: I see student names.
[00:29:32] Customer: Logins.
[00:30:48] Tedor49: Then it may not work fully intentionally.
[00:30:48] Tedor49: As I see it now, the folder export includes exercises assigned to the student and another test account, and shows whether each exercise has been solved.
[00:30:48] Tedor49: It exports the results for students who have those exercises assigned.
[00:30:48] Tedor49: The UAT exercise is solved by the student but not by the other test account.
[00:30:48] Tedor49: The list-concatenation exercise is solved by the other test account but not by the student.
[00:30:48] Tedor49: The results are correct, but I am not sure I understand the grouping.
[00:32:05] Customer: I added two exercises that were assigned to students from the first run of the UAT from the second one.
[00:32:05] Customer: Why do I see the students?
[00:32:05] Customer: I see all students who were assigned this exercise.
[00:32:05] Customer: Maybe it wasn't the best idea to use E1, E2 here.
[00:32:05] Customer: It might be better to use the titles but like I'm not sure it would depend on the real use case so let's keep it like that for now okay.
[00:33:25] Tedor49: Do you think this functionality is okay, or should folder export show results only when the whole folder is assigned, rather than when only individual exercises in it are assigned?
[00:33:25] Customer: Sorry, what do you mean by the whole folder being assigned?
[00:33:25] Tedor49: As you can see, even though the folder itself is not assigned to anything, results from tasks in it are still shown because the tasks themselves are assigned.
[00:33:25] Customer: Oh, yes.
[00:33:25] Tedor49: Do you think that should change, so that task results are exported only if the whole folder is assigned?
[00:34:36] Customer: I don't know, honestly.
[00:34:36] Customer: Didn't think about this design question.
[00:34:36] Customer: I do not know, honestly. I had not thought about this design question.
[00:34:36] Customer: If the folder is assigned, it can be assigned either to an individual student or to a group of students, right?
[00:34:36] Customer: What does the folder represent? A folder represents a group of exercises.
[00:34:36] Customer: So I have exercises, group them into a folder, and assign that folder to one student or to a group of students.
[00:34:36] Customer: I group them into a folder and I can assign it to one student or to a group of students.
[00:35:30] Magel0n: Yes.
[00:35:30] Customer: Okay.
[00:35:30] Customer: I'm not sure there are use cases when I assigned it to a single student.
[00:35:30] Customer: So I think it would be better if I always assign it to a group of students.
[00:35:30] Customer: Okay.
[00:35:30] Customer: In this case, I will receive the results for all students from that group, right?
[00:35:30] Customer: Yes.
[00:35:30] Customer: Across the problems in the exercises in the folder.
[00:35:30] Customer: Okay.
[00:35:30] Customer: What if we export results by exercise rather than by group? There is already an option to export results for an individual exercise.
[00:35:30] Customer: I want to discuss a use case: in a lab, two exercises might be assigned to all groups, while each group also receives two unique exercises.
[00:35:30] Customer: For example, some base exercises are assigned to all groups, with additional exercises assigned to individual groups.
[00:35:30] Customer: If I export a CSV, I get results across all groups because all of them received the base exercise.
[00:35:30] Customer: What if I want results only for group G1, for example?
[00:35:30] Customer: For example, these are the base exercises, or this one is a base exercise, and it's assigned to all groups.
[00:35:30] Customer: Sorry.
[00:35:30] Customer: Yeah, it's assigned to all groups like real groups.
[00:35:30] Customer: But I want to see results for one group.
[00:35:30] Customer: In this case, when I export the CSV, I will receive results across all groups because all of them received this exercise.
[00:35:30] Customer: So what if I want to receive like export results for group.
[00:37:41] Customer: G1, for example.
[00:37:41] Tedor49: Oh, yes. This is what I was suggesting: rework the export so it includes results only when the whole folder is assigned, rather than any students who are assigned to some exercises.
[00:37:41] Customer: Yes, I see.
[00:38:08] Customer: That this suggestion is valid.
[00:38:08] Customer: Yeah, let's do it like this.
[00:38:20] Magel0n: Okay.
[00:38:22] Tedor49: Also, go to Available Exercises and open the UAT exercise.
[00:38:22] Tedor49: There is a button to export results as CSV; it exports results for this exercise only.
[00:38:51] Customer: That's neat.
[00:38:51] Customer: But if I reuse an exercise across several groups and want to see results for one group, I would need either a group identifier for each student here or the ability to export results for a group.
[00:39:25] Tedor49: Okay.
[00:39:25] Tedor49: Then another question.
[00:39:25] Tedor49: Do you think, which I noticed, do you think that a student can belong to several groups?
[00:39:41] Customer: Yeah, totally possible.
[00:39:45] Tedor49: Then what group would be written here?
[00:39:45] Tedor49: Or do we want to write all of them?
[00:39:54] Customer: Actually, although I commented that it's neat, after some consideration, I'm not sure I understand the use case for this.
[00:39:54] Customer: Why export for a single exercise?
[00:39:54] Customer: Perhaps the purpose would be to see whether many students failed the exercise or found it too difficult.
[00:39:54] Customer: However, that depends on the students and groups, so I would remove this option here and rely on the group-based export.
[00:39:54] Customer: Where was that?
[00:39:54] Customer: Yeah, exporting based on groups.
[00:40:58] Tedor49: Another question: you said you do not see a use case for assigning exercises to a single student.
[00:40:58] Tedor49: Do you also see a use case for assigning only one exercise through an exercise folder?
[00:41:42] Customer: I do see that use case. If an exercise is difficult, it could be the only exercise in a lab.
[00:41:42] Customer: Even in that case, I think it should be assigned in a folder, because that is consistent with the other use cases.
[00:42:07] Tedor49: With the other use cases, when you assign multiple exercises, there is no need for a special case for assigning a single exercise.
[00:42:07] Tedor49: Okay, so we always assign groups, and if someone wants to create a folder with one exercise, they can.
[00:42:07] Tedor49: Next, we would like to show you the folder of exercises.
[00:42:07] Tedor49: Could you assign this folder to a student and log in as that student?
[00:43:06] Customer: Assignment 1 is assigned to the group G1.
[00:43:06] Customer: Okay.
[00:43:06] Customer: Assigned folder to exercises.
[00:43:06] Customer: And then I log out.
[00:43:24] Tedor49: Yes.
[00:43:25] Customer: To the group G1.
[00:43:25] Customer: Okay.
[00:43:25] Customer: And I log in as a student, I guess.
[00:43:33] Tedor49: Yes.
[00:43:33] Tedor49: And here you can see that, yeah, the name of the folder exists and the items under it are tabulated.
[00:43:33] Tedor49: Nice.
[00:43:33] Tedor49: So that a student can see, well, can separate the exercises that have been assigned.
[00:44:00] Customer: Yeah, that's great.
[00:44:00] Customer: So I have two exercises here.
[00:44:00] Customer: One of them is...
[00:44:00] Customer: One of them is my exercise for today, and it passes.
[00:44:00] Customer: Both exercises have passed.
[00:44:00] Customer: That is convenient. If there is another assignment, it will appear here as well.
[00:44:00] Customer: This design is nice. What else should we check?
[00:44:59] Magel0n: Now we would like to review the handoff with you, so I will hand it over to [redacted].
[00:44:59] Magel0n: However, while reviewing the materials, I noticed a significant problem: we have only ten minutes remaining.
[00:44:59] Magel0n: I believe we should focus on the handoff during the time available.
[00:44:59] Magel0n: For example, the handoff still lists the HTTP URL-scheme correction as something we needed to check after the previous meeting.
[00:44:59] Magel0n: We confirmed today that it no longer affects you, but the handoff still marks it as an unverified limitation.
[00:44:59] Magel0n: That is because I prepared the handoff before this meeting.
[00:44:59] Magel0n: Thus, well, I believe it is best for you to open the handoff and read it.
[00:46:16] Customer: Okay, where can I find it?
[00:46:17] Magel0n: I have sent it to Telegram to make sure that you can see it, because for now it's mostly a draft.
[00:46:17] Magel0n: As well, I have told you some of the elements.
[00:46:28] Magel0n: Well, we needed to check with you and we might as well finish them with you.
[00:46:42] Customer: So here's a kind of draft.
[00:46:42] Customer: Commit.
[00:46:45] Magel0n: But we do not see your screens.
[00:46:45] Magel0n: I think it will be better to see it.
[00:46:53] Customer: Okay.
[00:46:53] Customer: So I'm looking at the handoff.
[00:46:53] Customer: Okay, what I see here, MVP and release, okay, will be later.
[00:47:10] Magel0n: Overall, we were supposed to send you the release details as part of the handoff.
[00:47:10] Magel0n: However, any actions based on things you notice or want changed will happen after this meeting, so we cannot show their results now.
[00:47:10] Magel0n: Those items remain pending for now.
[00:47:38] Customer: The deployment instructions are available. I hope they were checked.
[00:47:38] Customer: End-of-UAT results? Okay, we ran them.
[00:47:38] Customer: Deployed data: what is removed before shutdown?
[00:47:38] Customer: I think none of the data on the VM is very valuable.
[00:47:38] Customer: So a shutdown will be enough and the VM will be removed by the IT department later.
[00:47:38] Customer: So I don't need any export.
[00:47:38] Customer: Product documentation prepared for review.
[00:47:38] Customer: Where are the links?
[00:48:40] Magel0n: As this is draft for the sprint, well, it's not fully completed.
[00:48:40] Magel0n: Many of the elements in the assignments are after the meeting with the customer and well.
[00:48:57] Customer: Yeah, okay.
[00:48:57] Magel0n: I have the drafts and can send them to you if you want; they contain plenty of information.
[00:48:57] Magel0n: However, as I said, time is running out.
[00:48:57] Magel0n: I also prepared a ZIP archive so you could review everything.
[00:49:15] Customer: I mean, it would be very nice if you add links ultimately.
[00:49:21] Magel0n: Yeah, once we have the submission, we will add the links.
[00:49:21] Magel0n: We will update the information in here for sure.
[00:49:26] Customer: It's not the final result.
[00:49:26] Customer: Okay, thank you.
[00:49:26] Customer: Okay, dashboards and access definitions and historical screenshots are available.
[00:49:26] Customer: Yeah.
[00:49:26] Customer: Live addresses and Excel details are private.
[00:49:26] Customer: Okay, in the wrapper.
[00:49:26] Customer: Credentials are not included in this pack.
[00:49:26] Customer: Limitations: open, unverified UAT quality checks and workflow gaps.
[00:49:26] Customer: We identified some of the problems today. Verified workarounds are stated below; where none is confirmed, the limitation is explicit.
[00:49:26] Customer: Open issues. I hope the link works.
[00:49:26] Customer: Private usability-data deletion is pending dated confirmation.
[00:49:26] Customer: Complete the course deletion procedure and record the actual status, including any approved repository privatization.
[00:49:26] Customer: What is your goal regarding the repository?
[00:49:26] Customer: Would you rather make the main repository private or keep it public?
[00:51:01] Magel0n: I do not believe that we as a team have any concrete stance on this.
[00:51:07] Customer: We would simply like to finalize it with the course, and it does not really matter to us.
[00:51:07] Customer: As far as I remember, let's keep it public.
[00:51:07] Customer: Usability results are not available.
[00:51:07] Customer: Okay, results export. You mentioned limitations.
[00:51:34] Magel0n: As I've said, well, these limitations, we will also have to add what we have found with you today and delete the things that we have confirmed with you today.
[00:51:34] Magel0n: Or should we, like, I think we'll figure out how to mention that we have confirmed it probably with decisions and checking the results.
[00:52:00] Customer: Okay.
[00:52:00] Customer: Hand-off decision.
[00:52:00] Customer: You can text me, but I can say that I will accept the handoff because it's the end of the course.
[00:52:00] Customer: And you provided the most important parts of the handoff, like the repo and the test results.
[00:52:00] Customer: So I would accept the handoff.
[00:52:35] Magel0n: Anyway.
[00:52:35] Magel0n: Do you mean that we should send you the finalized handoff so you can accept it, or do you accept it knowing that we will still make some changes?
[00:52:50] Customer: Yeah, I accept this knowing that you will finalize it like.
[00:53:01] Magel0n: Yeah.
[00:53:03] Customer: You can notify me on Telegram when you're done with that.
[00:53:03] Customer: Or just submit the assignment.
[00:53:03] Customer: I will know anyway that you finalized.
[00:53:18] Magel0n: Very well.
[00:53:19] Customer: I believe we will simply submit the assignment by then.
[00:53:19] Customer: Yeah.
[00:53:19] Customer: Okay.
[00:53:19] Customer: So I accept the handoff as it will be by the submission time.
[00:53:34] Magel0n: Very well.
[00:53:34] Magel0n: Let me check to make sure that we've covered most of the meeting questions.
[00:53:34] Magel0n: Is it sufficient what we have written in the handoff regarding the Assignment 8?
[00:53:34] Magel0n: Do we need to put it somehow differently or is this sufficient?
[00:54:00] Customer: Yeah, it's sufficient.
[00:54:02] Magel0n: Okay.
[00:54:02] Magel0n: And keep it public, I believe you've said, about our repository.
[00:54:02] Magel0n: Well, do you have any extra questions for us?
[00:54:26] Customer: Well, so how do you feel about the project?
[00:54:26] Customer: Like, have you achieved what you plan to achieve?
[00:54:43] Magel0n: Not what I believed was capable, what our team was capable from the start, but after the corrections, yes, I am satisfied with what we have done.
[00:54:56] Customer: Okay, so you met your threshold of success, probably.
[00:54:56] Customer: That's great.
[00:55:04] Magel0n: The ZIP archive I sent you through Telegram includes the threshold of success, in case you want to discuss it.
[00:55:04] Magel0n: More broadly, we see this as a serious project that could become a real product and be applied in almost any educational system.
[00:55:04] Magel0n: To do that, however, we would need a team that knows one another.
[00:55:04] Magel0n: Unfortunately, we did not have many of those opportunities during the course...
[00:55:04] Magel0n: Yeah.
[00:56:14] Customer: I hope you conduct retrospectives every week, discuss concerns with your teammates, and agree on actions to improve teamwork.
[00:56:14] Customer: You may not have had enough time for that.
[00:56:14] Customer: Or perhaps you did not intend to do that.
[00:56:14] Customer: At least you recognize that team building is important and can apply that in your next industrial project.
[00:56:14] Customer: Maybe you can decide who will lead your team in that course.
[00:56:14] Customer: That person can help move the team forward, organize the work, and show the way.
[00:56:14] Customer: Okay.
[00:56:14] Customer: I think that is all from my side.
[00:57:45] Magel0n: Well, dear teammates, do you have anything else to add?
[00:57:45] Magel0n: Well, seems like they do not.
[00:57:45] Magel0n: No.
[00:57:45] Magel0n: In that case, I believe that we are done.
[00:57:45] Magel0n: Thank you very much for answering our questions.
[00:57:45] Magel0n: Thank you very much for the course and for being our customer.
[00:57:45] Magel0n: I hope to meet you again on the next semester.
[00:58:15] Customer: Yeah, thanks for taking this project and making a very good progress.
[00:58:15] Customer: Many things work, and you really explored the design space of this project.
[00:58:15] Customer: That's a useful result.
[00:58:15] Customer: Yeah, thank you for your effort.
[00:58:42] Magel0n: Okay, I believe that concludes our meeting.
[00:58:45] Customer: Thank you very much.
[00:58:48] Magel0n: Goodbye.
[00:58:49] Magel0n: Goodbye.
[00:58:49] Magel0n: We will try to send the results, hopefully by midnight, but definitely before we go to sleep.
[00:59:03] Customer: Okay.
[00:59:03] Customer: Thank you.
[00:59:03] Customer: Goodbye.
