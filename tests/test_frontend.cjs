"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

const frontendPath = path.join(__dirname, "..", "app", "static", "app.js");
const frontendSource = fs.readFileSync(frontendPath, "utf8");

class FakeClassList {
  constructor(owner) {
    this.owner = owner;
  }

  _tokens() {
    return new Set(this.owner.className.split(/\s+/).filter(Boolean));
  }

  add(...tokens) {
    const current = this._tokens();
    tokens.forEach((token) => current.add(token));
    this.owner.className = [...current].join(" ");
  }

  remove(...tokens) {
    const current = this._tokens();
    tokens.forEach((token) => current.delete(token));
    this.owner.className = [...current].join(" ");
  }

  contains(token) {
    return this._tokens().has(token);
  }

  toggle(token, force) {
    const current = this._tokens();
    const shouldAdd = force === undefined ? !current.has(token) : force;
    if (shouldAdd) current.add(token);
    else current.delete(token);
    this.owner.className = [...current].join(" ");
    return shouldAdd;
  }
}

class FakeElement {
  constructor(id = "created") {
    this.id = id;
    this.value = "";
    this.textContent = "";
    this.innerHTML = "";
    this._className = "";
    this.classList = new FakeClassList(this);
    this.listeners = new Map();
    this.children = [];
    this.disabled = false;
  }

  get className() {
    return this._className;
  }

  set className(value) {
    this._className = value || "";
  }

  addEventListener(eventName, callback) {
    this.listeners.set(eventName, callback);
  }

  async click() {
    const callback = this.listeners.get("click");
    assert.ok(callback, `No click handler registered for ${this.id}`);
    return callback();
  }

  appendChild(child) {
    this.children.push(child);
  }

  scrollIntoView() {}
}

function jsonResponse(value) {
  return { json: async () => value };
}

