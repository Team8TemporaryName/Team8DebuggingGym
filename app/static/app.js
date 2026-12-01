"use strict";

const state = {
  exercise: null,
  session: null,
  role: null,
  user: null,
  draft: false,
  editingId: null,
  page: "exercises",
  groups: [],
  students: [],
  exercises: [],
  asnAssignments: [],
};

// ---- A small, dependency-free Python syntax highlighter ---------------------
function highlightPython(code) {
  const esc = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return esc.replace(
    /(\/\/.*$)|('''[\s\S]*?'''|"""(?:[^"\\]|\\.|"(?!""))*""")|(#.*$)|(\b\d+(?:\.\d+)?\b)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b(?:def|return|if|elif|else|for|while|import|from|as|class|with|pass|None|True|False|not|and|or|in|is|lambda|raise|try|except|finally|yield|global|del|break|continue)\b)/gm,
    (match, lineComment, triple, hash, num, str, kw) => {
      if (lineComment) return `<span class="tok-line">${lineComment}</span>`;
      if (triple) return `<span class="tok-doc">${triple}</span>`;
      if (hash) return `<span class="tok-comment">${hash}</span>`;
      if (num) return `<span class="tok-num">${num}</span>`;
      if (str) return `<span class="tok-str">${str}</span>`;
      if (kw) return `<span class="tok-kw">${kw}</span>`;
      return match;
    }
  );
}

function renderHighlighted(source) {
  document.getElementById("code").innerHTML = highlightPython(source);
}

// ---- Helpers ----------------------------------------------------------------

function headers() {
  const h = { "Content-Type": "application/json" };
  if (state.session) h["x-session"] = state.session;
  return h;
}

function show(id) {
  document.getElementById(id).classList.remove("hidden");
}

function hide(id) {
  document.getElementById(id).classList.add("hidden");
}

function setRole(role) {
  state.role = role;
  const loggedIn = !!role;
  document.getElementById("auth-logged-out").classList.toggle("hidden", loggedIn);
  document.getElementById("auth-logged-in").classList.toggle("hidden", !loggedIn);
  document.getElementById("role-label").textContent =
    role === "teacher" ? "Teacher view" : role === "student" ? "Student view" : "";
  // Only teachers manage exercises; students browse and solve. The Manage tab
  // is teacher-only so it never wastes space for students.
  document.getElementById("nav-manage").classList.toggle("hidden", role !== "teacher");
  showPage("exercises");
}

function showPage(page) {
  state.page = page;
  document.getElementById("nav-exercises").classList.toggle("active", page === "exercises");
  document.getElementById("nav-manage").classList.toggle("active", page === "manage");
  document.getElementById("page-exercises").classList.toggle("hidden", page !== "exercises");
  document.getElementById("page-manage").classList.toggle("hidden", page !== "manage");
  if (page === "manage") loadManage();
}

function ownsExercise(ex) {
  return state.role === "teacher" && (!ex.created_by || ex.created_by === state.user);
}

function refreshTeacherActions() {
  document.getElementById("t-upload").classList.toggle("hidden", !state.draft);
  document.getElementById("t-update").classList.toggle("hidden", state.editingId === null);
}

async function openExercise(id) {
  const res = await fetch(`/api/exercises/${id}`, { headers: headers() });
  const ex = await res.json();
  if (ex.files && Object.keys(ex.files).length > 0) {
    // Multi-file exercises cannot be edited here; direct the learner to the
    // VS Code extension so they can work on all the files.
    const result = document.getElementById("result");
    result.className = "result fail";
    result.textContent =
      "This exercise spans multiple files and can only be opened in the VS Code extension. Please download the extension to work on it.";
    document.getElementById("extension").scrollIntoView({ behavior: "smooth" });
    return;
  }
  state.exercise = ex;
  state.draft = false;
  document.getElementById("task").textContent = ex.task;
  document.getElementById("result").textContent = "";
  document.getElementById("result").className = "result";
  hide("finish");
  show("exercise");
  show("verify");
  setTab("source");
  // When a teacher opens one of their own exercises, populate the editable
  // name/description/visibility fields so they can edit and update the server.
  if (ownsExercise(ex)) {
    state.editingId = ex.id;
    document.getElementById("t-name").value = ex.name || "";
    document.getElementById("t-desc").value = ex.description || "";
    document.getElementById("t-visibility").value =
      ex.visibility === "public" ? "public" : "private";
  } else {
    state.editingId = null;
  }
  refreshTeacherActions();
  document.getElementById("exercise").scrollIntoView({ behavior: "smooth" });
}

// ---- Load the server's exercise library ------------------------------------

function renderLibrary(boxId, items) {
  const box = document.getElementById(boxId);
  box.innerHTML = "";
  if (!items.length) {
    box.innerHTML = '<p class="hint">Nothing here yet.</p>';
    return;
  }
  for (const item of items) {
    const btn = document.createElement("button");
    btn.className = "kind";
    const title = item.name;
    const done = item.completed ? " ✓" : "";
    btn.innerHTML = `<strong>${title}${done}</strong><span>${item.description || item.task}</span>`;
    btn.addEventListener("click", () => openExercise(item.id));
    box.appendChild(btn);
  }
}

async function loadLibrary() {
  const assigned = await (await fetch("/api/exercises?view=assigned", { headers: headers() })).json();
  // Teachers can reach every exercise, so they see one combined list.
  if (state.role === "teacher") {
    hide("public-block");
    renderLibrary("library-assigned", assigned);
    return;
  }
  const publicEx = await (await fetch("/api/exercises?view=public", { headers: headers() })).json();
  show("public-block");
  renderLibrary("library-assigned", assigned);
  renderLibrary("library-public", publicEx);
}

// ---- Accounts ---------------------------------------------------------------

async function login() {
  const username = document.getElementById("auth-username").value;
  const password = document.getElementById("auth-password").value;
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    alert(data.detail || "Login failed.");
    return;
  }
  state.session = data.session;
  state.user = data.username;
  setRole(data.role);
  document.getElementById("auth-password").value = "";
  loadLibrary();
}

