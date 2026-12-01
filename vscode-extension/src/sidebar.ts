"use strict";

import * as vscode from "vscode";
import {
  addGroupMember,
  assignExercise,
  createGroup,
  createStudent,
  ExerciseMeta,
  generateExercise,
  getExercise,
  gitCredentials,
  GroupInfo,
  LibraryItem,
  listAssignments,
  listGroups,
  listLibrary,
  listStudents,
  login,
  logout,
  register,
  trackFiles,
  trackPush,
  trackRebase,
  trackStart,
  trackStatus,
  uploadExercise,
  verifyExercise,
} from "./api";
import {
  applyExerciseUpdate,
  createExerciseFolder,
  loadExerciseFolder,
  openExerciseFolder,
  runHarnessLocally,
} from "./exercise";

/** A short, human-readable title derived from a generation prompt. */
function titleFromPrompt(prompt: string): string {
  const words = prompt.split(/\s+/).filter((w) => /[\w]/.test(w)).slice(0, 5);
  const title = words.join(" ");
  return title ? title[0].toUpperCase() + title.slice(1) : "Exercise";
}

/**
 * The Debugging Gym sidebar (a WebviewView).
 *
 * The primary learner/teacher surface (DEC-015). It matches the web app:
 * students browse the server-stored exercises and solve them; a teacher can
 * log in with an access key and generate new exercises from a prompt, stored
 * on the server. Verification always reads the server-stored harness (US-013),
 * and the library shows a completion marker once an exercise is solved
 * (US-019).
 */

export class DebuggingGymSidebar implements vscode.WebviewViewProvider {
  public static readonly viewType = "debuggingGym.sidebar";

  private view?: vscode.WebviewView;
  private current?: ExerciseMeta;
  private currentFolder?: vscode.Uri;
  private library: LibraryItem[] = [];
  private role?: string;
  private groups: GroupInfo[] = [];
  private students: string[] = [];
  private trackTimer?: NodeJS.Timeout;
  private trackingId?: string;
  private updateShown = false;

  resolveWebviewView(view: vscode.WebviewView): void {
    this.view = view;
    view.webview.options = { enableScripts: true };
    view.webview.html = this.html();
    view.webview.onDidReceiveMessage(async (msg) => {
      await this.handle(msg);
    });
    void this.refreshLibrary();
  }

  private html(): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: var(--vscode-font-family); color: var(--vscode-foreground); padding: 0.5rem; }
  h3 { margin: 0 0 0.5rem; }
  button { display: block; width: 100%; margin: 0.25rem 0; padding: 0.4rem;
    background: var(--vscode-button-background); color: var(--vscode-button-foreground);
    border: none; cursor: pointer; }
  button.secondary { background: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground); }
  input, select, textarea { width: 100%; box-sizing: border-box; margin: 0.25rem 0;
    background: var(--vscode-input-background); color: var(--vscode-input-foreground);
    border: 1px solid var(--vscode-input-border, transparent); }
  .section { margin-top: 1rem; }
  .item { margin: 0.25rem 0; cursor: pointer; padding: 0.25rem; }
  .item:hover { text-decoration: underline; }
  .done::after { content: " ✓"; color: var(--vscode-charts-green, green); }
  .status { margin-top: 0.5rem; font-style: italic; white-space: pre-wrap; }
  .task { margin-top: 0.5rem; padding: 0.4rem; background: var(--vscode-editor-inactiveSelectionBackground); white-space: pre-wrap; }
  .row { display: flex; gap: 0.25rem; }
  .row button { flex: 1; }
  .hidden { display: none; }