function makeFrontend(verificationResult, generateResult) {
  const generatePayload = generateResult || {
    id: "draft-1",
    name: "Draft name",
    description: "Draft description",
    task: "Fix the off-by-one defect.",
    source: "def total(nums):\n    return 0\n",
    harness: "def run():\n    return True\n",
    generator: "deterministic",
  };
  const ids = [
    "kinds",
    "task",
    "editor",
    "finish",
    "result",
    "exercise",
    "verify",
    "code",
    "tab-source",
    "tab-harness",
    "run-verify",
    "choose",
    "t-prompt",
    "t-name",
    "t-desc",
    "t-result",
    "t-generate",
    "t-upload",
    "t-update",
    "t-copy",
    "auth-username",
    "auth-password",
    "auth-login",
    "auth-register",
    "auth-logout",
    "auth-logged-out",
    "auth-logged-in",
    "role-label",
    "teacher-panel",
    "nav-exercises",
    "nav-manage",
    "page-exercises",
    "page-manage",
    "grp-name",
    "grp-list",
    "grp-result",
    "stu-username",
    "stu-password",
    "stu-group",
    "stu-result",
    "asn-exercise",
    "asn-target-type",
    "asn-target",
    "asn-current",
    "asn-result",
    "t-visibility",
    "library-assigned",
    "library-public",
    "public-block",
  ];
  const elements = new Map(ids.map((id) => [id, new FakeElement(id)]));
  const tabs = ["Program", "Harness", "VS Code"].map((label) => {
    const tab = new FakeElement(`tab-${label}`);
    tab.textContent = label;
    tab.className = "tab";
    return tab;
  });
  const requests = [];

  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new FakeElement(id));
      return elements.get(id);
    },
    querySelectorAll(selector) {
      return selector === ".tab" ? tabs : [];
    },
    createElement(tagName) {
      return new FakeElement(tagName);
    },
  };

  const fetch = async (url, options = {}) => {
    requests.push({ url, options });
    if (url === "/api/kinds") {
      return jsonResponse({ "off-by-one": { summary: "A sequence ends too early." } });
    }
    if (url === "/api/auth/login" && options.method === "POST") {
      return { ok: true, json: async () => ({ session: "sess-1", role: "teacher", username: "teacher" }) };
    }
    if (url === "/api/generate" && options.method === "POST") {
      return {
        ok: true,
        json: async () => generatePayload,
      };
    }
    if (url === "/api/exercises" && options.method === "POST") {
      return {
        ok: true,
        json: async () => ({ id: "ex-test", name: "Draft name", description: "Draft description" }),
      };
    }
    if (url.startsWith("/api/exercises?view=assigned")) {
      // loadLibrary() assigned view: stored exercises for the teacher.
      return jsonResponse([
        {
          id: "ex-test",
          name: "Off-by-one exercise",
          description: null,
          completed: false,
        },
      ]);
    }
    if (url.startsWith("/api/exercises?view=public")) {
      // loadLibrary() public view for a student.
      return jsonResponse([]);
    }
    if (url === "/api/exercises" && !options.method) {
      // loadLibrary(): the stored-exercise list.
      return jsonResponse([
        {
          id: "ex-test",
          name: "Off-by-one exercise",
          description: null,
          completed: false,
        },
      ]);
    }
    if (url === "/api/groups" && !options.method) {
      return jsonResponse([]);
    }
    if (url === "/api/groups" && options.method === "POST") {
      return { ok: true, json: async () => ({ id: 7, name: "Lab A", created_by: "teacher" }) };
    }
    if (url === "/api/students" && !options.method) {
      return jsonResponse([]);
    }
    if (url === "/api/students" && options.method === "POST") {
      return { ok: true, json: async () => ({ ok: true, username: "bob" }) };
    }
    if (url === "/api/exercises/ex-test/assignments" && options.method === "POST") {
      return { ok: true, json: async () => ({ ok: true }) };
    }
    if (url === "/api/exercises/ex-test/assignments" && !options.method) {
      return jsonResponse([]);
    }
    if (url === "/api/exercises/ex-test/verify" && options.method === "POST") {
      return jsonResponse(verificationResult);
    }
    if (url === "/api/exercises/ex-test" && options.method === "PUT") {
      return {
        ok: true,
        json: async () => ({ id: "ex-test", name: "Updated name", description: "Updated description" }),
      };
    }
    if (url === "/api/exercises/ex-test" && !options.method) {
      // openExercise(): a stored exercise by id, created by the logged-in teacher.
      return jsonResponse({
        id: "ex-test",
        name: "off-by-one",
        task: "Fix the off-by-one defect.",
        source: "def total(nums):\n    return 0\n",
        harness: "def run():\n    return True\n",
        created_by: "teacher",
        visibility: "private",
      });
    }
    if (url === "/api/exercises/ex-other" && !options.method) {
      // A stored exercise created by a DIFFERENT teacher.
      return jsonResponse({
        id: "ex-other",
        name: "Someone else's exercise",
        task: "Fix it.",
        source: "def total(nums):\n    return 0\n",
        harness: "def run():\n    return True\n",
        solution: "def total(nums):\n    return sum(nums)\n",
        created_by: "another_teacher",
        visibility: "public",
      });
    }
    if (url === "/api/exercises/multi" && !options.method) {
      // A multi-file exercise: cannot be edited in the web app.
      return jsonResponse({
        id: "multi",
        name: "Multi",
        task: "t",
        source: "s",
        harness: "h",
        files: { "helper.py": "x" },
      });
    }
    throw new Error(`Unexpected fetch request: ${url}`);
  };

  const context = vm.createContext({ document, fetch, console, JSON, Object, Promise, alert: () => {}, confirm: () => true });
  vm.runInContext(frontendSource, context, { filename: "app/static/app.js" });
  return { context, elements, requests, tabs };
}

async function flushInitialLoad() {
  await new Promise((resolve) => setImmediate(resolve));
}

test("teacher generates a draft from a prompt", async () => {
  const app = makeFrontend({ passed: true, output: "PASS" });
  await app.context.login("teacher", "teacher123");
  app.elements.get("t-prompt").value = "a function that stops one element short";

  await app.context.generateDraft();

  assert.ok(app.requests.some((r) => r.url === "/api/generate"));
  assert.equal(app.elements.get("editor").value, "def total(nums):\n    return 0\n");
  assert.equal(app.elements.get("t-name").value, "Draft name");
  assert.equal(app.elements.get("t-desc").value, "Draft description");
  assert.equal(app.elements.get("task").textContent, "Fix the off-by-one defect.");
});

