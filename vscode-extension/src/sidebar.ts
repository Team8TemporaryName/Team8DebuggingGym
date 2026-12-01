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
  listAssignedExercises,
  listGroups,
  listPublicExercises,
  listStudents,
  login,
  logout,
  register,
  trackFiles,
  trackPush,
  trackRebase,
  trackStart,
  trackStatus,
  updateExercise,
  uploadExercise,
  verifyExercise,
} from "./api";
import {
  applyExerciseUpdate,
  createExerciseFolder,
  deleteExerciseFolder,
  gymTerminal,
  listExerciseFolders,
  loadExerciseFolder,
  openExerciseFolder,
  overwriteExerciseFolder,
  runLocalTests,
} from "./exercise";

/** A short, human-readable title derived from a generation prompt. */
function titleFromPrompt(prompt: string): string {
  const words = prompt.split(/\s+/).filter((w) => /[\w]/.test(w)).slice(0, 5);
  const title = words.join(" ");
  return title ? title[0].toUpperCase() + title.slice(1) : "Exercise";
}

/**
 * The default content for the "empty template" scaffold: the deterministic
 * off-by-one exercise (buggy program, fixed solution, and pytest harness), so
 * a teacher starts from working code rather than a blank file.
 */
const TEMPLATE_SOURCE = `"""Exercise: find the bug in \`\`total\`\`."""


def total(nums):
    """Return the sum of a list of numbers."""
    total = 0.0
    for i in range(len(nums) - 1):
        total += nums[i]
    return total


def average(nums):
    """Return the average of a list of numbers."""
    if not nums:
        return 0.0
    return total(nums) / len(nums)
`;

const TEMPLATE_SOLUTION = `"""Solution: \`\`total\`\` with the off-by-one fixed."""


def total(nums):
    """Return the sum of a list of numbers."""
    total = 0.0
    for i in range(len(nums)):
        total += nums[i]
    return total


def average(nums):
    """Return the average of a list of numbers."""
    if not nums:
        return 0.0
    return total(nums) / len(nums)
`;

const TEMPLATE_HARNESS = `"""Harness for the exercise, written as a pytest test file.

Run the full suite locally with:

    python -m pytest harness.py -q

"""

from exercise import *  # noqa: F401,F403  (the learner's module)

def test_average_empty():
    assert average([]) == 0.0

def test_average_single():
    assert average([5]) == 5.0

def test_average_three():
    assert average([1, 2, 3]) == 2.0

def test_average_two():
    assert average([10, 20]) == 15.0

def test_total_three():
    assert total([1, 2, 3]) == 6.0

def test_total_empty():
    assert total([]) == 0.0

def test_total_single():
    assert total([7]) == 7.0

def test_total_four():
    assert total([1, 2, 3, 4]) == 10.0

def test_average_negatives():
    assert average([-1, -3]) == -2.0

def test_average_range():
    assert average(list(range(1, 11))) == 5.5
`;

const TEMPLATE_TASK =
  "Find and fix the bug in this program. The program has an 'off-by-one' defect: " +
  "it stops one element short of the end of a sequence. When you fix it, all harness cases pass.";

interface OpenExercise {
  id: string;
  name: string;
  folder: vscode.Uri;
  exercise: ExerciseMeta;
  /** Whether this is a local draft not yet stored on the server. */
  isDraft: boolean;
}

/**
 * The Debugging Gym sidebar (a WebviewView).
 *
 * The interface is organised into tabs: an "Available exercises" list (with
 * assigned and public sections), teacher-only "Manage groups and assignments"
 * and "Create exercise" tabs, and one tab per open exercise. Teachers see
 * management tools (name/description + Update/Upload/Create copy) at the top
 * of an exercise tab.
 */
export class DebuggingGymSidebar implements vscode.WebviewViewProvider {
  public static readonly viewType = "debuggingGym.sidebar";

  private view?: vscode.WebviewView;
  private role?: string;
  private username?: string;
  private groups: GroupInfo[] = [];
  private students: string[] = [];
  private openExercises: Map<string, OpenExercise> = new Map();
  private activeTab = "available";
  private trackTimer?: NodeJS.Timeout;
  private updateShown = false;

  resolveWebviewView(view: vscode.WebviewView): void {
    this.view = view;
    view.webview.options = { enableScripts: true };
    view.webview.html = this.html();
    view.webview.onDidReceiveMessage(async (msg) => {
      await this.handle(msg);
    });
    // Re-render when the view becomes visible again so the session and the
    // exercise list survive switching activity-bar tabs.
    view.onDidChangeVisibility(() => {
      this.render();
      void this.refreshLibrary();
      if (this.role === "teacher") void this.loadManage();
    });
    this.render();
    void this.refreshLibrary();
    if (this.role === "teacher") void this.loadManage();
  }

