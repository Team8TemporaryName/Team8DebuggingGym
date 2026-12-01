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
  trackTimer: null,
  trackingId: null,
  updateShown: false,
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

// ---- ANSI escape sequences -> coloured HTML ---------------------------------
// Pytest runs with --color=yes, so verification output is peppered with SGR
// escape codes (e.g. "\x1b[31m"). Setting that straight into the DOM via
// textContent shows the raw codes, so we translate them into styled <span>s
// and strip any remaining control sequences before rendering.
const ANSI_COLORS = {
  30: "#000", 31: "#c00", 32: "#0c0", 33: "#aa0", 34: "#00c",
  35: "#c0c", 36: "#0cc", 37: "#ccc",
  90: "#666", 91: "#f00", 92: "#0f0", 93: "#ff0", 94: "#00f",
  95: "#f0f", 96: "#0ff", 97: "#fff",
};

function xtermColor(n) {
  if (n < 16) return ANSI_COLORS[n] || "#000";
  if (n < 232) {
    const levels = [0, 95, 135, 175, 215, 255];
    n -= 16;
    const r = levels[Math.floor(n / 36)];
    const g = levels[Math.floor(n / 6) % 6];
    const b = levels[n % 6];
    return `rgb(${r},${g},${b})`;
  }
  if (n <= 255) {
    const v = 8 + 10 * (n - 232);
    return `rgb(${v},${v},${v})`;
  }
  return "#000";
}

function ansiToHtml(raw) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const style = { fg: null, bg: null, bold: false, italic: false, underline: false };
  let open = false;
  let out = "";
  const styleToCss = () => {
    const parts = [];
    if (style.bold) parts.push("font-weight:bold");
    if (style.italic) parts.push("font-style:italic");
    if (style.underline) parts.push("text-decoration:underline");
    if (style.fg) parts.push(`color:${style.fg}`);
    if (style.bg) parts.push(`background-color:${style.bg}`);
    return parts.join(";");
  };
  const closeSpan = () => {
    if (open) {
      out += "</span>";
      open = false;
    }
  };
  const apply = (codes) => {
    closeSpan();
    for (let i = 0; i < codes.length; i++) {
      const c = codes[i];
      if (c === 0) {
        style.fg = null; style.bg = null; style.bold = false;
        style.italic = false; style.underline = false;
      } else if (c === 1) style.bold = true;
      else if (c === 22) style.bold = false;
      else if (c === 3) style.italic = true;
      else if (c === 23) style.italic = false;
      else if (c === 4) style.underline = true;
      else if (c === 24) style.underline = false;
      else if (c >= 30 && c <= 37) style.fg = ANSI_COLORS[c];
      else if (c >= 90 && c <= 97) style.fg = ANSI_COLORS[c];
      else if (c === 39) style.fg = null;
      else if (c >= 40 && c <= 47) style.bg = ANSI_COLORS[c - 10];
      else if (c >= 100 && c <= 107) style.bg = ANSI_COLORS[c - 10];
      else if (c === 49) style.bg = null;
      else if (c === 38 || c === 48) {
        const isFg = c === 38;
        if (codes[i + 1] === 5) {
          const col = xtermColor(codes[i + 2]);
          if (isFg) style.fg = col; else style.bg = col;
          i += 2;
        } else if (codes[i + 1] === 2) {
          const col = `rgb(${codes[i + 2]},${codes[i + 3]},${codes[i + 4]})`;
          if (isFg) style.fg = col; else style.bg = col;
          i += 4;
        }
      }
    }
    const css = styleToCss();
    if (css) {
      out += `<span style="${css}">`;
      open = true;
    }
  };
  // Tokenize: plain text, SGR colour codes, and any other CSI sequence (stripped).
  const re = /\x1b\[([0-9;]*)m|\x1b\[[0-9;?]*[A-Za-z]/g;
  let last = 0;
  let m;
  while ((m = re.exec(raw))) {
    out += esc(raw.slice(last, m.index));
    if (m[1] !== undefined) {
      const codes = m[1].split(";").filter((s) => s !== "").map(Number);
      apply(codes.length ? codes : [0]);
    }
    last = re.lastIndex;
  }
  out += esc(raw.slice(last));
  closeSpan();
  return out;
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
  const isOwned = state.editingId !== null;
  const viewingExisting = state.role === "teacher" && state.exercise && !state.draft;
  document.getElementById("t-upload").classList.toggle("hidden", !state.draft);
  // Teachers editing their own exercise update it; viewing someone else's, they
  // can create their own copy instead.
  document.getElementById("t-update").classList.toggle("hidden", !isOwned);
  document.getElementById("t-copy").classList.toggle("hidden", !(viewingExisting && !isOwned));
}

// ---- Progress tracking (server-side git on the learner's behalf) ------------

function startTracking(id) {
  stopTracking();
  state.trackingId = id;
  state.updateShown = false;
  fetch(`/api/exercises/${id}/track/start`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({}),
  }).catch(() => {});
  trackTick();
  state.trackTimer = setInterval(trackTick, 60000);
}

function stopTracking() {
  if (state.trackTimer) {
    clearInterval(state.trackTimer);
    state.trackTimer = null;
  }
  state.trackingId = null;
}