test("teacher uploads an edited draft to the server", async () => {
  const app = makeFrontend({ passed: true, output: "PASS" });
  await app.context.login("teacher", "teacher123");
  app.elements.get("t-prompt").value = "a function that stops one element short";
  await app.context.generateDraft();
  app.elements.get("t-name").value = "Renamed exercise";
  app.elements.get("t-desc").value = "Edited description";

  await app.context.upload();

  const request = app.requests.find(
    (r) => r.url === "/api/exercises" && r.options.method === "POST"
  );
  assert.ok(request, "upload API must be called");
  const body = JSON.parse(request.options.body);
  assert.equal(body.name, "Renamed exercise");
  assert.equal(body.description, "Edited description");
  assert.equal(body.source, "def total(nums):\n    return 0\n");
  assert.equal(body.harness, "def run():\n    return True\n");
});

test("verifies a stored exercise", async () => {
  const app = makeFrontend({ passed: true, output: "PASS: all cases passed" });
  await app.context.login("teacher", "teacher123");
  await app.context.openExercise("ex-test");
  app.elements.get("editor").value = "def total(nums):\n    return sum(nums)\n";

  await app.context.runVerify();

  const request = app.requests.find((r) => r.url === "/api/exercises/ex-test/verify");
  assert.ok(request, "verification API must be called");
  assert.equal(request.options.method, "POST");
  assert.equal(app.elements.get("result").innerHTML, "PASS: all cases passed");
  assert.ok(app.elements.get("result").classList.contains("ok"));
  assert.ok(!app.elements.get("finish").classList.contains("hidden"));
  assert.equal(app.elements.get("run-verify").disabled, false);
});

test("teacher edits an owned exercise and updates the server", async () => {
  const app = makeFrontend({ passed: true, output: "PASS" });
  await app.context.login("teacher", "teacher123");
  await app.context.openExercise("ex-test");
  // Opening an owned exercise populates the editable name/description fields.
  assert.equal(app.elements.get("t-name").value, "off-by-one");
  app.elements.get("t-name").value = "Renamed exercise";
  app.elements.get("t-desc").value = "Edited description";
  app.elements.get("editor").value = "def total(nums):\n    return 1\n";

  await app.context.updateExercise();

  const request = app.requests.find(
    (r) => r.url === "/api/exercises/ex-test" && r.options.method === "PUT"
  );
  assert.ok(request, "update API must be called");
  const body = JSON.parse(request.options.body);
  assert.equal(body.name, "Renamed exercise");
  assert.equal(body.description, "Edited description");
  assert.equal(body.source, "def total(nums):\n    return 1\n");
});

test("multi-file exercise prompts for the extension instead of the editor", async () => {
  const app = makeFrontend({ passed: true, output: "PASS" });
  await app.context.login("teacher", "teacher123");

  await app.context.openExercise("multi");

  assert.match(app.elements.get("result").textContent, /VS Code extension/);
  assert.ok(app.elements.get("result").classList.contains("fail"));
});

test("teacher creates a student group", async () => {
  const app = makeFrontend({ passed: true, output: "PASS" });
  await app.context.login("teacher", "teacher123");
  app.elements.get("grp-name").value = "Lab A";

  await app.context.createGroup();

  const request = app.requests.find(
    (r) => r.url === "/api/groups" && r.options.method === "POST"
  );
  assert.ok(request, "group-create API must be called");
  assert.equal(JSON.parse(request.options.body).name, "Lab A");
});

test("teacher provisions a student account", async () => {
  const app = makeFrontend({ passed: true, output: "PASS" });
  await app.context.login("teacher", "teacher123");
  app.elements.get("stu-username").value = "bob";
  app.elements.get("stu-password").value = "pass1234";

  await app.context.createStudent();

  const request = app.requests.find(
    (r) => r.url === "/api/students" && r.options.method === "POST"
  );
  assert.ok(request, "create-student API must be called");
  assert.equal(JSON.parse(request.options.body).username, "bob");
});

