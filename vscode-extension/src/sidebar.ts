"use strict";

import * as vscode from "vscode";
import {
  api,
  ExerciseMeta,
  getExercise,
  headers,
  LibraryItem,
  listLibrary,
  teacherLogin,
  verifyExercise,
} from "./api";
import {
  createExerciseFolder,
  openExerciseFolder,
  runHarnessLocally,
} from "./exercise";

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
    <button id="login" class="secondary" style="flex:0; width:auto">Teacher login</button>
  </div>
  <div id="loginBox" class="section hidden">
    <input id="key" type="password" placeholder="Teacher access key">
    <button id="loginGo">Log in</button>
  </div>
  <div id="teacherPanel" class="section hidden">
    <h3>Teacher — create an exercise</h3>
    <label for="prompt">Prompt</label>
    <textarea id="prompt" rows="2" placeholder="e.g. a function that stops one element short"></textarea>
    <label for="name">Name</label>
    <input id="name" placeholder="e.g. Off-by-one in total">
    <label for="desc">Description</label>
    <input id="desc" placeholder="Short description shown to students">
    <button id="generate">Generate and store</button>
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
    const loginBtn = document.getElementById('login');
    const loginBox = document.getElementById('loginBox');

    function setStatus(text) { statusEl.textContent = text; }

    document.getElementById('login').onclick = () =>
      loginBox.classList.toggle('hidden');
    document.getElementById('loginGo').onclick = () =>
      vscode.postMessage({ command: 'teacherLogin', key: document.getElementById('key').value });
    document.getElementById('generate').onclick = () =>
      vscode.postMessage({ command: 'teacherGenerate',
        prompt: document.getElementById('prompt').value,
        name: document.getElementById('name').value,
        description: document.getElementById('desc').value });
    document.getElementById('verify').onclick = () =>
      vscode.postMessage({ command: 'verify' });
    document.getElementById('runLocal').onclick = () =>
      vscode.postMessage({ command: 'runLocal' });
    document.getElementById('refresh').onclick = () =>
      vscode.postMessage({ command: 'refresh' });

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
      } else if (msg.command === 'role') {
        document.getElementById('role-label').textContent = msg.role === 'teacher' ? 'Teacher view' : 'Student view';
        document.getElementById('teacherPanel').classList.toggle('hidden', msg.role !== 'teacher');
        loginBtn.style.display = msg.role === 'teacher' ? 'none' : 'block';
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
    key?: string;
    prompt?: string;
    name?: string;
    description?: string;
    id?: string;
  }): Promise<void> {
    switch (msg.command) {
      case "teacherLogin":
        await this.login(msg.key || "");
        break;
      case "teacherGenerate":
        await this.teacherGenerate(msg.prompt || "", msg.name || "", msg.description || "");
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
      case "open":
        if (msg.id) {
          await this.open(msg.id);
        }
        break;
    }
  }

  private async login(key: string): Promise<void> {
    try {
      await teacherLogin(key);
      this.post({ command: "role", role: "teacher" });
      this.post({ command: "status", text: "Logged in as teacher." });
      await this.refreshLibrary();
    } catch (e) {
      this.post({ command: "status", text: `Login failed: ${String(e)}` });
    }
  }

  private async teacherGenerate(prompt: string, name: string, description: string): Promise<void> {
    if (!prompt || !name) {
      this.post({ command: "status", text: "A prompt and a name are required." });
      return;
    }
    try {
      await api<{ id: string }>("/api/exercises/teacher", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ prompt, name, description }),
      });
      this.post({ command: "status", text: `Stored exercise "${name}".` });
      await this.refreshLibrary();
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
    } catch (e) {
      this.post({ command: "status", text: `Error: ${String(e)}` });
    }
  }

  async verify(): Promise<void> {
    if (!this.current) {
      this.post({ command: "status", text: "Open an exercise first." });
      return;
    }
    try {
      const source = await this.readActiveSource();
      this.post({ command: "status", text: "Running the harness…" });
      const result = await verifyExercise(this.current.id, source);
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