async function trackTick() {
  const id = state.trackingId;
  if (!id || !state.exercise) return;
  const editor = document.getElementById("editor");
  try {
    // Commit the learner's current source so the teacher can see their progress.
    await fetch(`/api/exercises/${id}/track/push`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ source: editor.value }),
    });
    const status = await (await fetch(`/api/exercises/${id}/track/status`, { headers: headers() })).json();
    if (status.updated && !state.updateShown) {
      state.updateShown = true;
      alert(
        "This exercise was updated by your teacher. Refresh to load the new version; " +
          "your in-progress work is saved in your progress history. Use the VS Code " +
          "extension to rebase your work automatically."
      );
    }
  } catch (e) {
    // Progress tracking is best-effort; never block the learner.
  }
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
  // Track progress only on assigned (private) exercises, never on public ones.
  if (ex.tracking) {
    startTracking(ex.id);
  } else {
    stopTracking();
  }
  document.getElementById("task").textContent = ex.task;
  document.getElementById("result").textContent = "";
  document.getElementById("result").className = "result";
  hide("finish");
  show("exercise");
  show("verify");
  setTab("source");
  // A teacher opening any exercise sees the editable name/description/visibility
  // fields, so they can update their own exercise or create a copy of someone
  // else's (the Update/Create copy button reflects the ownership).
  if (state.role === "teacher") {
    document.getElementById("t-name").value = ex.name || "";
    document.getElementById("t-desc").value = ex.description || "";
    document.getElementById("t-visibility").value =
      ex.visibility === "public" ? "public" : "private";
    state.editingId = ownsExercise(ex) ? ex.id : null;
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
  stopTracking();
  setRole(null);
  loadLibrary();
}

function titleFromPrompt(prompt) {
  const words = prompt.split(/\s+/).filter((w) => w && /[\w]/.test(w)).slice(0, 5);
  const title = words.join(" ");
  return title ? title[0].toUpperCase() + title.slice(1) : "Exercise";
}

function blankExercise(prompt) {
  return {
    name: titleFromPrompt(prompt),
    description: prompt,
    task: "Fix the bug in this program.",
    source: "# Write the program here.\n",
    harness: "from exercise import *\n\n# Write your tests here.\n",
    solution: "# Write the solution here.\n",
  };
}

function populateDraft(data) {
  state.exercise = data;
  state.draft = true;
  state.editingId = null;
  refreshTeacherActions();
  document.getElementById("t-name").value = data.name || "";
  document.getElementById("t-desc").value = data.description || "";
  document.getElementById("t-visibility").value = "private";
  document.getElementById("task").textContent = data.task || "";
  document.getElementById("result").textContent = "";
  document.getElementById("result").className = "result";
  hide("finish");
  show("exercise");
  setTab("source");
  document.getElementById("exercise").scrollIntoView({ behavior: "smooth" });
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
  // The LLM retried and still could not produce a verifiable exercise. Let the
  // teacher keep the broken draft as-is or start from a blank one to fill in.
  if (data.failed) {
    const detail = (data.errors || []).join("\n") || "the model could not produce a valid exercise.";
    out.textContent = `Generation failed after ${data.attempts} attempts:\n${detail}`;
    if (data.draft) {
      const useAsIs = confirm(
        `Generation failed after ${data.attempts} attempts:\n${detail}\n\n` +
          "Use the last draft as-is (it may be incorrect)?\n" +
          "OK = Use as-is    Cancel = Get a blank exercise"
      );
      populateDraft(useAsIs ? data.draft : blankExercise(prompt));
      return;
    }
    alert(
      `Generation failed after ${data.attempts} attempts:\n${detail}\n\n` +
        "No usable draft was produced; starting a blank exercise."
    );
    populateDraft(blankExercise(prompt));
    return;
  }
  populateDraft(data);
}

async function upload() {
  await publishNew("Uploaded");
}

/** Publish the current exercise as a new exercise owned by the teacher. */
async function publishNew(verb) {
  if (state.role !== "teacher") {
    alert("Please log in as a teacher to upload an exercise.");
    return;
  }
  if (!state.exercise) {
    alert("Nothing to upload.");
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
      solution: state.exercise.solution || "",
    }),
  });
  const data = await res.json();
  out.textContent = res.ok ? `${verb} "${data.name}".` : (data.detail || "Upload failed.");
  if (res.ok) {
    // The on-screen exercise is now the new, teacher-owned copy.
    state.draft = false;
    state.exercise.id = data.id;
    state.editingId = data.id;
    refreshTeacherActions();
    loadLibrary();
    loadManage();
  }
}

/** Copy another teacher's exercise so it belongs to the current teacher. */
async function createCopy() {
  await publishNew("Created a copy");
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
      solution: state.exercise.solution || "",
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
    const out = data.output || (data.passed ? "All cases passed." : "Harness failed.");
    // The harness output carries ANSI colour codes; render them as HTML and
    // strip any leftover control sequences so the report is legible.
    result.innerHTML = ansiToHtml(out);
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
document.getElementById("t-copy").addEventListener("click", createCopy);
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