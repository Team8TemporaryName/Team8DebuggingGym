# Week 9 UAT meeting transcript

- **Date:** 2026-12-01
- **Participants:** Magel0n, Customer, Tedor49, NikitaRUniverse, Doosuur14

The permissions for recording, public sanitized-transcript publication, and private instructor sharing were all granted before recording began. The permission exchange is not part of this transcript.

Timestamps mark the start of each speaker turn. Where a turn contains more than one sentence, its source timestamp is repeated for the sentence-level transcript format.

[00:00:00] Magel0n: As it is user acceptance testing that we will be conducting today, I would request you to show your web interface so that we could see how it is going.
[00:00:00] Magel0n: First of all, are you on the university internet?
[00:00:00] Magel0n: Yes, I am.
[00:00:00] Magel0n: Excellent.
[00:00:00] Magel0n: Could you show, please, your screen for the user acceptance tests?
[00:00:29] Customer: Okay, I will show it.
[00:00:29] Customer: Okay.
[00:00:40] Magel0n: Thank you very much.
[00:00:43] Customer: I see you have.
[00:00:43] Customer: Yeah.
[00:00:43] Customer: So can you see my screen?
[00:01:03] Tedor49: Magel0n is having connection issues, so I'm going to take over for a bit.
[00:01:03] Tedor49: Yes, we can see your screen.
[00:01:03] Tedor49: Okay.
[00:01:03] Tedor49: Can you open the usability test, user acceptance test file that we have sent to you and try to execute the tasks from it?
[00:01:30] Customer: Okay.
[00:01:30] Customer: Okay.
[00:01:33] Tedor49: User acceptance testing.
[00:01:45] Magel0n: We have sent it via Telegram.
[00:01:45] Magel0n: Ah, you sent today?
[00:01:48] Tedor49: Okay.
[00:01:48] Tedor49: Yes, just now.
[00:01:57] Customer: Okay, let me check.
[00:01:57] Customer: I might disconnect for a moment.
[00:01:57] Customer: Okay.
[00:01:57] Customer: Okay.
[00:01:57] Customer: And here, I should open this thing.
[00:02:31] Tedor49: Ah, yes.
[00:02:36] Customer: OK.
[00:02:36] Customer: OK.
[00:02:36] Customer: So what's next?
[00:02:51] Tedor49: So you should follow the steps of finding the user acceptance tests, if I understand it correctly.
[00:03:07] Customer: Okay, let me try.
[00:03:07] Customer: User acceptance test number one.
[00:03:07] Customer: Install the VS Code extension from web app and log in.
[00:03:21] Tedor49: Okay.
[00:03:24] Customer: Login from where?
[00:03:30] Tedor49: From extension.
[00:03:31] Customer: From extension, yes.
[00:03:31] Customer: Download, install and login as teacher using the provided credentials.
[00:03:31] Customer: Okay, you provided the credentials.
[00:03:31] Customer: I downloaded the application.
[00:03:31] Customer: Sorry, the extension.
[00:03:31] Customer: Okay.
[00:03:31] Customer: Okay, I have this code.
[00:03:31] Customer: I guess I install from v6.
[00:03:31] Customer: Okay, I installed something.
[00:03:31] Customer: Great.
[00:03:31] Customer: So I see it on my site panel.
[00:03:31] Customer: Cannot reach the debugging GIMP server.
[00:03:31] Customer: Fail to parse URL.
[00:04:33] Tedor49: I think it's OK right now.
[00:04:33] Tedor49: Try to login.
[00:04:38] Customer: OK, let me continue.
[00:04:38] Customer: Install it and login as teacher using the provided credentials.
[00:04:38] Customer: OK.
[00:04:48] Tedor49: I should login they are in telegram but it is the teacher login and the password [redacted] um okay let me check teacher
[00:05:18] Customer: Intel again failed.
[00:05:27] Tedor49: Did I write it correctly?
[00:05:27] Tedor49: Okay, no, you probably did.
[00:05:27] Tedor49: Let me check something for a bit.
[00:05:27] Tedor49: Maybe it's the problem with...
[00:05:27] Tedor49: Yes.
[00:05:27] Tedor49: Yes, I believe it's a problem with extension that I forgot to fix.
[00:05:27] Tedor49: Could you open the settings for the extension?
[00:05:51] Customer: Do I have them here?
[00:05:58] Tedor49: Debugging gem.
[00:05:58] Tedor49: Yes, and could you add the HTTP in the front of the URL?
[00:05:58] Tedor49: Like this?
[00:05:58] Tedor49: Yes, like this.
[00:05:58] Tedor49: Okay.
[00:05:58] Tedor49: I think it should work now.
[00:06:14] Customer: Okay, yes, it worked.
[00:06:14] Customer: great logged in as a teacher as teacher the user successfully logs in as a teacher and is ready to create exercises okay i see this ut covers the site functionality at least downloading the extension nice after the let me check if the process matched what was written here after downloading the file open your vs code go to extensions in the top right corner install from v6 choose a downloaded file okay mostly yes like i had to click here Yeah, maybe it could be mentioned, like three dots.
[00:06:14] Customer: Then clicked here, install from v6.
[00:06:14] Customer: And chose a downloaded file, opened it, and it got installed.
[00:06:14] Customer: Great, so this passed.
[00:07:33] Tedor49: Yes, I suppose so.
[00:07:33] Tedor49: If you don't count the misstep with the URL, is it not passing?
[00:07:41] Customer: Uh okay ah one thing that i forgot to check uh yeah how aha okay so only teachers she
[00:07:59] Tedor49: Yes, only they do.
[00:07:59] Tedor49: And also the create exercise button only they see.
[00:07:59] Tedor49: We will go through it during the acceptance test.
[00:08:12] Customer: So I assume I am logged in as a teacher.
[00:08:12] Customer: Yes.
[00:08:12] Customer: And therefore this is also aligned with what is expected.
[00:08:12] Customer: Okay.
[00:08:12] Customer: So shall we proceed to the next UAT?
[00:08:12] Customer: Yeah.
[00:08:12] Customer: oh yes i believe yes okay ut number two create an exercise that the student can start solving okay extension is installed on the user's vs code and is enabled yeah that's true steps generate an exercise upload it Create a student account in Manage Groups tab and assign it to this account.
[00:08:12] Customer: Why should a teacher create a student account?
[00:09:20] Tedor49: Maybe if the teacher doesn't want to collect all of the student credentials from each student at once, and they can create the accounts themselves and send out login details.
[00:09:20] Tedor49: But the student can also create their own account, but this is for the user acceptance test, I think.
[00:09:20] Tedor49: so that there is a student account and we don't leave the uh in the managing page okay um yeah so
[00:10:00] Customer: Ideally in this system there should be a way to create multiple student accounts using some existing data exported from Moodle or from somewhere else where students are tracked.
[00:10:00] Customer: You can see this as a feature for the user acceptance test, but not like the ultimate implementation of this feature that I would like to see.
[00:10:00] Customer: It would be very tedious for a teacher to create an account for a student.
[00:10:44] Magel0n: Okay, we will note that.
[00:10:48] Customer: Yeah, please record this.
[00:10:48] Customer: Okay, generate an exercise, upload it, create a student account.
[00:10:48] Customer: Could they be bullet points?
[00:10:48] Customer: Okay.
[00:11:04] Magel0n: Okay, before the submission, we will change them to be bullet points to look better.
[00:11:09] Customer: Thanks, yeah.
[00:11:09] Customer: Would be more readable.
[00:11:09] Customer: Okay, I struggle to arrange the tabs.
[00:11:09] Customer: Okay, so I am here in my installed extension.
[00:11:09] Customer: and enabled i generate an exercise i guess i create an exercise um uh yes you do okay name optional um um What if I don't specify the prompt?
[00:12:00] Tedor49: You can press the generate empty template button, but I don't think you will be able to generate an exercise.
[00:12:09] Customer: The prompt is required.
[00:12:09] Customer: I don't know.
[00:12:09] Customer: Should I specify that it's a bug?
[00:12:35] Tedor49: Oh, no.
[00:12:35] Tedor49: Okay.
[00:12:37] Customer: But you can.
[00:12:37] Customer: Let's see.
[00:12:37] Customer: Okay.
[00:12:37] Customer: So...
[00:12:37] Customer: To list in reverse order, instead return them in the original left to right order.
[00:12:37] Customer: Enable.
[00:12:37] Customer: Okay, this is relevant.
[00:12:37] Customer: Uploaded.
[00:12:37] Customer: Okay, let me...
[00:12:37] Customer: I guess to assign to a student, I will have to make it public.
[00:13:27] Tedor49: No, public exercises are for, well, any student.
[00:13:27] Tedor49: So if you want to assign them, then you can assign them.
[00:13:38] Customer: And it will not matter that it's not public.
[00:13:38] Customer: Okay.
[00:13:38] Customer: So I upload it.
[00:13:38] Customer: Create a student account in Manage Groups tab.
[00:13:38] Customer: I guess this one.
[00:13:38] Customer: Create a student account.
[00:13:38] Customer: Groups.
[00:13:38] Customer: No groups yet.
[00:13:38] Customer: Okay.
[00:13:38] Customer: Group 1.
[00:13:38] Customer: Enroll student in a group.
[00:13:38] Customer: Select student.
[00:13:38] Customer: Okay.
[00:13:38] Customer: No student.
[00:13:38] Customer: Okay, no group.
[00:13:38] Customer: Created a group.
[00:13:38] Customer: No members.
[00:13:38] Customer: Okay.
[00:13:38] Customer: New student account.
[00:13:38] Customer: Password must be...
[00:13:38] Customer: Okay.
[00:13:38] Customer: No group.
[00:13:38] Customer: That username is already taken.
[00:13:38] Customer: um you have already created the student with this group i think okay so assign exercise um my created exercise group javan and i assign assigned to the student account okay Student drawn a sign.
[00:13:38] Customer: Signed successfully.
[00:13:38] Customer: Okay.
[00:13:38] Customer: What next?
[00:13:38] Customer: Newly created student.
[00:15:32] Tedor49: I think this is all for this user acceptance test.
[00:15:38] Customer: I think that's not all.
[00:15:38] Customer: We did not check that the created user can log in.
[00:15:46] Tedor49: And solve the exercise okay maybe then it should be changed because user acceptance test 3 is logging in as a student and solving the exercise yes but
[00:16:11] Customer: Uh but like right now in this state i don't see where can i see whether [test student] was added to the group okay i can see it here really um let me check Okay, another...
[00:16:11] Customer: Okay, two students.
[00:16:11] Customer: Okay, I can see that they were enrolled into a group, but how can I see the assigned exercises?
[00:16:58] Tedor49: I think the text below the assigned exercise should show it, but may...
[00:16:58] Tedor49: Oh, yeah, it's because...
[00:16:58] Tedor49: but i think it is bugged right now so the main indicator that is complete was the yeah sign successfully pop-up so
[00:17:25] Customer: Okay, I signed successfully, but how else can I check?
[00:17:25] Customer: I would expect that the next step is to log in as a student and check that I can solve the exercise.
[00:17:25] Customer: You mentioned that you wanted to split this end-to-end test, but...
[00:17:25] Customer: I can't really verify whether it was assigned.
[00:17:25] Customer: So we can stop at the moment when the student sees that an exercise is assigned without solving.
[00:17:25] Customer: But still we need to do this to check that assignment indeed worked.
[00:17:25] Customer: So I think this test should be extended a bit.
[00:17:25] Customer: Okay.
[00:17:25] Customer: And then the third one.
[00:17:25] Customer: Solve an exercise as a student.
[00:17:25] Customer: I am a teacher right now.
[00:17:25] Customer: A student account exists on the server and an exercise is assigned to that account.
[00:17:25] Customer: Okay.
[00:17:25] Customer: i guess i should log out and i don't know login as a student um okay now i see the exercise assigned to me okay um a student account exists on the server and an exercise is assigned to that account yeah this is true Open the exercise, fix the code and verify it on the server.
[00:17:25] Customer: I guess I click.
[00:17:25] Customer: Open the exercise, fix the code.
[00:17:25] Customer: Okay.
[00:17:25] Customer: And then verify it on the server.
[00:17:25] Customer: Let's try running tests.
[00:17:25] Customer: Harness still fails.
[00:17:25] Customer: Okay.
[00:17:25] Customer: No module named by test.
[00:17:25] Customer: I guess it did not create an event.
[00:17:25] Customer: Okay, let's try with the server.
[00:17:25] Customer: Check.
[00:20:10] Customer: Verify fix remotely.
[00:20:10] Customer: Okay.
[00:20:10] Customer: The bug is gone.
[00:20:10] Customer: The notification reports the exercise as solved.
[00:20:10] Customer: What do I do next?
[00:20:10] Customer: Should I check something?
[00:20:10] Customer: Yeah, ideally, I would go to the site after this step and see assigned tasks and their state.
[00:20:10] Customer: Are they accepted or not?
[00:20:10] Customer: Let me check.
[00:20:10] Customer: Okay, I logged in.
[00:20:10] Customer: Assigned tasks.
[00:20:10] Customer: I don't know what this means.
[00:21:11] Tedor49: The check mark means that it is completed.
[00:21:14] Customer: Your exercise.
[00:21:27] Tedor49: Okay.
[00:21:27] Customer: Okay.
[00:21:27] Customer: Some code editor here.
[00:21:27] Customer: So it is soft.
[00:21:27] Customer: Yeah.
[00:21:27] Customer: So I see that the server has saved the state that correctly shows it.
[00:21:27] Customer: So I think there should be another step.
[00:21:27] Customer: We go to the site, login, and observe that in the assigned task, the exercise is solved.
[00:21:57] Tedor49: Okay.
[00:21:59] Customer: Okay, so except for the initial connection problem, those tests have passed.
[00:21:59] Customer: And that's great.
[00:21:59] Customer: Yeah, I saw the features on the teacher's side, on the student's side.
[00:21:59] Customer: Yeah, good that you designed this this way.
[00:22:31] Magel0n: So just to recap, We need to make steps into bullet points so that they are easier to control.
[00:22:31] Magel0n: We need to add extra steps to UAT02 and UAT03.
[00:22:31] Magel0n: And I wasn't here when UAT01 was checked.
[00:22:56] Customer: Yeah.
[00:22:56] Customer: For the UAT01, you should fix the settings of the extension.
[00:22:56] Customer: so that it uses the correct URL to connect to the site.
[00:22:56] Customer: And as for bullet points, I think it would be even better to make the list numbered so that I can tell you at which step I got stuck.
[00:23:28] Magel0n: Very well.
[00:23:28] Magel0n: So overall, did you like the acceptance tests?
[00:23:28] Magel0n: Did they comply with everything that you wanted to check?
[00:23:39] Customer: Yeah, overall, those tests are pretty comprehensive.
[00:23:39] Customer: Like, they cover the core functionality very well, and I liked them.
[00:23:39] Customer: Of course, there could be many more tests, but this is enough.
[00:23:58] Magel0n: Okay, and then, well, did you like the extension?
[00:24:03] Customer: Yeah, the extension looks good.
[00:24:03] Customer: So it's discoverable, like it has own icon.
[00:24:03] Customer: It has like tabs here at the top of it, and they're also discoverable as well.
[00:24:03] Customer: And yeah, there is no like extra information here that distracts I have not checked all of the features of this extension, but what I checked was enough to complete the tests.
[00:24:52] Magel0n: Additionally, you also mentioned that we should add the ability to create users out of a list, right?
[00:25:02] Customer: Oh, right, yeah.
[00:25:02] Customer: well I meant like maybe password even so maybe you support creating from a csv I don't know group what else could be about a user
[00:25:30] Magel0n: Possibly exercises that maybe you have already created the exercises and which ones you would like to put on.
[00:25:37] Customer: Yeah, might be.
[00:25:37] Customer: But most probably exercises will be assigned by the teacher using the interface.
[00:25:37] Customer: Fair enough.
[00:25:37] Customer: Like, they have a list of students.
[00:25:37] Customer: They can select some of them, like, and assign.
[00:25:37] Customer: Or if they have a group, they can select it and assign.
[00:26:10] Tedor49: Something like this.
[00:26:10] Magel0n: Okay.
[00:26:10] Magel0n: So is there anything else?
[00:26:17] Customer: Not really.
[00:26:17] Customer: Oh, yeah.
[00:26:17] Customer: One thing.
[00:26:17] Customer: Two things.
[00:26:17] Customer: So what about your threshold of success?
[00:26:17] Customer: What did you achieve?
[00:26:17] Customer: What did you not achieve?
[00:26:17] Customer: What have you?
[00:26:17] Customer: Would you like to have a look?
[00:26:17] Customer: Did you plan for this?
[00:26:45] Tedor49: Not really, but I think we can check them out as the threshold still exists.
[00:26:52] Customer: Okay so let's see like we'll check formally like achieved or not if one of the goals is not achieved then it's a failure for the whole project i mean it's not punishable It's just like a lesson to set realistic goals achievable.
[00:26:52] Customer: Okay, a learner can complete the current core practice flow end-to-end using the VS Code extension without following setup instructions during ordinary exercise use.
[00:26:52] Customer: Okay.
[00:26:52] Customer: I think you will check it if you're working on the assignment 8.
[00:26:52] Customer: Yes, that is underway.
[00:26:52] Customer: Yeah.
[00:26:52] Customer: However, there is a date.
[00:26:52] Customer: Let's see.
[00:26:52] Customer: By the end of week 9, a learner can use VS Code extension to retrieve and open a server-stored exercise.
[00:26:52] Customer: Debug and fix the intended defect in VS Code.
[00:26:52] Customer: Submit the work.
[00:26:52] Customer: Receive a verdict.
[00:26:52] Customer: Okay.
[00:26:52] Customer: The step guide remains available for installation of the operators, but is not a required step in the ordinary learner flow.
[00:26:52] Customer: This is kind of achieved.
[00:26:52] Customer: Yeah.
[00:26:52] Customer: So I think if you said like a bit later date.
[00:26:52] Customer: Yeah.
[00:26:52] Customer: I think you could have claimed that you achieved this goal.
[00:28:43] Magel0n: I believe that the original issue is that right now we have finished with mostly finished with sprint 08 and we should not have put it as weeks but put the weeks in sprints because well we are currently moving through sprints that haven't been completed due to the issues that we've had yeah perhaps that could have been a fix yeah you could have done that um okay
[00:29:10] Customer: Uh number two a generated exercise contains the intended defect and the learner's fix receives a correct verification verdict okay curing status achieved uh great then we're not going to check this uh um the ones with the achieved status were already asked with you previously there are proofs i see okay the operators teacher and learner can each complete their part of the products and then classroom workflow uh okay by the end of week nine operator can deploy from clean checkout Create teacher-student accounts.
[00:29:10] Customer: Yeah, I think creating student accounts from a CSV is the duty of the operator because they have access to other systems like Moodle.
[00:29:10] Customer: A teacher can create an exercise, group it into an exercise set.
[00:29:10] Customer: kinda and assign it.
[00:29:10] Customer: Okay.
[00:29:10] Customer: I don't quite get what you mean by exercise set.
[00:29:10] Customer: Yeah, because they're not implemented as of now.
[00:29:10] Customer: Okay.
[00:29:10] Customer: Learners can retrieve, solve and submit the exercise.
[00:29:10] Customer: Okay, they can do that.
[00:29:10] Customer: Receive a server verdict and reconcile a later teacher update.
[00:31:19] Tedor49: Okay, I did not check this.
[00:31:19] Tedor49: There is currently probably functionality for it, but we did not test it.
[00:31:30] Customer: Okay.
[00:31:30] Customer: The teacher can export results in a CSV accepted by Moodle or by an agreed validation check.
[00:31:30] Customer: Can they Export results.
[00:31:42] Magel0n: Unfortunately, we couldn't meet with you previously to ask you, for example, the way the Moodle is requesting the CSVs and whatnot.
[00:31:42] Magel0n: So, no, this isn't ready.
[00:32:00] Customer: Okay.
[00:32:00] Customer: Basically, it should be two columns, like column one, emails, column two, number of exercises solved from a set, I guess.
[00:32:00] Customer: But like, yeah, would be better to discuss this additionally, like if we have time.
[00:32:00] Customer: Or by an agreed validation check.
[00:32:00] Customer: But teacher can export accepted by moodle or by an agreed validation check okay yeah the week 9 target follows the remaining project release window in sprint 9.
[00:32:00] Customer: um yeah the customer did not set a date during the review okay great so This thing can be possibly achieved, and this one requires further technical improvements to the product.
[00:32:00] Customer: So you may succeed in this project, you know.
[00:33:29] Tedor49: Well, that's the plan.
[00:33:29] Tedor49: Thank you.
[00:33:29] Tedor49: Well, if we were right, the thresholds of success, then yes, we can.
[00:33:37] Customer: Because it's still a concrete date here well we can ship the date like there is still almost a sprint remaining so yeah and then if you achieve like this toss five I guess it's the most risky one Then you will succeed according to the threshold of success.
[00:33:37] Customer: Okay, but like failing is also okay.
[00:33:37] Customer: It's a part of learning.
[00:33:37] Customer: Okay, so we discussed the threshold of success.
[00:33:37] Customer: You can revise the quality requirements and tests, I guess, yourself, like what you achieved, what not.
[00:34:44] Magel0n: Yes, and they will also require some of the testing with the users.
[00:34:51] Customer: Yeah.
[00:34:51] Customer: I think that is from my side.
[00:34:57] Tedor49: Okay, so I also wanted to discuss some questions about the functionality of the extension, which is not covered by the user acceptance tests.
[00:34:57] Tedor49: So first of all, we agreed to try tracking the progress using Git.
[00:34:57] Tedor49: Right now it somewhat works, but I want to most of all clarify with you the format.
[00:34:57] Tedor49: So how we think it should be implemented now and how it is partially implemented in the extension.
[00:34:57] Tedor49: Each exercise has a repository of its own and then the initial version of the exercise is the teacher's branch and the student solutions are, well, other branches.
[00:34:57] Tedor49: Do you think this setup is okay?
[00:34:57] Tedor49: um i would like to see how it looks like okay uh if you log in as teacher then there should be uh this is not the repository since we don't want to send the student or private files like maybe hidden tests or or even let them or the hidden tests, mostly, actually.
[00:34:57] Tedor49: So if you open your exercise that you have created.
[00:36:48] Customer: Can I create another directory and move this folder to there?
[00:36:54] Tedor49: Yes, yes, you can.
[00:36:56] Customer: And open a new VS Code?
[00:36:58] Tedor49: Yes, yes, you can.
[00:37:05] Customer: I think I should have created, okay.
[00:37:05] Customer: Okay, so they're here.
[00:37:05] Customer: Now I log in as a teacher.
[00:37:28] Tedor49: Yes.
[00:37:28] Tedor49: okay and i think if you go to your exercise my exercises okay yes okay if you open it there should be a git clone url button copy git clone url and then you can paste this into a terminal and well look at it just paste it's the whole command but right now I don't think it works because it needs credentials and they are not automatically supplied in the command I'll check okay
[00:38:24] Customer: Something already exists.
[00:38:28] Tedor49: But yes, something already exists and we are planning it to be in the final.
[00:38:28] Tedor49: So what more higher level tools do you think there should be for interacting with the history?
[00:38:28] Tedor49: for the student we discussed that we need to reconcile exercise versions and that is implemented already I think but maybe there are some tools for the teacher that maybe
[00:39:05] Customer: As a teacher, what do I want?
[00:39:05] Customer: Maybe I want to click and commit my changes without having to stage.
[00:39:22] Tedor49: The update button already does this.
[00:39:22] Tedor49: well it also updates the metadata of the server but it also takes the state of the exercise and updates it what does it do so if you change your exercise in any way then it will ok so if I change then click update
[00:39:56] Customer: Updated list concatenation now is anything committed
[00:40:01] Tedor49: Yes, it should be.
[00:40:01] Tedor49: Well, it's probably not committed here because we don't expose the git repository directly with the extension itself, since we also implemented public and hidden tests, which if you can open console, so maybe the or just run tests remotely okay verify fix yeah okay okay okay this is actually maybe an issue okay uh uh so uh well it was 10 tests before uh probably this exercise was out and from student view and the student only gets the free test cases so it was uh So when you updated it as a teacher, then there are only three free test cases now.
[00:40:01] Tedor49: But, well, you can see here that...
[00:40:01] Tedor49: Okay, can you unfix the bug?
[00:40:01] Tedor49: Basically, this output is silent, so it doesn't show...
[00:40:01] Tedor49: And verify it again.
[00:40:01] Tedor49: So it doesn't show the failures...
[00:40:01] Tedor49: So there are 10 tests that are on the server for which we show only pass-fail to the student and then there are three tests that are downloaded to the student's machine that the student can run locally and see the whole output.
[00:40:01] Tedor49: Do you maybe think that it should be more modifiable?
[00:40:01] Tedor49: What do you refer to as it?
[00:40:01] Tedor49: Anything, mainly anything about Esports.
[00:40:01] Tedor49: Maybe we would want for there to be less or more tests that are shared with the student.
[00:42:28] Customer: You mean, should this number be modifiable?
[00:42:28] Customer: Oh, yes.
[00:42:28] Customer: I think the teacher should have separate files, maybe.
[00:42:28] Customer: one with private tests one with public tests okay this case they will not expose anything okay this makes sense but i'm not sure if the if it would create like too much duplication between harnesses
[00:43:21] Tedor49: I think i think if we still generate the same amount of tests but just well separate them then it would be okay yeah it makes it really clear of what tests will be shown to the students and what tests will not be yes yeah that's right um
[00:43:57] Customer: Okay, this might be not very convenient in case harnesses have some difficult setup and tests themselves take not much space.
[00:43:57] Customer: In this case, maybe another module should be introduced specifically for the harness.
[00:43:57] Customer: The test cases will be in another module.
[00:43:57] Customer: And then this harness and the file with test cases available to the student will be shared together.
[00:44:52] Tedor49: Okay.
[00:44:52] Tedor49: What kind of setup do you think can be required?
[00:45:04] Customer: I don't know.
[00:45:04] Customer: Connect to the database.
[00:45:04] Customer: You can duplicate code between student harness and between the file with tests visible to the student.
[00:45:04] Customer: I don't know how to call it shortly.
[00:45:25] Tedor49: Maybe just public tests.
[00:45:28] Customer: OK, public tests, yeah.
[00:45:28] Customer: Public tests.
[00:45:28] Customer: So yeah, I don't know.
[00:45:28] Customer: I think it's safe to not handle this issue for now.
[00:45:28] Customer: I mean, not completely this.
[00:45:28] Customer: I think some teachers will prefer to create the harness themselves somehow and put the test cases into a separate file.
[00:45:28] Customer: Then the file with private tests should not be shared with students and the file with public tests should be shared with students.
[00:45:28] Customer: But to run the tests locally, students need the harness.
[00:45:28] Customer: And so the teacher can share the harness and public tests with students, like two files.
[00:45:28] Customer: I think ideally we should let the teacher specify which files they share and which they don't share.
[00:45:28] Customer: And in this case, They can precisely control what will go to the student machine.
[00:47:05] Tedor49: Okay, we will see if we can do it.
[00:47:05] Tedor49: Do you maybe think that a solution like the files with underscores in front of them are not public will work in their names?
[00:47:19] Customer: Uh this can be a marker yes um but um but it may not work for files that have some special oh yeah oh yeah yeah something like init.py or something yeah yeah okay this will not Okay, we will think about this.
[00:47:19] Customer: Okay, good.
[00:47:19] Customer: If you don't have time to implement this, at least document this as a future proposal.
[00:47:19] Customer: You can leave open user stories.
[00:47:19] Customer: It's okay.
[00:48:26] Tedor49: Okay and i think this may be everything do any or other members of the team want to ask anything well
[00:48:53] Magel0n: Otherwise it seems to me that we are done with our questions do you have anything to say um well then i believe the meeting is concluded then thank you very much for your time yeah thank you too i think we will We will try to arrange a meeting regarding Assignment 8 once we know more of what is happening with us and with the user testing.
[00:49:35] Tedor49: Okay.
[00:49:35] Customer: All right.
[00:49:35] Customer: Goodbye, then.
[00:49:35] Customer: Goodbye.
[00:49:35] Customer: Good luck with finding users.
[00:49:39] Magel0n: Thank you.