test("teacher assigns an exercise to a group", async () => {
  const app = makeFrontend({ passed: true, output: "PASS" });
  await app.context.login("teacher", "teacher123");
  app.elements.get("asn-exercise").value = "ex-test";
  app.elements.get("asn-target-type").value = "group";
  app.elements.get("asn-target").value = "7";

  await app.context.assignExercise();

  const request = app.requests.find(
    (r) => r.url === "/api/exercises/ex-test/assignments" && r.options.method === "POST"
  );
  assert.ok(request, "assign API must be called");
  const body = JSON.parse(request.options.body);
  assert.equal(body.target_type, "group");
  assert.equal(body.target, "7");
});

test("ansicolour codes in verification output are rendered as styled HTML", async () => {
  const app = makeFrontend({ passed: true, output: "" });
  const html = app.context.ansiToHtml("\x1b[31;1mFAILED\x1b[0m 2 tests, plain");
  assert.ok(html.includes("FAILED</span>"), `expected a styled span, got: ${html}`);
  assert.ok(/color:#c00/.test(html), `expected red styling, got: ${html}`);
  assert.ok(/font-weight:bold/.test(html), `expected bold styling, got: ${html}`);
  assert.ok(!html.includes("\x1b["), "ANSI escape sequences must be stripped");
  assert.ok(html.includes("2 tests, plain"));
});

test("ansiToHtml strips other CSI control sequences", async () => {
  const app = makeFrontend({ passed: true, output: "" });
  const html = app.context.ansiToHtml("a\x1b[2Kb\x1b[?25l");
  assert.ok(!html.includes("\x1b["), "CSI sequences must be removed");
  assert.ok(html.includes("ab"));
});

test("generation failure offers the draft as-is or a blank exercise", async () => {
  const failed = {
    failed: true,
    errors: ["Attempt 1: the buggy source passed every case"],
    attempts: 3,
    draft: {
      name: "Broken draft",
      task: "Fix it",
      source: "def total(nums):\n    return 0\n",
      harness: "def run():\n    return True\n",
      solution: "def total(nums):\n    return 1\n",
    },
  };
  // confirm() returns true -> keep the broken draft as-is.
  const app = makeFrontend({ passed: true, output: "" }, failed);
  await app.context.login("teacher", "teacher123");
  app.elements.get("t-prompt").value = "some prompt";
  await app.context.generateDraft();
  assert.equal(app.elements.get("editor").value, "def total(nums):\n    return 0\n");
  assert.ok(app.elements.get("t-result").textContent.includes("failed after 3 attempts"));

  // confirm() returns false -> start from a blank exercise.
  const blankApp = makeFrontend({ passed: true, output: "" }, failed);
  blankApp.context.confirm = () => false;
  await blankApp.context.login("teacher", "teacher123");
  blankApp.elements.get("t-prompt").value = "some prompt";
  await blankApp.context.generateDraft();
  assert.match(blankApp.elements.get("editor").value, /Write the program here/);
});

test("teacher can create a copy of another teacher's exercise", async () => {
  const app = makeFrontend({ passed: true, output: "" });
  await app.context.login("teacher", "teacher123");
  await app.context.openExercise("ex-other");

  // The editable fields are populated even though the exercise is not owned.
  assert.equal(app.elements.get("t-name").value, "Someone else's exercise");
  assert.equal(app.elements.get("t-visibility").value, "public");
  // Update is hidden; Create copy is shown instead.
  assert.ok(app.elements.get("t-update").classList.contains("hidden"));
  assert.ok(!app.elements.get("t-copy").classList.contains("hidden"));

  app.elements.get("t-name").value = "My copy";
  await app.context.createCopy();

  const request = app.requests.find(
    (r) => r.url === "/api/exercises" && r.options.method === "POST"
  );
  assert.ok(request, "create-copy must POST a new exercise");
  const body = JSON.parse(request.options.body);
  assert.equal(body.name, "My copy");
  assert.equal(body.source, "def total(nums):\n    return 0\n");
  assert.equal(body.solution, "def total(nums):\n    return sum(nums)\n");
});
