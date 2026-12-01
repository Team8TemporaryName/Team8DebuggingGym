"use strict";

const state = { exercise: null, session: null, role: null, user: null, draft: false, editingId: null };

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
  // Only teachers can generate and upload exercises; students browse and solve.
  document.getElementById("teacher-panel").classList.toggle("hidden", role !== "teacher");
}

function ownsExercise(ex) {
  return state.role === "teacher" && (!ex.created_by || ex.created_by === state.user);
}

function refreshTeacherActions() {
  document.getElementById("t-upload").classList.toggle("hidden", !state.draft);
  document.getElementById("t-update").classList.toggle("hidden", state.editingId === null);
}

async function openExercise(id) {
  const res = await fetch(`/api/exercises/${id}`);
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
  // name/description fields so they can edit the exercise and update the server.
  if (ownsExercise(ex)) {
    state.editingId = ex.id;
    document.getElementById("t-name").value = ex.name || "";
    document.getElementById("t-desc").value = ex.description || "";
  } else {
    state.editingId = null;
  }
  refreshTeacherActions();
  document.getElementById("exercise").scrollIntoView({ behavior: "smooth" });
}

// ---- Load the server's exercise library ------------------------------------

async function loadLibrary() {
  const res = await fetch("/api/exercises", { headers: headers() });
  const items = await res.json();
  const box = document.getElementById("library");
  box.innerHTML = "";
  if (!items.length) {
    box.innerHTML = '<p class="hint">No exercises on the server yet.</p>';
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
}

async function logout() {
  await fetch("/api/auth/logout", { method: "POST", headers: headers() });
  state.session = null;
  state.user = null;
  setRole(null);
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
  const out = document.getElementById("t-result");
  const res = await fetch("/api/exercises", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      name,
      description,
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
  const out = document.getElementById("t-result");
  const res = await fetch(`/api/exercises/${state.editingId}`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({
      name,
      description,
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

loadLibrary();