</style>
</head>
<body>
  <h3>Debugging Gym</h3>
  <div class="row" style="margin-bottom:0.5rem">
    <span id="role-label" style="flex:1"></span>
    <button id="logout" class="secondary" style="flex:0; width:auto; display:none">Log out</button>
  </div>
  <div id="loginBox" class="section">
    <input id="username" placeholder="Username">
    <input id="password" type="password" placeholder="Password">
    <div class="row">
      <button id="loginGo">Log in</button>
      <button id="registerGo" class="secondary">Register</button>
    </div>
  </div>
  <div id="teacherPanel" class="section hidden">
    <h3>Teacher — create an exercise</h3>
    <label for="prompt">Prompt</label>
    <textarea id="prompt" rows="2" placeholder="e.g. a function that stops one element short"></textarea>
    <button id="generate">Generate draft</button>
    <label style="margin-top:0.5rem"><input type="checkbox" id="makePublic"> Make this exercise public</label>
    <button id="upload" class="secondary">Upload to server</button>
    <button id="gitClone" class="secondary">Copy git clone URL</button>
    <details id="manageSection" class="section">
      <summary>Manage groups &amp; assignments</summary>
      <h3>Groups</h3>
      <div class="row">
        <input id="grpName" placeholder="Group name">
        <button id="grpCreate" class="secondary">Create</button>
      </div>
      <div id="grpList"></div>
      <h3>New student account</h3>
      <input id="stuName" placeholder="Username">
      <input id="stuPass" type="password" placeholder="Password">
      <select id="stuGroup"></select>
      <button id="stuCreate" class="secondary">Create student</button>
      <h3>Assign exercise</h3>
      <select id="asnExercise"></select>
      <div class="row">
        <select id="asnType">
          <option value="group">Group</option>
          <option value="student">Student</option>
        </select>
        <select id="asnTarget"></select>
      </div>
      <button id="asnGo" class="secondary">Assign</button>
      <div id="asnList"></div>
    </details>
  </div>
  <div class="section">
    <div class="row">
      <h3 style="flex:1">Exercises on the server</h3>
      <button id="refresh" title="Refresh" style="flex:0; width:auto">↻</button>
    </div>
    <div id="library"><span class="status">Loading…</span></div>
  </div>
  <div id="task" class="task" style="display:none"></div>
  <div id="actionButtons" class="section hidden">
    <button id="verify" class="secondary">Verify fix against the harness</button>
    <button id="runLocal" class="secondary">Run tests locally</button>
  </div>
  <div id="status" class="status"></div>
  <script>
    const vscode = acquireVsCodeApi();
    const libraryEl = document.getElementById('library');
    const statusEl = document.getElementById('status');
    const taskEl = document.getElementById('task');
    const logoutBtn = document.getElementById('logout');
    const loginBox = document.getElementById('loginBox');
    let manageData = null;

    function setStatus(text) { statusEl.textContent = text; }

    document.getElementById('loginGo').onclick = () =>
      vscode.postMessage({ command: 'login',
        username: document.getElementById('username').value,
        password: document.getElementById('password').value });
    document.getElementById('registerGo').onclick = () =>
      vscode.postMessage({ command: 'register',
        username: document.getElementById('username').value,
        password: document.getElementById('password').value });
    document.getElementById('logout').onclick = () =>
      vscode.postMessage({ command: 'logout' });
    document.getElementById('generate').onclick = () =>
      vscode.postMessage({ command: 'teacherGenerate',
        prompt: document.getElementById('prompt').value });
    document.getElementById('upload').onclick = () =>
      vscode.postMessage({ command: 'upload',
        public: document.getElementById('makePublic').checked });
    document.getElementById('gitClone').onclick = () =>
      vscode.postMessage({ command: 'copyGitClone' });
    document.getElementById('verify').onclick = () =>
      vscode.postMessage({ command: 'verify' });
    document.getElementById('runLocal').onclick = () =>
      vscode.postMessage({ command: 'runLocal' });
    document.getElementById('refresh').onclick = () =>
      vscode.postMessage({ command: 'refresh' });
    document.getElementById('grpCreate').onclick = () =>
      vscode.postMessage({ command: 'manageCreateGroup',
        name: document.getElementById('grpName').value });
    document.getElementById('stuCreate').onclick = () =>
      vscode.postMessage({ command: 'manageCreateStudent',
        username: document.getElementById('stuName').value,
        password: document.getElementById('stuPass').value,
        groupId: document.getElementById('stuGroup').value });
    document.getElementById('asnGo').onclick = () =>
      vscode.postMessage({ command: 'manageAssign',
        exerciseId: document.getElementById('asnExercise').value,
        targetType: document.getElementById('asnType').value,
        target: document.getElementById('asnTarget').value });
    document.getElementById('asnType').onchange = () => {
      if (!manageData) return;
      const target = document.getElementById('asnTarget');
      const groups = manageData.groups.map(g => '<option value="' + g.id + '">' + g.name + '</option>');
      const students = manageData.students.map(s => '<option value="' + s + '">' + s + '</option>');
      target.innerHTML = (document.getElementById('asnType').value === 'group' ? groups : students).join('') || '<option value="">None</option>';
    };

    function fillAsnTarget() {
      if (!manageData) return;
      document.getElementById('asnType').onchange();
    }

    window.addEventListener('message', event => {
      const msg = event.data;
      if (msg.command === 'library') {
        libraryEl.innerHTML = '';
        if (!msg.items.length) {
          libraryEl.innerHTML = '<span class="status">No exercises on the server yet.</span>';
          return;
        }
        for (const item of msg.items) {
          const div = document.createElement('div');
          div.className = 'item' + (item.completed ? ' done' : '');
          div.textContent = item.name;
          if (item.description) div.title = item.description;
          div.onclick = () => vscode.postMessage({ command: 'open', id: item.id });
          libraryEl.appendChild(div);
        }
      } else if (msg.command === 'manage') {
        manageData = msg;
        const stuGroup = document.getElementById('stuGroup');
        stuGroup.innerHTML = '<option value="">No group</option>' +
          msg.groups.map(g => '<option value="' + g.id + '">' + g.name + '</option>').join('');
        const asnExercise = document.getElementById('asnExercise');
        asnExercise.innerHTML = msg.exercises
          .map(e => '<option value="' + e.id + '">' + e.name + '</option>').join('') || '<option value="">No exercises</option>';
        fillAsnTarget();
        const grpList = document.getElementById('grpList');
        grpList.innerHTML = '';
        if (!msg.groups.length) {
          grpList.innerHTML = '<span class="status">No groups yet.</span>';
        }
        for (const g of msg.groups) {
          const row = document.createElement('div');
          row.className = 'item';
          row.textContent = g.name + ': ' + ((g.members || []).join(', ') || 'no members');
          const enrol = document.createElement('button');
          enrol.className = 'secondary';
          enrol.textContent = 'Enrol';
          enrol.style.width = 'auto';
          enrol.onclick = () => vscode.postMessage({ command: 'manageEnrol', groupId: g.id });
          row.appendChild(enrol);
          grpList.appendChild(row);
        }
      } else if (msg.command === 'assignList') {
        const list = document.getElementById('asnList');
        list.innerHTML = msg.assignments.length
          ? 'Assigned to: ' + msg.assignments.map(a =>
              a.target_type === 'group' ? 'group #' + a.target : 'student ' + a.target).join(', ')
          : 'Not assigned yet.';
      } else if (msg.command === 'role') {
        const role = msg.role;
        const loggedIn = !!role;
        document.getElementById('role-label').textContent =
          role === 'teacher' ? 'Teacher view' : role === 'student' ? 'Student view' : '';
        document.getElementById('teacherPanel').classList.toggle('hidden', role !== 'teacher');
        logoutBtn.style.display = loggedIn ? 'block' : 'none';
        loginBox.classList.toggle('hidden', loggedIn);
      } else if (msg.command === 'task') {
        taskEl.style.display = msg.task ? 'block' : 'none';
        if (msg.task) taskEl.textContent = msg.task;
        document.getElementById('actionButtons').classList.toggle('hidden', !msg.task);
      } else if (msg.command === 'status') {
        setStatus(msg.text);
      }
    });
  </script>