  private html(): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: var(--vscode-font-family); color: var(--vscode-foreground); padding: 0.25rem 0.5rem; }
  h3 { margin: 0 0 0.5rem; }
  button { background: var(--vscode-button-background); color: var(--vscode-button-foreground);
    border: 1px solid var(--vscode-button-border, var(--vscode-button-background)); cursor: pointer;
    padding: 0.4rem 0.6rem; text-align: center; }
  button:hover { opacity: 0.9; }
  button.secondary { background: var(--vscode-button-background); color: var(--vscode-button-foreground);
    border: 1px solid var(--vscode-button-border, var(--vscode-button-background)); }
  .tabbar { display: flex; flex-wrap: wrap; gap: 0.3rem; flex: 1; margin-bottom: 0.5rem; }
  .tab { display: flex; align-items: center; gap: 0.3rem; background: var(--vscode-button-secondaryBackground);
    color: var(--vscode-button-secondaryForeground); border: 1px solid var(--vscode-input-border, #3c3c3c);
    cursor: pointer; padding: 0.3rem 0.6rem; font-size: 0.85rem; }
  .tab.active { background: var(--vscode-button-background); color: var(--vscode-button-foreground);
    border-color: var(--vscode-focusBorder, #007acc); font-weight: 600; }
  .tab .x { background: transparent; border: none; color: inherit; cursor: pointer; padding: 0 0.2rem;
    font-size: 0.85rem; line-height: 1; }
  .tab .x:hover { opacity: 0.7; }
  .row { display: flex; gap: 0.25rem; }
  .row button { flex: 1; }
  #ex-manage button { width: 100%; }
  #ex-gitclone { margin-top: 0.5rem; }
  .hrow { display: flex; align-items: center; gap: 0.3rem; }
  .hrow h3 { margin: 0; flex: 1; }
  .hrow .refresh { padding: 0.1rem 0.45rem; }
  input, select, textarea { width: 100%; box-sizing: border-box; margin: 0.25rem 0;
    background: var(--vscode-input-background); color: var(--vscode-input-foreground);
    border: 1px solid var(--vscode-input-border, transparent); }
  textarea { resize: vertical; }
  .section { margin-top: 0.75rem; }
  #view-manage h3 { margin-top: 1.1rem; }
  #view-manage h3:first-of-type { margin-top: 0; }
  .view { display: none; }
  .view.active { display: block; }
  .item { margin: 0.2rem 0; cursor: pointer; padding: 0.2rem; }
  .item:hover { text-decoration: underline; }
  .grp-item { margin: 0.2rem 0; padding: 0.2rem; }
  .done::after { content: " ✓"; color: var(--vscode-charts-green, green); }
  .status { margin-top: 0.5rem; font-style: italic; white-space: pre-wrap; }
  .task { margin-top: 0.5rem; padding: 0.4rem; background: var(--vscode-editor-inactiveSelectionBackground); white-space: pre-wrap; }
  .muted { color: var(--vscode-descriptionForeground); }
  .hidden { display: none !important; }
  label { display: block; color: var(--vscode-descriptionForeground); font-size: 0.85rem; margin-top: 0.5rem; }
  .check { display: flex; align-items: center; gap: 0.35rem; margin: 0.5rem 0; }
  .check input { width: auto; margin: 0; }
</style>
</head>
<body>
  <div class="tabbar" id="tabbar"></div>

  <!-- Available exercises -->
  <div id="view-available" class="view">
    <div id="loginBox" class="section hidden">
      <input id="username" placeholder="Username">
      <input id="password" type="password" placeholder="Password">
      <div class="row">
        <button id="loginGo">Log in</button>
        <button id="registerGo" class="secondary">Register</button>
      </div>
    </div>
    <div id="assigned-block">
      <div class="hrow">
        <h3 id="assigned-heading">Assigned exercises</h3>
        <button class="refresh secondary" title="Refresh exercises">↻</button>
      </div>
      <div id="library-assigned"><span class="status">Loading…</span></div>
    </div>
    <div id="private-block" class="hidden">
      <div class="hrow">
        <h3>Private exercises</h3>
        <button class="refresh secondary" title="Refresh exercises">↻</button>
      </div>
      <div id="library-private"><span class="status">Loading…</span></div>
    </div>
    <div id="public-block">
      <div class="hrow">
        <h3>Public exercises</h3>
        <button class="refresh secondary" title="Refresh exercises">↻</button>
      </div>
      <div id="library-public"><span class="status">Loading…</span></div>
    </div>
  </div>

  <!-- Manage groups and assignments (teacher) -->
  <div id="view-manage" class="view">
    <h3>Groups</h3>
    <div class="row">
      <input id="grpName" placeholder="Group name">
      <button id="grpCreate" class="secondary">Create</button>
    </div>
    <div id="grpList"></div>
    <h3>Enrol student in group</h3>
    <div class="row">
      <select id="enrolGroup"></select>
      <select id="enrolStudent"></select>
    </div>
    <button id="enrolGo" class="secondary">Add to group</button>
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
  </div>

  <!-- Create exercise (teacher) -->
  <div id="view-create" class="view">
    <h3>Create exercise</h3>
    <input id="create-name" placeholder="Name (optional)">
    <textarea id="create-prompt" rows="3" placeholder="Put the prompt to generate an exersizes, e.g. a function that stops one element short of an end of a sequence"></textarea>
    <button id="create-generate">Generate exercise</button>
    <button id="create-template" class="secondary">Generate empty template</button>
    <div id="status" class="status"></div>
  </div>

  <!-- Active exercise -->
  <div id="view-exercise" class="view">
    <h3 id="ex-title"></h3>
    <div id="ex-manage" class="hidden">
      <label for="ex-name">Name</label>
      <input id="ex-name" placeholder="Exercise name">
      <label for="ex-desc-input">Description</label>
      <textarea id="ex-desc-input" rows="2" placeholder="Short description shown to students"></textarea>
      <label for="ex-task-input">Problem statement</label>
      <textarea id="ex-task-input" rows="4" placeholder="The instruction shown to students, e.g. find and fix the off-by-one bug"></textarea>
      <label class="check"><input type="checkbox" id="ex-public"> Make this exercise public</label>
      <div class="row">
        <button id="ex-update" class="secondary hidden">Update</button>
        <button id="ex-upload" class="secondary hidden">Upload</button>
        <button id="ex-copy" class="secondary hidden">Create copy</button>
      </div>
      <button id="ex-gitclone" class="secondary hidden">Copy git clone URL</button>
    </div>
    <div id="ex-desc" class="muted"></div>
    <div id="ex-task" class="task"></div>
    <div class="row section">
      <button id="ex-verify" class="secondary">Verify fix remotely</button>
      <button id="ex-runlocal" class="secondary">Run tests locally</button>
    </div>
    <div class="row section">
      <button id="ex-redownload" class="secondary">Redownload</button>
      <button id="ex-delete" class="secondary">Delete from local storage</button>
    </div>
  </div>

  <script>
    const vscode = acquireVsCodeApi();
    const tabbar = document.getElementById('tabbar');
    let active = 'available';
    let exData = null;
    let isLoggedIn = false;

    function setStatus(text) { document.getElementById('status').textContent = text; }

    function renderTabs(tabs) {
      tabbar.innerHTML = '';
      for (const t of tabs) {
        const btn = document.createElement('button');
        btn.className = 'tab' + (t.key === active ? ' active' : '');
        if (t.closable) {
          const x = document.createElement('button');
          x.className = 'x';
          x.textContent = '✕';
          x.onclick = (e) => { e.stopPropagation(); vscode.postMessage({ command: 'closeExercise', id: t.key }); };
          btn.appendChild(x);
        }
        const label = document.createElement('span');
        label.textContent = t.name;
        btn.appendChild(label);
        btn.onclick = () => vscode.postMessage({ command: t.closable ? 'switchExercise' : 'switchTab', tab: t.key, id: t.key });
        tabbar.appendChild(btn);
      }
      if (isLoggedIn) {
        const lo = document.createElement('button');
        lo.className = 'tab';
        lo.textContent = 'Log out';
        lo.title = 'Log out';
        lo.onclick = () => vscode.postMessage({ command: 'logout' });
        tabbar.appendChild(lo);
      }
    }

    function showView(name) {
      for (const v of ['available', 'manage', 'create', 'exercise']) {
        document.getElementById('view-' + v).classList.toggle('active', v === name);
      }
    }

    window.addEventListener('message', event => {
      const msg = event.data;
      if (msg.command === 'render') {
        active = msg.active;
        const isTeacher = msg.role === 'teacher';
        // Log out is rendered as a tab in the tab bar when logged in; the login
        // block is only shown when logged out, above the browsable public list.
        const loggedIn = !!msg.role;
        isLoggedIn = loggedIn;
        renderTabs(msg.tabs);
        document.getElementById('loginBox').classList.toggle('hidden', loggedIn || isTeacher);
        // Assigned (learner) / My (teacher) exercises require a session; public
        // ones are browsable by anyone. Teachers additionally split by author.
        document.getElementById('assigned-heading').textContent = isTeacher ? 'My exercises' : 'Assigned exercises';
        document.getElementById('assigned-block').classList.toggle('hidden', !loggedIn);
        document.getElementById('private-block').classList.toggle('hidden', !isTeacher);
        if (msg.tabs.find(t => t.key === active)) {
          if (active === 'manage') showView('manage');
          else if (active === 'create') showView('create');
          else if (active === 'available') showView('available');
          else showView('exercise');
        } else {
          active = 'available';
          showView('available');
        }
      } else if (msg.command === 'library') {
        if (msg.teacher) {
          renderLibrary('library-assigned', msg.my);
          renderLibrary('library-public', msg.public);
          renderLibrary('library-private', msg.private);
        } else {
          renderAssignedLibrary('library-assigned', msg.assigned || []);
          renderLibrary('library-public', msg.public || []);
        }
      } else if (msg.command === 'exercise') {
        exData = msg.data;
        document.getElementById('ex-title').textContent = msg.data.name;
        document.getElementById('ex-desc').textContent = msg.data.description || '';
        // Teachers edit the description in the labelled field, so the read-only
        // student preview is only shown to learners.
        document.getElementById('ex-desc').classList.toggle('hidden', msg.data.canManage);
        document.getElementById('ex-task').textContent = msg.data.task;
        document.getElementById('ex-manage').classList.toggle('hidden', !msg.data.canManage);
        // Teachers edit the problem statement in the labelled field instead.
        document.getElementById('ex-task').classList.toggle('hidden', msg.data.canManage);
        document.getElementById('ex-name').value = msg.data.name;
        document.getElementById('ex-desc-input').value = msg.data.description || '';
        document.getElementById('ex-task-input').value = msg.data.task || '';
        document.getElementById('ex-update').classList.toggle('hidden', msg.data.action !== 'update');
        document.getElementById('ex-upload').classList.toggle('hidden', msg.data.action !== 'upload');
        document.getElementById('ex-copy').classList.toggle('hidden', msg.data.action !== 'copy');
        document.getElementById('ex-gitclone').classList.toggle('hidden', !(msg.data.isOwner && msg.data.hasCloneUrl));
      } else if (msg.command === 'manage') {
        manageData = msg;
        const stuGroup = document.getElementById('stuGroup');
        stuGroup.innerHTML = '<option value="">No group</option>' +
          msg.groups.map(g => '<option value="' + g.id + '">' + g.name + '</option>').join('');
        const asnExercise = document.getElementById('asnExercise');
        asnExercise.innerHTML = msg.exercises
          .map(e => '<option value="' + e.id + '">' + e.name + '</option>').join('') || '<option value="">No exercises</option>';
        fillAsnTarget();
        // Enrolment is done via dropdowns (group + student) like Assign, so the
        // group list itself is a plain, non-interactive summary.
        const enrolGroup = document.getElementById('enrolGroup');
        enrolGroup.innerHTML = '<option value="">Select group</option>' +
          msg.groups.map(g => '<option value="' + g.id + '">' + g.name + '</option>').join('');
        const enrolStudent = document.getElementById('enrolStudent');
        enrolStudent.innerHTML = '<option value="">Select student</option>' +
          msg.students.map(s => '<option value="' + s + '">' + s + '</option>').join('');
        const grpList = document.getElementById('grpList');
        grpList.innerHTML = '';
        if (!msg.groups.length) grpList.innerHTML = '<span class="status">No groups yet.</span>';
        for (const g of msg.groups) {
          const row = document.createElement('div');
          row.className = 'grp-item';
          row.textContent = g.name + ': ' + ((g.members || []).join(', ') || 'no members');
          grpList.appendChild(row);
        }
      } else if (msg.command === 'assignList') {
        const list = document.getElementById('asnList');
        list.innerHTML = msg.assignments.length
          ? 'Assigned to: ' + msg.assignments.map(a =>
              a.target_type === 'group' ? 'group #' + a.target : 'student ' + a.target).join(', ')
          : 'Not assigned yet.';
      } else if (msg.command === 'status') {
        setStatus(msg.text);
      }
    });

    function renderLibrary(id, items) {
      const box = document.getElementById(id);
      box.innerHTML = '';
      if (!items.length) { box.innerHTML = '<span class="status">Nothing here yet.</span>'; return; }
      for (const item of items) {
        const div = document.createElement('div');
        div.className = 'item' + (item.completed ? ' done' : '');
        div.textContent = item.name;
        if (item.description) div.title = item.description;
        div.onclick = () => vscode.postMessage({ command: item.draft ? 'openDraft' : 'open', id: item.id });
        box.appendChild(div);
      }
    }

    // --- static tab + auth wiring ---
    document.querySelectorAll('.refresh').forEach(b => b.onclick = () => vscode.postMessage({ command: 'refresh' }));
    document.getElementById('loginGo').onclick = () => vscode.postMessage({ command: 'login',
      username: document.getElementById('username').value, password: document.getElementById('password').value });
    document.getElementById('registerGo').onclick = () => vscode.postMessage({ command: 'register',
      username: document.getElementById('username').value, password: document.getElementById('password').value });

    // --- create exercise ---
    document.getElementById('create-generate').onclick = () => vscode.postMessage({ command: 'createGenerate',
      name: document.getElementById('create-name').value, prompt: document.getElementById('create-prompt').value });
    document.getElementById('create-template').onclick = () => vscode.postMessage({ command: 'createTemplate',
      name: document.getElementById('create-name').value });

    // --- exercise actions ---
    const action = (a) => vscode.postMessage({ command: 'exerciseAction', action: a, id: exData && exData.id,
      name: document.getElementById('ex-name').value, description: document.getElementById('ex-desc-input').value,
      task: document.getElementById('ex-task-input').value,
      public: document.getElementById('ex-public').checked });
    document.getElementById('ex-update').onclick = () => action('update');
    document.getElementById('ex-upload').onclick = () => action('upload');
    document.getElementById('ex-copy').onclick = () => action('copy');
    document.getElementById('ex-verify').onclick = () => action('verify');
    document.getElementById('ex-runlocal').onclick = () => action('runLocal');
    document.getElementById('ex-redownload').onclick = () => action('redownload');
    document.getElementById('ex-delete').onclick = () => action('delete');
    document.getElementById('ex-gitclone').onclick = () => action('gitClone');

    // --- manage ---
    document.getElementById('grpCreate').onclick = () => vscode.postMessage({ command: 'manageCreateGroup',
      name: document.getElementById('grpName').value });
    document.getElementById('enrolGo').onclick = () => vscode.postMessage({ command: 'manageEnrol',
      groupId: document.getElementById('enrolGroup').value,
      username: document.getElementById('enrolStudent').value });
    document.getElementById('stuCreate').onclick = () => vscode.postMessage({ command: 'manageCreateStudent',
      username: document.getElementById('stuName').value, password: document.getElementById('stuPass').value,
      groupId: document.getElementById('stuGroup').value });
    document.getElementById('asnGo').onclick = () => vscode.postMessage({ command: 'manageAssign',
      exerciseId: document.getElementById('asnExercise').value, targetType: document.getElementById('asnType').value,
      target: document.getElementById('asnTarget').value });
    document.getElementById('asnType').onchange = fillAsnTarget;
    function fillAsnTarget() {
      if (!manageData) return;
      const groups = manageData.groups.map(g => '<option value="' + g.id + '">' + g.name + '</option>');
      const students = manageData.students.map(s => '<option value="' + s + '">' + s + '</option>');
      document.getElementById('asnTarget').innerHTML =
        (document.getElementById('asnType').value === 'group' ? groups : students).join('') || '<option value="">None</option>';
    }
  </script>
</body>
</html>`;
  }

  private post(msg: unknown): void {
    this.view?.webview.postMessage(msg);
  }

  /** Show an error as a VS Code notification rather than inline text. */
  private notifyError(err: unknown): void {
    void vscode.window.showErrorMessage(this.errorDetail(err));
  }

  /** A short, human-readable message for an error, hiding the API wrapper. */
  private errorDetail(err: unknown): string {
    if (err instanceof Error) {
      // Server errors look like "Debugging Gym API <status>: <body>". Only show
      // the detail from the body (the message after the status code).
      const m = /^Debugging Gym API \d+: (.+)$/.exec(err.message);
      if (m) {
        try {
          const parsed = JSON.parse(m[1]);
          if (parsed && parsed.detail) return String(parsed.detail);
          return m[1];
        } catch {
          return m[1];
        }
      }
      return err.message;
    }
    return String(err);
  }

  // ---- Rendering -----------------------------------------------------------

  private tabsPayload(): { key: string; name: string; closable: boolean }[] {
    const tabs = [{ key: "available", name: "Available exercises", closable: false }];
    if (this.role === "teacher") {
      tabs.push({ key: "manage", name: "Manage groups and assignments", closable: false });
      tabs.push({ key: "create", name: "Create exercise", closable: false });
    }
    for (const [id, open] of this.openExercises) {
      tabs.push({ key: id, name: open.name, closable: true });
    }
    return tabs;
  }

  private render(): void {
    const valid = this.tabsPayload().map((t) => t.key);
    if (!valid.includes(this.activeTab)) {
      this.activeTab = "available";
    }
    this.post({
      command: "render",
      role: this.role,
      tabs: this.tabsPayload(),
      active: this.activeTab,
    });
    const open = this.openExercises.get(this.activeTab);
    if (open) {
      this.postExercise(open);
    }
  }

  private postExercise(open: OpenExercise): void {
    const isTeacher = this.role === "teacher";
    const isDraft = open.isDraft;
    const isOwner =
      isTeacher && (isDraft || (!!this.username && open.exercise.created_by === this.username));
    const action = isDraft ? "upload" : isOwner ? "update" : "copy";
    this.post({
      command: "exercise",
      data: {
        id: open.id,
        name: open.name,
        description: open.exercise.description || "",
        task: open.exercise.task,
        isTeacher,
        isDraft,
        isOwner,
        action,
        canManage: isTeacher,
        hasCloneUrl: !!open.exercise.git_clone_url,
      },
    });
  }

  async refreshLibrary(): Promise<void> {
    try {
      if (this.role === "teacher") {
        const all = await listAssignedExercises();
        const mine = this.username;
        const drafts = await this.scanLocalDrafts(new Set(all.map((e) => e.id)));
        this.post({
          command: "library",
          teacher: true,
          // Local drafts are shown at the top of "My exercises".
          my: [...drafts, ...all.filter((e) => e.created_by === mine)],
          public: all.filter((e) => e.visibility === "public"),
          private: all.filter((e) => e.visibility === "private" && e.created_by !== mine),
        });
      } else if (this.role) {
        const [assigned, publicEx] = await Promise.all([
          listAssignedExercises(),
          listPublicExercises(),
        ]);
        this.post({ command: "library", assigned, public: publicEx, teacher: false });
      } else {
        // Not logged in: only the public catalogue is browsable.
        this.post({ command: "library", assigned: [], public: await listPublicExercises(), teacher: false });
      }
    } catch (e) {
      this.notifyError(`Cannot reach the Debugging Gym server: ${this.errorDetail(e)}`);
    }
  }

  /**
   * Scan the workspace for exercise folders that only exist locally (their id
   * is not on the server) and return them as draft library rows, sorted so the
   * most recently created appear first.
   */
  private async scanLocalDrafts(serverIds: Set<string>): Promise<LibraryItem[]> {
    const root = vscode.workspace.workspaceFolders?.[0]?.uri;
    if (!root) return [];
    try {
      const drafts: LibraryItem[] = [];
      for (const folder of await listExerciseFolders(root)) {
        const saved = await loadExerciseFolder(folder.uri);
        if (serverIds.has(saved.id)) continue;
        drafts.push({
          id: saved.id,
          name: `${saved.name} (Draft)`,
          description: saved.description,
          completed: false,
          draft: true,
        });
      }
      drafts.sort((a, b) => b.id.localeCompare(a.id));
      return drafts;
    } catch {
      return [];
    }
  }

  // ---- Messages ------------------------------------------------------------

  private async handle(msg: {
    command: string;
    username?: string;
    password?: string;
    prompt?: string;
    name?: string;
    id?: string;
    tab?: string;
    action?: string;
    description?: string;
    task?: string;
    public?: boolean;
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
      case "switchTab":
        this.activeTab = msg.tab || "available";
        if (this.activeTab === "manage") await this.loadManage();
        this.render();
        break;
      case "switchExercise":
        if (msg.id) await this.switchExercise(msg.id);
        break;
      case "closeExercise":
        if (msg.id) await this.closeExercise(msg.id);
        break;
      case "refresh":
        await this.refreshLibrary();
        break;
      case "open":
        if (msg.id) await this.open(msg.id);
        break;
      case "openDraft":
        if (msg.id) await this.openLocalDraft(msg.id);
        break;
      case "createGenerate":
        await this.createGenerate(msg.name || "", msg.prompt || "");
        break;
      case "createTemplate":
        await this.createTemplate(msg.name || "");
        break;
      case "exerciseAction":
        if (msg.id && msg.action) {
          await this.exerciseAction(
            msg.id,
            msg.action,
            msg.name || "",
            msg.description || "",
            msg.task || "",
            msg.public === true,
          );
        }
        break;
      case "manageCreateGroup":
        await this.manageCreateGroup(msg.name || "");
        break;
      case "manageEnrol":
        await this.manageEnrol(msg.groupId || "", msg.username || "");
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
    }
  }

  // ---- Auth ----------------------------------------------------------------

  private async login(username: string, password: string): Promise<void> {
    try {
      const auth = await login(username, password);
      this.role = auth.role;
      this.username = auth.username;
      vscode.window.showInformationMessage(`Logged in as ${auth.username}.`);
      this.post({ command: "status", text: `Logged in as ${auth.username}.` });
      this.render();
      await this.refreshLibrary();
      if (this.role === "teacher") await this.loadManage();
    } catch (e) {
      this.notifyError(`Login failed: ${this.errorDetail(e)}`);
    }
  }

  private async register(username: string, password: string): Promise<void> {
    try {
      const auth = await register(username, password);
      this.role = auth.role;
      this.username = auth.username;
	  vscode.window.showInformationMessage(`Registered and logged in as ${auth.username}.`);
      this.post({ command: "status", text: `Registered and logged in as ${auth.username}.` });
      this.render();
      await this.refreshLibrary();
      if (this.role === "teacher") await this.loadManage();
    } catch (e) {
      this.notifyError(`Registration failed: ${this.errorDetail(e)}`);
    }
  }

  private async logout(): Promise<void> {
    await logout();
    this.role = undefined;
    this.username = undefined;
    this.groups = [];
    this.students = [];
    this.stopTracking();
    // Close tabs for non-public (assigned) exercises; public ones can stay open.
    for (const [id, open] of this.openExercises) {
      if (open.exercise.visibility !== "public") {
        this.openExercises.delete(id);
      }
    }
    if (!this.openExercises.has(this.activeTab)) {
      this.activeTab = "available";
    }
    this.render();
    await this.refreshLibrary();
    vscode.window.showInformationMessage("Logged out.");
    this.post({ command: "status", text: "Logged out." });
  }

  // ---- Tabs and exercises --------------------------------------------------

  private async open(id: string): Promise<void> {
    try {
      const ex = await getExercise(id);
      let open = this.openExercises.get(id);
      if (!open) {
        const folder = await createExerciseFolder(ex);
        open = { id, name: ex.name, folder, exercise: ex, isDraft: false };
        this.openExercises.set(id, open);
      }
      this.activeTab = id;
      this.render();
      await this.ensureFileOpen(open.folder);
      vscode.window.showInformationMessage(`Opened "${ex.name}".`);
      this.post({ command: "status", text: `Opened "${ex.name}".` });
      if (ex.tracking) {
        this.startTracking(id);
      } else {
        this.stopTracking();
      }
    } catch (e) {
      this.notifyError(e);
    }
  }

  private async switchExercise(id: string): Promise<void> {
    const open = this.openExercises.get(id);
    if (!open) return;
    this.activeTab = id;
    this.render();
    await this.ensureFileOpen(open.folder);
  }

  /** Open a local-only draft folder (found by scanning the workspace). */
  private async openLocalDraft(id: string): Promise<void> {
    const existing = this.openExercises.get(id);
    if (existing) {
      this.activeTab = id;
      this.render();
      await this.ensureFileOpen(existing.folder);
      return;
    }
    const root = vscode.workspace.workspaceFolders?.[0]?.uri;
    if (!root) return;
    for (const folder of await listExerciseFolders(root)) {
      const saved = await loadExerciseFolder(folder.uri);
      if (saved.id !== id) continue;
      const exercise: ExerciseMeta = {
        id: saved.id,
        name: saved.name,
        description: saved.description || undefined,
        task: saved.task,
        source: saved.source,
        harness: saved.harness,
        files: saved.files,
        solution: saved.solution || undefined,
        generator: "teacher",
        visibility: "private",
      };
      this.openExercises.set(id, { id, name: saved.name, folder: folder.uri, exercise, isDraft: true });
      this.activeTab = id;
      this.render();
      await this.ensureFileOpen(folder.uri);
      return;
    }
    this.notifyError("Draft exercise not found.");
  }

  private async closeExercise(id: string): Promise<void> {
    this.openExercises.delete(id);
    if (this.activeTab === id) {
      this.stopTracking();
      this.activeTab = "available";
    }
    this.render();
  }

  /** Open the exercise file if the current editor is not in the exercise dir. */
  private async ensureFileOpen(folder: vscode.Uri): Promise<void> {
    const active = vscode.window.activeTextEditor;
    if (active && active.document.fileName.startsWith(folder.fsPath)) return;
    await openExerciseFolder(folder);
  }

  // ---- Create exercise (teacher) -------------------------------------------

  private async createGenerate(name: string, prompt: string): Promise<void> {
    if (this.role !== "teacher") {
      this.notifyError("Please log in as a teacher to generate an exercise.");
      return;
    }
    if (!prompt) {
      this.notifyError("A prompt is required.");
      return;
    }
    try {
      const result = await vscode.window.withProgress(
        { location: vscode.ProgressLocation.Notification, title: "Generating draft…" },
        async () => generateExercise(prompt),
      );
      if (!("failed" in result)) {
        const draft = name ? { ...result, name } : result;
        await this.openDraft(draft);
        return;
      }
      await this.handleGenerationFailure(result, name || prompt);
    } catch (e) {
      this.notifyError(e);
    }
  }

  private async createTemplate(name: string): Promise<void> {
    if (this.role !== "teacher") {
      this.notifyError("Please log in as a teacher to create an exercise.");
      return;
    }
    await this.openBlank(name);
  }

  /** Present the failed-generation choice: use the draft as-is or a blank one. */
  private async handleGenerationFailure(
    result: { failed: true; errors: string[]; attempts: number; draft: ExerciseMeta | null },
    name: string,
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
        const draft = {
          ...result.draft,
          id: result.draft.id || `exercise-${Date.now().toString(36)}`,
          name: name || result.draft.name,
        };
        await this.openDraft(draft);
      } else {
        await this.openBlank(name);
      }
      return;
    }
    await vscode.window.showWarningMessage(
      `Generation failed after ${result.attempts} attempts:\n${detail}\n\n` +
        "No usable draft was produced; starting a blank exercise.",
    );
    await this.openBlank(name);
  }

  /** Open a generated draft (or blank scaffold) in its own tab. */
  private async openDraft(ex: ExerciseMeta): Promise<void> {
    const folder = await createExerciseFolder(ex);
    this.openExercises.set(ex.id, { id: ex.id, name: ex.name, folder, exercise: ex, isDraft: true });
    this.activeTab = ex.id;
    this.render();
    await this.ensureFileOpen(folder);
    vscode.window.showInformationMessage("Draft generated. Edit the files, then upload to the server.");
    this.post({ command: "status", text: "Draft generated. Edit the files, then upload to the server." });
  }

  /** Open a blank exercise scaffold the teacher fills in by hand. */
  private async openBlank(name: string): Promise<void> {
    const draft: ExerciseMeta = {
      id: `exercise-${Date.now().toString(36)}`,
      name: name || titleFromPrompt("Exercise"),
      task: TEMPLATE_TASK,
      source: TEMPLATE_SOURCE,
      harness: TEMPLATE_HARNESS,
      solution: TEMPLATE_SOLUTION,
      files: {},
      generator: "teacher",
    };
    await this.openDraft(draft);
  }

  // ---- Exercise actions (teacher + learner) --------------------------------

  private async exerciseAction(
    id: string,
    action: string,
    name: string,
    description: string,
    task: string,
    makePublic: boolean,
  ): Promise<void> {
    const open = this.openExercises.get(id);
    if (!open) {
      this.notifyError("Open the exercise first.");
      return;
    }
    const visibility = makePublic ? "public" : "private";
    switch (action) {
      case "update":
        await this.updateOpen(open, name, description, task, visibility);
        break;
      case "upload":
        await this.uploadOpen(open, name, description, task, visibility);
        break;
      case "copy":
        await this.copyOpen(open, name, description, task, visibility);
        break;
      case "verify":
        await this.verifyOpen(open);
        break;
      case "runLocal":
        await this.runLocalHarness(open);
        break;
      case "redownload":
        await this.redownload(open);
        break;
      case "delete":
        await this.deleteOpen(open);
        break;
      case "gitClone":
        await this.copyGitClone(open);
        break;
    }
  }

  private async updateOpen(
    open: OpenExercise,
    name: string,
    description: string,
    task: string,
    visibility: string,
  ): Promise<void> {
    try {
      const loaded = await loadExerciseFolder(open.folder);
      await updateExercise(open.exercise.id, {
        name: name || loaded.name,
        description,
        task: task || loaded.task,
        source: loaded.source,
        harness: loaded.harness,
        files: loaded.files,
        solution: loaded.solution,
        visibility,
      });
      open.name = name || loaded.name;
      open.exercise.task = task || loaded.task;
      vscode.window.showInformationMessage(`Updated "${open.name}".`);
      this.post({ command: "status", text: `Updated "${open.name}".` });
      this.render();
      await this.refreshLibrary();
    } catch (e) {
      this.notifyError(e);
    }
  }

  private async uploadOpen(
    open: OpenExercise,
    name: string,
    description: string,
    task: string,
    visibility: string,
  ): Promise<void> {
    try {
      const loaded = await loadExerciseFolder(open.folder);
      const data = await uploadExercise({
        name: name || loaded.name,
        description,
        task: task || loaded.task,
        source: loaded.source,
        harness: loaded.harness,
        files: loaded.files,
        solution: loaded.solution,
        visibility,
      });
      // Re-fetch the stored exercise so the git clone URL (and server id) are
      // available immediately, letting the "Copy git clone URL" button show up
      // without closing and reopening the tab. If the follow-up fetch fails,
      // the upload itself still succeeded, so fall back to the known id.
      let fresh: ExerciseMeta;
      try {
        fresh = await getExercise(data.id);
      } catch {
        fresh = { ...open.exercise, id: data.id, name: data.name, created_by: this.username };
      }
      open.isDraft = false;
      open.exercise = fresh;
      open.name = fresh.name;
      vscode.window.showInformationMessage(`Uploaded "${fresh.name}".`);
      this.post({ command: "status", text: `Uploaded "${fresh.name}".` });
      this.render();
      await this.refreshLibrary();
    } catch (e) {
      this.notifyError(e);
    }
  }

  private async copyOpen(
    open: OpenExercise,
    name: string,
    description: string,
    task: string,
    visibility: string,
  ): Promise<void> {
    try {
      const loaded = await loadExerciseFolder(open.folder);
      const data = await uploadExercise({
        name: name || loaded.name,
        description,
        task: task || loaded.task,
        source: loaded.source,
        harness: loaded.harness,
        files: loaded.files,
        solution: loaded.solution,
        visibility,
      });
      vscode.window.showInformationMessage(`Created a copy "${data.name}".`);
      this.post({ command: "status", text: `Created a copy "${data.name}".` });
      // Open the new copy so the teacher owns it.
      await this.open(data.id);
      await this.refreshLibrary();
    } catch (e) {
      this.notifyError(e);
    }
  }

  private async redownload(open: OpenExercise): Promise<void> {
    try {
      const fresh = await getExercise(open.exercise.id);
      await overwriteExerciseFolder(open.folder, fresh);
      open.exercise = fresh;
      open.name = fresh.name;
      await this.reloadFolderFiles(open.folder);
      vscode.window.showInformationMessage(`Re-downloaded "${fresh.name}".`);
      this.post({ command: "status", text: `Re-downloaded "${fresh.name}".` });
      this.render();
    } catch (e) {
      this.notifyError(e);
    }
  }

  private async deleteOpen(open: OpenExercise): Promise<void> {
    try {
      await deleteExerciseFolder(open.folder);
      this.openExercises.delete(open.id);
      if (this.activeTab === open.id) {
        this.stopTracking();
        this.activeTab = "available";
      }
      vscode.window.showInformationMessage("Exercise removed from this machine.");
      this.post({ command: "status", text: "Exercise removed from this machine." });
      this.render();
    } catch (e) {
      this.notifyError(e);
    }
  }

  // ---- Manage groups and assignments ---------------------------------------

  private async loadManage(): Promise<void> {
    if (this.role !== "teacher") return;
    try {
      const [groups, students, exercises] = await Promise.all([
        listGroups(),
        listStudents(),
        listAssignedExercises(),
      ]);
      this.groups = groups;
      this.students = students.map((s) => s.username);
      this.post({ command: "manage", groups, students: this.students, exercises });
      if (exercises.length) await this.loadAsn(exercises[0].id);
    } catch (e) {
      this.notifyError(`Cannot load management data: ${this.errorDetail(e)}`);
    }
  }

  private async loadAsn(exerciseId: string): Promise<void> {
    try {
      this.post({ command: "assignList", assignments: await listAssignments(exerciseId) });
    } catch {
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
      this.notifyError(e);
    }
  }

  private async manageEnrol(groupIdStr: string, username: string): Promise<void> {
    if (this.role !== "teacher" || !groupIdStr || !username) return;
    const groupId = Number(groupIdStr);
    try {
      const group = await addGroupMember(groupId, username);
      vscode.window.showInformationMessage(`Enrolled ${username} in "${group.name}".`);
      this.post({ command: "status", text: `Enrolled ${username} in "${group.name}".` });
      await this.loadManage();
    } catch (e) {
      this.notifyError(e);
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
      vscode.window.showInformationMessage(`Created student "${username}".`);
      this.post({ command: "status", text: `Created student "${username}".` });
      await this.loadManage();
    } catch (e) {
      this.notifyError(e);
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
      vscode.window.showInformationMessage("Assigned successfully.");
      this.post({ command: "status", text: "Assigned successfully." });
      await this.loadAsn(exerciseId);
      await this.loadManage();
    } catch (e) {
      this.notifyError(e);
    }
  }

  /** Copy the teacher's clone command for the given exercise. */
  private async copyGitClone(open: OpenExercise): Promise<void> {
    if (this.role !== "teacher" || !open.exercise.git_clone_url) {
      this.notifyError("Open your own exercise to copy its git clone URL.");
      return;
    }
    try {
      const creds = await gitCredentials();
      const url = new URL(open.exercise.git_clone_url);
      url.username = creds.username;
      url.password = creds.password;
      await vscode.env.clipboard.writeText(`git clone ${url.toString()}`);
      vscode.window.showInformationMessage(`Copied git clone URL for ${open.name}.`);
    } catch (e) {
      this.notifyError(e);
    }
  }

  // ---- Verification --------------------------------------------------------

  /** Command-palette entry point: verify the active exercise. */
  async verify(): Promise<void> {
    const open = this.openExercises.get(this.activeTab);
    if (!open) {
      this.notifyError("Open an exercise first.");
      return;
    }
    await this.verifyOpen(open);
  }

  /** Command-palette entry point: run the active exercise's tests locally. */
  async runLocal(): Promise<void> {
    const open = this.openExercises.get(this.activeTab);
    if (!open) {
      this.notifyError("Open an exercise first.");
      return;
    }
    await this.runLocalHarness(open);
  }

  private async runLocalHarness(open: OpenExercise): Promise<void> {
    try {
      vscode.window.showInformationMessage("Running the harness locally…");
      this.post({ command: "status", text: "Running the harness locally…" });
      const { passed, output } = await runLocalTests(open.folder);
      this.showInTerminal(output);
      if (passed) {
        vscode.window.showInformationMessage(
          "All tests pass locally. Run 'Verify fix' to submit it to the server so it counts.",
        );
      } else {
        vscode.window.showErrorMessage("The harness still fails. Keep debugging.");
      }
    } catch (e) {
      this.notifyError(e);
    }
  }

  private async verifyOpen(open: OpenExercise): Promise<void> {
    if (!this.role) {
      this.notifyError("Please log in to submit your fix.");
      return;
    }
    // Drafts are not on the server, so there is nothing to verify against.
    if (open.isDraft) {
      this.notifyError("This exercise is still a draft. Upload it to the server before verifying.");
      return;
    }
    try {
      const source = await this.readSourceFor(open.folder);
      const loaded = await loadExerciseFolder(open.folder);
      vscode.window.showInformationMessage("Running the harness…");
      this.post({ command: "status", text: "Running the harness…" });
      const result = await verifyExercise(open.exercise.id, source, loaded.files);
      const msg = result.passed
        ? "All harness cases passed — the bug is gone."
        : "The harness still fails. Keep debugging.";
      if (result.passed) vscode.window.showInformationMessage(msg);
      else vscode.window.showErrorMessage(msg);
      this.printOutput(result.output);
      if (result.passed) await this.refreshLibrary();
    } catch (e) {
      this.notifyError(e);
    }
  }

  private async readSourceFor(folder: vscode.Uri): Promise<string> {
    const active = vscode.window.activeTextEditor;
    if (active && active.document.fileName.endsWith("exercise.py") && active.document.fileName.startsWith(folder.fsPath)) {
      return active.document.getText();
    }
    return (await loadExerciseFolder(folder)).source;
  }

  /** Write text to a temp file and print it in the shared Debugging Gym terminal. */
  private showInTerminal(text: string): void {
    const { tmpdir } = require("os");
    const { writeFileSync } = require("fs");
    const { join } = require("path");
    const file = join(tmpdir(), `debugging-gym-${Date.now()}.log`);
    writeFileSync(file, text, "utf-8");
    const terminal = gymTerminal();
    terminal.show(true);
    // `cat` is unavailable in Windows cmd, so use `type` there.
    const print = process.platform === "win32" ? "type" : "cat";
    terminal.sendText(`${print} "${file}"`);
  }

  private printOutput(raw: string): void {
    this.showInTerminal(raw);
  }

  private async reloadFolderFiles(folder: vscode.Uri): Promise<void> {
    for (const doc of vscode.workspace.textDocuments) {
      if (doc.fileName.startsWith(folder.fsPath)) {
        try {
          await vscode.commands.executeCommand("workbench.action.files.revert", doc.uri);
        } catch {
          // The command may be unavailable in tests; ignore.
        }
      }
    }
  }

  // ---- Progress tracking (server-side git on the learner's behalf) ----------

  private startTracking(exerciseId: string): void {
    this.stopTracking();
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
  }

  private async trackTick(): Promise<void> {
    const open = this.openExercises.get(this.activeTab);
    if (!open || !open.exercise.tracking) return;
    try {
      const source = await this.readSourceFor(open.folder).catch(() => "");
      if (source) {
        const folder = await loadExerciseFolder(open.folder);
        await trackPush(open.id, source, folder.files);
      }
      const status = await trackStatus(open.id);
      if (status.updated && !this.updateShown) {
        this.updateShown = true;
        await this.offerUpdate(open);
      }
    } catch {
      // Progress tracking is best-effort; never block the learner.
    }
  }

  private async offerUpdate(open: OpenExercise): Promise<void> {
    const choice = await vscode.window.showInformationMessage(
      "This exercise was updated by your teacher. How do you want to update your work?",
      "Automatic",
      "Manual",
    );
    if (choice === "Automatic") {
      const rebase = await trackRebase(open.id);
      if (rebase.ok) {
        await applyExerciseUpdate(open.folder, rebase.files, false);
        await this.reloadFolderFiles(open.folder);
        vscode.window.showInformationMessage(
          "Exercise updated; your changes were carried over automatically.",
        );
      } else {
        await this.manualUpdate(open);
      }
    } else if (choice === "Manual") {
      await this.manualUpdate(open);
    }
  }

  private async manualUpdate(open: OpenExercise): Promise<void> {
    const { files } = await trackFiles(open.id);
    await applyExerciseUpdate(open.folder, files, true);
    await this.reloadFolderFiles(open.folder);
    vscode.window.showInformationMessage(
      "Exercise updated. Your old files were saved with a .old suffix.",
    );
  }
}