async function register() {
  const username = document.getElementById("auth-username").value;
  const password = document.getElementById("auth-password").value;
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    alert(data.detail || "Registration failed.");
    return;
  }
  state.session = data.session;
  state.user = data.username;
  setRole(data.role);
  document.getElementById("auth-password").value = "";
  loadLibrary();
}

async function logout() {
  await fetch("/api/auth/logout", { method: "POST", headers: headers() });
  state.session = null;
  state.user = null;
  state.editingId = null;
  setRole(null);
  loadLibrary();
}

async function generateDraft() {
  if (state.role !== "teacher") {
    alert("Please log in as a teacher to generate an exercise.");
    return;
  }
  const prompt = document.getElementById("t-prompt").value;
  const out = document.getElementById("t-result");
  if (!prompt) {
    out.textContent = "A prompt is required.";
    return;
  }
  out.textContent = "Generating…";
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ prompt }),
  });
  const data = await res.json();
  if (!res.ok) {
    out.textContent = data.detail || "Generation failed.";
    return;
  }
  state.exercise = data;
  state.draft = true;
  state.editingId = null;
  refreshTeacherActions();
  document.getElementById("t-name").value = data.name;
  document.getElementById("t-desc").value = data.description || "";
  document.getElementById("t-visibility").value = "private";
  document.getElementById("task").textContent = data.task;
  document.getElementById("result").textContent = "";
  document.getElementById("result").className = "result";
  hide("finish");
  show("exercise");
  setTab("source");
  document.getElementById("exercise").scrollIntoView({ behavior: "smooth" });
}

async function upload() {
  if (state.role !== "teacher") {
    alert("Please log in as a teacher to upload an exercise.");
    return;
  }
  if (!state.exercise) {
    alert("Generate a draft first.");
    return;
  }
  setTab(state.activeTab);
  const name = document.getElementById("t-name").value;
  const description = document.getElementById("t-desc").value;
  const visibility = document.getElementById("t-visibility").value;
  const out = document.getElementById("t-result");
  const res = await fetch("/api/exercises", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      name,
      description,
      visibility,
      task: state.exercise.task,
      source: state.exercise.source,
      harness: state.exercise.harness,
    }),
  });
  const data = await res.json();
  out.textContent = res.ok ? `Uploaded "${data.name}".` : (data.detail || "Upload failed.");
  if (res.ok) {
    state.draft = false;
    state.editingId = data.id;
    refreshTeacherActions();
    loadLibrary();
    loadManage();
  }
}

async function updateExercise() {
  if (state.role !== "teacher" || !state.editingId) {
    alert("Please log in as a teacher to update an exercise.");
    return;
  }
  setTab(state.activeTab);
  const name = document.getElementById("t-name").value;
  const description = document.getElementById("t-desc").value;
  const visibility = document.getElementById("t-visibility").value;
  const out = document.getElementById("t-result");
  const res = await fetch(`/api/exercises/${state.editingId}`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({
      name,
      description,
      visibility,
      task: state.exercise.task,
      source: state.exercise.source,
      harness: state.exercise.harness,
    }),
  });
  const data = await res.json();
  out.textContent = res.ok ? `Updated "${data.name}".` : (data.detail || "Update failed.");
  if (res.ok) {
    state.exercise.name = data.name;
    state.exercise.description = data.description;
    loadLibrary();
  }
}

// ---- Editor -------------------------------------------------------------