</body>
</html>`;
  }

  private post(msg: unknown): void {
    this.view?.webview.postMessage(msg);
  }

  async refreshLibrary(): Promise<void> {
    try {
      this.library = await listLibrary();
      this.post({ command: "library", items: this.library });
    } catch (e) {
      this.post({ command: "status", text: `Cannot reach the Debugging Gym server: ${String(e)}` });
    }
  }

  private async handle(msg: {
    command: string;
    username?: string;
    password?: string;
    prompt?: string;
    id?: string;
    public?: boolean;
    name?: string;
    groupId?: string;
    exerciseId?: string;
    targetType?: string;
    target?: string;
  }): Promise<void> {
    switch (msg.command) {
      case "login":
        await this.login(msg.username || "", msg.password || "");
        break;
      case "register":
        await this.register(msg.username || "", msg.password || "");
        break;
      case "logout":
        await this.logout();
        break;
      case "teacherGenerate":
        await this.teacherGenerate(msg.prompt || "");
        break;
      case "upload":
        await this.upload(msg.public === true);
        break;
      case "verify":
        await this.verify();
        break;
      case "runLocal":
        await this.runLocal();
        break;
      case "refresh":
        await this.refreshLibrary();
        break;
      case "manageCreateGroup":
        await this.manageCreateGroup(msg.name || "");
        break;
      case "manageEnrol":
        await this.manageEnrol(msg.groupId || "");
        break;
      case "manageCreateStudent":
        await this.manageCreateStudent(msg.username || "", msg.password || "", msg.groupId || "");
        break;
      case "manageAssign":
        await this.manageAssign(
          msg.exerciseId || "",
          msg.targetType === "student" ? "student" : "group",
          msg.target || "",
        );
        break;
      case "copyGitClone":
        await this.copyGitClone();
        break;
      case "open":
        if (msg.id) {
          await this.open(msg.id);
        }
        break;
    }
  }

  private async login(username: string, password: string): Promise<void> {
    try {
      const auth = await login(username, password);
      this.role = auth.role;
      this.post({ command: "role", role: auth.role });
      this.post({ command: "status", text: `Logged in as ${auth.username}.` });
      await this.refreshLibrary();
      if (this.role === "teacher") await this.loadManage();
    } catch (e) {
      this.post({ command: "status", text: `Login failed: ${String(e)}` });
    }
  }

  private async register(username: string, password: string): Promise<void> {
    try {
      const auth = await register(username, password);
      this.role = auth.role;
      this.post({ command: "role", role: auth.role });
      this.post({ command: "status", text: `Registered and logged in as ${auth.username}.` });
      await this.refreshLibrary();
      if (this.role === "teacher") await this.loadManage();
    } catch (e) {
      this.post({ command: "status", text: `Registration failed: ${String(e)}` });
    }
  }

  private async logout(): Promise<void> {
    await logout();
    this.role = undefined;
    this.groups = [];
    this.students = [];
    this.stopTracking();
    this.post({ command: "role", role: undefined });
    this.post({ command: "status", text: "Logged out." });
  }

  private async teacherGenerate(prompt: string): Promise<void> {
    if (this.role !== "teacher") {
      this.post({ command: "status", text: "Please log in as a teacher to generate an exercise." });
      return;
    }
    if (!prompt) {
      this.post({ command: "status", text: "A prompt is required." });
      return;
    }
    try {
      const result = await vscode.window.withProgress(
        { location: vscode.ProgressLocation.Notification, title: "Generating draft…" },
        async () => generateExercise(prompt),
      );
      if (!("failed" in result)) {
        await this.openDraft(result);
        return;
      }
      await this.handleGenerationFailure(result, prompt);
    } catch (e) {
      this.post({ command: "status", text: `Error: ${String(e)}` });
    }
  }

  /** Present the failed-generation choice: use the draft as-is or a blank one. */
  private async handleGenerationFailure(
    result: { failed: true; errors: string[]; attempts: number; draft: ExerciseMeta | null },
    prompt: string,
  ): Promise<void> {
    const detail = result.errors.join("\n") || "the model could not produce a valid exercise.";
    if (result.draft) {
      const choice = await vscode.window.showWarningMessage(
        `Generation failed after ${result.attempts} attempts:\n${detail}\n\n` +
          "Use the last draft as-is (it may be incorrect)?",
        "Use as-is",
        "Get blank exercise",
      );
      if (choice === "Use as-is") {
        const draft = { ...result.draft, id: result.draft.id || `exercise-${Date.now().toString(36)}` };
        await this.openDraft(draft);
      } else {
        await this.openBlank(prompt);
      }
      return;
    }
    await vscode.window.showWarningMessage(
      `Generation failed after ${result.attempts} attempts:\n${detail}\n\n` +
        "No usable draft was produced; starting a blank exercise.",
    );
    await this.openBlank(prompt);
  }

  /** Open a generated draft (or blank scaffold) in its own folder. */
  private async openDraft(ex: ExerciseMeta): Promise<void> {
    this.current = ex;
    this.currentFolder = await createExerciseFolder(ex);
    await openExerciseFolder(this.currentFolder);
    this.post({ command: "status", text: "Draft generated. Edit the files, then upload to the server." });
  }

  /** Open a blank exercise scaffold the teacher fills in by hand. */
  private async openBlank(prompt: string): Promise<void> {
    const draft: ExerciseMeta = {
      id: `exercise-${Date.now().toString(36)}`,
      name: titleFromPrompt(prompt),
      task: "Fix the bug in this program.",
      source: "# Write the program here.\n",
      harness: "from exercise import *\n\n# Write your tests here.\n",
      solution: "# Write the solution here.\n",
      files: {},
      generator: "teacher",
    };
    await this.openDraft(draft);
  }

  private async upload(makePublic: boolean): Promise<void> {
    if (this.role !== "teacher") {
      this.post({ command: "status", text: "Please log in as a teacher to upload an exercise." });
      return;
    }
    if (!this.currentFolder) {
      this.post({ command: "status", text: "Generate a draft first." });
      return;
    }
    try {
      const ex = await loadExerciseFolder(this.currentFolder);
      await uploadExercise({
        name: ex.name,
        description: ex.description,
        task: ex.task,
        source: ex.source,
        harness: ex.harness,
        files: ex.files,
        solution: ex.solution,
        visibility: makePublic ? "public" : "private",
      });
      this.post({ command: "status", text: `Uploaded "${ex.name}".` });
      await this.refreshLibrary();
    } catch (e) {
      this.post({ command: "status", text: `Error: ${String(e)}` });
    }
  }

  private async loadManage(): Promise<void> {
    if (this.role !== "teacher") return;
    try {
      const [groups, students, exercises] = await Promise.all([
        listGroups(),
        listStudents(),
        listLibrary(),
      ]);
      this.groups = groups;
      this.students = students.map((s) => s.username);
      this.post({
        command: "manage",
        groups,
        students: this.students,
        exercises,
      });
      if (exercises.length) {
        await this.loadAsn(exercises[0].id);
      }
    } catch (e) {
      this.post({ command: "status", text: `Cannot load management data: ${String(e)}` });
    }
  }

  private async loadAsn(exerciseId: string): Promise<void> {
    try {
      const assignments = await listAssignments(exerciseId);
      this.post({ command: "assignList", assignments });
    } catch (e) {
      this.post({ command: "assignList", assignments: [] });
    }
  }

  private async manageCreateGroup(name: string): Promise<void> {
    if (this.role !== "teacher") return;
    try {
      const group = await createGroup(name);
      this.post({ command: "status", text: `Created group "${group.name}".` });
      await this.loadManage();
    } catch (e) {
      this.post({ command: "status", text: `Error: ${String(e)}` });
    }
  }

  private async manageEnrol(groupIdStr: string): Promise<void> {
    if (this.role !== "teacher" || !groupIdStr) return;
    const groupId = Number(groupIdStr);
    const username = await vscode.window.showInputBox({
      prompt: "Student username to enrol",
      placeHolder: "username",
    });
    if (!username) return;
    try {
      const group = await addGroupMember(groupId, username);
      this.post({ command: "status", text: `Enrolled ${username} in "${group.name}".` });
      await this.loadManage();
    } catch (e) {
      this.post({ command: "status", text: `Error: ${String(e)}` });
    }
  }

  private async manageCreateStudent(
    username: string,
    password: string,
    groupIdStr: string,
  ): Promise<void> {
    if (this.role !== "teacher") return;
    const groupId = groupIdStr ? Number(groupIdStr) : undefined;
    try {
      await createStudent(username, password, groupId);
      this.post({ command: "status", text: `Created student "${username}".` });
      await this.loadManage();
    } catch (e) {
      this.post({ command: "status", text: `Error: ${String(e)}` });
    }
  }

  private async manageAssign(
    exerciseId: string,
    targetType: "group" | "student",
    target: string,
  ): Promise<void> {
    if (this.role !== "teacher" || !exerciseId || !target) return;
    try {
      await assignExercise(exerciseId, targetType, target);
      this.post({ command: "status", text: "Assigned." });
      await this.loadAsn(exerciseId);
      await this.loadManage();
    } catch (e) {
      this.post({ command: "status", text: `Error: ${String(e)}` });
    }
  }

  private async open(id: string): Promise<void> {
    try {
      const ex = await getExercise(id);
      this.current = ex;
      this.currentFolder = await createExerciseFolder(ex);
      await openExerciseFolder(this.currentFolder);
      this.post({ command: "task", task: ex.task });
      this.post({ command: "status", text: `Opened "${ex.name}".` });
      // Track progress only on assigned (private) exercises, never on public ones.
      if (ex.tracking && this.currentFolder) {
        this.startTracking(ex.id);
      } else {
        this.stopTracking();
      }
    } catch (e) {
      this.post({ command: "status", text: `Error: ${String(e)}` });
    }
  }

  // ---- Progress tracking (server-side git on the learner's behalf) ----------

  private startTracking(exerciseId: string): void {
    this.stopTracking();
    this.trackingId = exerciseId;
    this.updateShown = false;
    void trackStart(exerciseId).catch(() => {});
    void this.trackTick();
    this.trackTimer = setInterval(() => void this.trackTick(), 60_000);
  }

  private stopTracking(): void {
    if (this.trackTimer) {
      clearInterval(this.trackTimer);
      this.trackTimer = undefined;
    }
    this.trackingId = undefined;
  }

  private async trackTick(): Promise<void> {
    const id = this.trackingId;
    if (!id || !this.currentFolder) return;
    try {
      const source = await this.readActiveSource().catch(() => "");
      if (source) {
        const folder = await loadExerciseFolder(this.currentFolder);
        await trackPush(id, source, folder.files);
      }
      const status = await trackStatus(id);
      if (status.updated && !this.updateShown) {
        this.updateShown = true;
        await this.offerUpdate(id);
      }
    } catch {
      // Progress tracking is best-effort; never block the learner.
    }
  }

  private async offerUpdate(exerciseId: string): Promise<void> {
    if (!this.currentFolder) return;
    const choice = await vscode.window.showInformationMessage(
      "This exercise was updated by your teacher. How do you want to update your work?",
      "Automatic",
      "Manual",
    );
    if (choice === "Automatic") {
      const rebase = await trackRebase(exerciseId);
      if (rebase.ok) {
        // Rebase succeeded: their edits are preserved, so no .old copies needed.
        await applyExerciseUpdate(this.currentFolder, rebase.files, false);
        await this.reloadFolderFiles();
        vscode.window.showInformationMessage(
          "Exercise updated; your changes were carried over automatically.",
        );
      } else {
        // The automatic rebase conflicted; fall back to a manual update.
        await this.manualUpdate(exerciseId);
      }
    } else if (choice === "Manual") {
      await this.manualUpdate(exerciseId);
    }
  }

  private async manualUpdate(exerciseId: string): Promise<void> {
    if (!this.currentFolder) return;
    const { files } = await trackFiles(exerciseId);
    await applyExerciseUpdate(this.currentFolder, files, true);
    await this.reloadFolderFiles();
    vscode.window.showInformationMessage(
      "Exercise updated. Your old files were saved with a .old suffix.",
    );
  }

  private async reloadFolderFiles(): Promise<void> {
    if (!this.currentFolder) return;
    for (const doc of vscode.workspace.textDocuments) {
      if (doc.fileName.startsWith(this.currentFolder.fsPath)) {
        try {
          await vscode.commands.executeCommand("workbench.action.files.revert", doc.uri);
        } catch {
          // The command may be unavailable in tests; ignore.
        }
      }
    }
  }

  /** Copy the teacher's clone command for the currently open exercise. */
  private async copyGitClone(): Promise<void> {
    if (this.role !== "teacher" || !this.current?.git_clone_url) {
      this.post({ command: "status", text: "Open your own exercise to copy its git clone URL." });
      return;
    }
    try {
      const creds = await gitCredentials();
      const url = new URL(this.current.git_clone_url);
      url.username = creds.username;
      url.password = creds.password;
      await vscode.env.clipboard.writeText(`git clone ${url.toString()}`);
      this.post({ command: "status", text: `Copied git clone URL for ${this.current.name}.` });
    } catch (e) {
      this.post({ command: "status", text: `Error: ${String(e)}` });
    }
  }

  async verify(): Promise<void> {
    if (!this.current) {
      this.post({ command: "status", text: "Open an exercise first." });
      return;
    }
    if (!this.role) {
      this.post({ command: "status", text: "Please log in to submit your fix." });
      return;
    }
    try {
      const source = await this.readActiveSource();
      // Send any additional files so a multi-file exercise verifies against the
      // learner's helper modules exactly as they are on disk.
      let files: Record<string, string> | undefined;
      if (this.currentFolder) {
        files = (await loadExerciseFolder(this.currentFolder)).files;
      }
      this.post({ command: "status", text: "Running the harness…" });
      const result = await verifyExercise(this.current.id, source, files);
      const msg = result.passed
        ? "All harness cases passed — the bug is gone."
        : "The harness still fails. Keep debugging.";
      if (result.passed) {
        vscode.window.showInformationMessage(msg);
      } else {
        vscode.window.showErrorMessage(msg);
      }
      // Print the raw (ANSI-coloured) output in a terminal where colours render.
      this.printOutput(result.output);
      if (result.passed) {
        await this.refreshLibrary();
      }
    } catch (e) {
      this.post({ command: "status", text: `Error: ${String(e)}` });
    }
  }

  async runLocal(): Promise<void> {
    if (!this.currentFolder) {
      this.post({ command: "status", text: "Open an exercise first." });
      return;
    }
    runHarnessLocally(this.currentFolder);
  }

  private printOutput(raw: string): void {
    const { tmpdir } = require("os");
    const { writeFileSync } = require("fs");
    const { join } = require("path");
    const file = join(tmpdir(), `debugging-gym-${Date.now()}.log`);
    writeFileSync(file, raw, "utf-8");
    const terminal = vscode.window.createTerminal({ name: "Debugging Gym output" });
    terminal.show(true);
    terminal.sendText(`cat "${file}"`);
  }

  private async readActiveSource(): Promise<string> {
    const editor = vscode.window.activeTextEditor;
    if (editor && editor.document.fileName.endsWith("exercise.py")) {
      return editor.document.getText();
    }
    if (this.current) {
      return this.current.source;
    }
    throw new Error("Open exercise.py to verify your fix.");
  }
}