function setTab(tab) {
  const editor = document.getElementById("editor");
  const code = document.getElementById("code");
  if (state.activeTab === "source") {
    state.exercise.source = editor.value;
  } else if (state.activeTab === "harness") {
    state.exercise.harness = editor.value;
  }
  state.activeTab = tab;
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.textContent.trim() === tabLabel(tab)));
  code.classList.add("hidden");
  editor.classList.remove("hidden");
  editor.value = tab === "harness" ? state.exercise.harness : state.exercise.source;
}

function tabLabel(tab) {
  return { source: "Program", harness: "Harness" }[tab];
}

async function runVerify() {
  if (!state.role) {
    const result = document.getElementById("result");
    result.className = "result fail";
    result.textContent = "Please log in to submit your fix.";
    return;
  }
  const result = document.getElementById("result");
  const runBtn = document.getElementById("run-verify");
  result.className = "result";
  result.textContent = "Running the harness…";
  runBtn.disabled = true;
  runBtn.classList.add("busy");
  const source = document.getElementById("editor").value;
  try {
    const res = await fetch(`/api/exercises/${state.exercise.id}/verify`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ source }),
    });
    const data = await res.json();
    result.textContent = data.output || (data.passed ? "All cases passed." : "Harness failed.");
    result.classList.toggle("ok", !!data.passed);
    result.classList.toggle("fail", !data.passed);
    if (data.passed) {
      show("finish");
      loadLibrary();
    } else {
      hide("finish");
    }
  } finally {
    runBtn.disabled = false;
    runBtn.classList.remove("busy");
  }
}

function finishExercise() {
  hide("finish");
  const result = document.getElementById("result");
  result.className = "result ok";
  result.textContent = "Exercise completed. You can choose another exercise to keep practising.";
  document.getElementById("browse").scrollIntoView({ behavior: "smooth" });
}

// ---- Teacher management: groups, students, assignments ---------------------

async function loadManage() {
  if (state.role !== "teacher") return;
  try {
    const groups = await (await fetch("/api/groups", { headers: headers() })).json();
    const students = await (await fetch("/api/students", { headers: headers() })).json();
    const exercises = await (await fetch("/api/exercises?view=assigned", { headers: headers() })).json();
    state.groups = groups;
    state.students = students.map((s) => s.username);
    state.exercises = exercises;
    renderGroups();
    const groupSel = document.getElementById("stu-group");
    groupSel.innerHTML = '<option value="">No group</option>' +
      groups.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join("");
    fillAsnExerciseSelect();
    repopulateAsnTarget();
    await loadAsnCurrent();
  } catch (err) {
    // Management data is ancillary; a failure here must not break browsing,
    // uploading, or verifying.
    state.groups = [];
    state.students = [];
    state.exercises = [];
  }
}

function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderGroups() {
  const box = document.getElementById("grp-list");
  box.innerHTML = "";
  if (!state.groups.length) {
    box.innerHTML = '<p class="hint">No groups yet. Create one above.</p>';
    return;
  }
  for (const g of state.groups) {
    const row = document.createElement("div");
    row.className = "grp-item";
    row.innerHTML =
      `<strong>${esc(g.name)}</strong>` +
      `<span class="members">${esc(g.members.join(", ") || "no members")}</span>` +
      `<button class="secondary" data-act="member" data-id="${g.id}">Enrol student</button>` +
      `<button class="del secondary" data-act="delete" data-id="${g.id}">Delete</button>`;
    box.appendChild(row);
  }
}

async function createGroup() {
  const name = document.getElementById("grp-name").value;
  const out = document.getElementById("grp-result");
  if (!name) {
    out.textContent = "A group name is required.";
    return;
  }
  const res = await fetch("/api/groups", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ name }),
  });
  const data = await res.json();
  out.textContent = res.ok ? `Created group "${data.name}".` : (data.detail || "Failed.");
  document.getElementById("grp-name").value = "";
  if (res.ok) loadManage();
}

async function enrolStudent(groupId) {
  const username = prompt("Student username to enrol:");
  const out = document.getElementById("grp-result");
  if (!username) return;
  const res = await fetch(`/api/groups/${groupId}/members`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ username }),
  });
  const data = await res.json();
  out.textContent = res.ok ? `Enrolled ${username}.` : (data.detail || "Failed.");
  if (res.ok) loadManage();
}

async function deleteGroup(groupId) {
  if (!confirm("Delete this group and its assignments?")) return;
  const out = document.getElementById("grp-result");
  const res = await fetch(`/api/groups/${groupId}`, { method: "DELETE", headers: headers() });
  const data = await res.json();
  out.textContent = res.ok ? "Group deleted." : (data.detail || "Failed.");
  if (res.ok) loadManage();
}

async function createStudent() {
  const username = document.getElementById("stu-username").value;
  const password = document.getElementById("stu-password").value;
  const groupId = document.getElementById("stu-group").value;
  const out = document.getElementById("stu-result");
  if (!username || !password) {
    out.textContent = "Username and password are required.";
    return;
  }
  const body = { username, password };
  if (groupId) body.group_id = groupId;
  const res = await fetch("/api/students", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body),
  });
  const data = await res.json();
  out.textContent = res.ok ? `Created student "${username}".` : (data.detail || "Failed.");
  if (res.ok) {
    document.getElementById("stu-username").value = "";
    document.getElementById("stu-password").value = "";
    loadManage();
  }
}

function fillAsnExerciseSelect() {
  const sel = document.getElementById("asn-exercise");
  sel.innerHTML = state.exercises
    .map((e) => `<option value="${e.id}">${esc(e.name)}</option>`)
    .join("");
}

function repopulateAsnTarget() {
  const type = document.getElementById("asn-target-type").value;
  const sel = document.getElementById("asn-target");
  if (type === "group") {
    sel.innerHTML = state.groups
      .map((g) => `<option value="${g.id}">${esc(g.name)}</option>`)
      .join("") || '<option value="">No groups</option>';
  } else {
    sel.innerHTML = state.students
      .map((s) => `<option value="${esc(s)}">${esc(s)}</option>`)
      .join("") || '<option value="">No students</option>';
  }
  loadAsnCurrent();
}

async function loadAsnCurrent() {
  const sel = document.getElementById("asn-exercise");
  const out = document.getElementById("asn-current");
  const id = sel.value;
  if (!id) {
    out.innerHTML = "";
    return;
  }
  const res = await fetch(`/api/exercises/${id}/assignments`, { headers: headers() });
  const assignments = await res.json();
  const groupName = (target) => {
    const g = state.groups.find((gr) => String(gr.id) === String(target));
    return g ? `group "${g.name}"` : `group #${target}`;
  };
  const desc = (a) => (a.target_type === "group" ? groupName(a.target) : `student ${a.target}`);
  out.innerHTML = assignments.length
    ? assignments.map((a) => {
        const target = encodeURIComponent(a.target);
        const del = `style="color:var(--fail);cursor:pointer" onclick="unassign('${id}','${a.target_type}','${target}')" title="Unassign"`;
        return `<div class="grp-item"><span class="members">${esc(desc(a))}</span><span ${del}>✕</span></div>`;
      }).join("")
    : '<p class="hint">Not assigned to anyone yet.</p>';
}

async function unassign(exerciseId, type, encodedTarget) {
  const target = decodeURIComponent(encodedTarget);
  await fetch(`/api/exercises/${exerciseId}/assignments`, {
    method: "DELETE",
    headers: headers(),
    body: JSON.stringify({ target_type: type, target }),
  });
  loadAsnCurrent();
}

async function assignExercise() {
  const out = document.getElementById("asn-result");
  const exerciseId = document.getElementById("asn-exercise").value;
  const targetType = document.getElementById("asn-target-type").value;
  const target = document.getElementById("asn-target").value;
  if (!exerciseId || !target) {
    out.textContent = "Choose an exercise and a target.";
    return;
  }
  const res = await fetch(`/api/exercises/${exerciseId}/assignments`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ target_type: targetType, target }),
  });
  const data = await res.json();
  out.textContent = res.ok ? "Assigned." : (data.detail || "Failed.");
  if (res.ok) loadAsnCurrent();
}

// ---- Wire up event handlers -------------------------------------------------

document.getElementById("nav-exercises").addEventListener("click", () => showPage("exercises"));
document.getElementById("nav-manage").addEventListener("click", () => showPage("manage"));
document.getElementById("tab-source").addEventListener("click", () => setTab("source"));
document.getElementById("tab-harness").addEventListener("click", () => setTab("harness"));
document.getElementById("run-verify").addEventListener("click", runVerify);
document.getElementById("finish").addEventListener("click", finishExercise);
document.getElementById("auth-login").addEventListener("click", login);
document.getElementById("auth-register").addEventListener("click", register);
document.getElementById("auth-logout").addEventListener("click", logout);
document.getElementById("t-generate").addEventListener("click", generateDraft);
document.getElementById("t-upload").addEventListener("click", upload);
document.getElementById("t-update").addEventListener("click", updateExercise);
document.getElementById("grp-create").addEventListener("click", createGroup);
document.getElementById("stu-create").addEventListener("click", createStudent);
document.getElementById("asn-add").addEventListener("click", assignExercise);
document.getElementById("asn-target-type").addEventListener("change", repopulateAsnTarget);
document.getElementById("asn-exercise").addEventListener("change", loadAsnCurrent);
document.getElementById("grp-list").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-act]");
  if (!btn) return;
  if (btn.dataset.act === "member") enrolStudent(btn.dataset.id);
  else if (btn.dataset.act === "delete") deleteGroup(btn.dataset.id);
});

loadLibrary();