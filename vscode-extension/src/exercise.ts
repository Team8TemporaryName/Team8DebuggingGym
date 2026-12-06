"use strict";

import * as vscode from "vscode";
import { exec, execSync } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

/**
 * The Python interpreter to run the harness with, detected for the current OS.
 * On Windows the ``py`` launcher is preferred (it is not always on PATH), with
 * ``python``/``python3`` as fallbacks; elsewhere ``python3`` then ``python``.
 * The result is cached, so the probe only runs once.
 */
let _pythonCommand: string | null = null;
function pythonCommand(): string {
  if (_pythonCommand) return _pythonCommand;
  const candidates =
    process.platform === "win32"
      ? ["py -3", "py", "python", "python3"]
      : ["python3", "python"];
  for (const candidate of candidates) {
    try {
      execSync(`${candidate} --version`, { stdio: "ignore", windowsHide: true });
      _pythonCommand = candidate;
      return candidate;
    } catch {
      // Try the next interpreter.
    }
  }
  _pythonCommand = "python";
  return _pythonCommand;
}

const _uvEnvCache = new Map<string, string>();

async function uvAvailable(): Promise<boolean> {
  try {
    await execAsync("uv --version", { windowsHide: true });
    return true;
  } catch {
    return false;
  }
}

/**
 * Ensure a workspace-local ``uv`` virtual environment with ``pytest`` installed
 * and return its Python interpreter, or ``null`` when ``uv`` is unavailable.
 * The environment is created once per workspace and reused across runs.
 */
export async function ensureUvPytestEnv(root: vscode.Uri): Promise<string | null> {
  const key = root.fsPath;
  if (_uvEnvCache.has(key)) return _uvEnvCache.get(key)!;
  try {
    if (!(await uvAvailable())) return null;
    const venvDir = vscode.Uri.joinPath(root, ".venv");
    const pythonRel = process.platform === "win32" ? "Scripts/python.exe" : "bin/python";
    const pythonPath = vscode.Uri.joinPath(venvDir, pythonRel);
    if (!(await pathExists(venvDir))) {
      await execAsync(`uv venv "${venvDir.fsPath}"`, { windowsHide: true });
    }
    try {
      await execAsync(`"${pythonPath.fsPath}" -c "import pytest"`, { windowsHide: true });
    } catch {
      await execAsync(`uv pip install --python "${pythonPath.fsPath}" pytest`, { windowsHide: true });
    }
    _uvEnvCache.set(key, pythonPath.fsPath);
    return pythonPath.fsPath;
  } catch {
    return null;
  }
}

/**
 * Per-exercise folder management (DEC-018).
 *
 * Each exercise opens in its own folder under the workspace, containing
 * `exercise.py` (the learner edits this), `harness.py` (a pytest file the
 * learner may also edit, DEC-017), and `task.md` (the task statement). The
 * folder is git-initialized so a learner does not lose progress and can back
 * up or revert.
 */

export interface ExerciseFiles {
  source: string;
  harness: string;
  task: string;
  id: string;
  name: string;
  description?: string;
  /** Additional files (filename -> content) for multi-file exercises. */
  files?: Record<string, string>;
  /** The correct program (teacher-only; never shown to learners). */
  solution?: string;
}

/**
 * Create a per-exercise folder for ``exercise`` in the first workspace folder
 * and write its files. If the folder already exists it is left untouched (a
 * learner's in-progress work is never overwritten by default). Returns the URI.
 *
 * The folder is prefixed with the role so a teacher's copy of an exercise and a
 * student's copy never collide on the same machine (item: separate folder
 * names).
 */
export async function createExerciseFolder(
  exercise: ExerciseFiles,
  role: "teacher" | "student" = "teacher",
): Promise<vscode.Uri> {
  const root = workspaceRoot();
  const dir = vscode.Uri.joinPath(root, `${role}-${exercise.id}`);
  if (!(await pathExists(dir))) {
    await writeExerciseFiles(dir, exercise);
    const gitPath = vscode.Uri.joinPath(root, ".git");
    if (!(await pathExists(gitPath))) {
      gitInit(root);
    }
  }
  return dir;
}

/** The first workspace folder, required to store exercises. */
function workspaceRoot(): vscode.Uri {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders || folders.length === 0) {
    throw new Error("Open a workspace folder to save the exercise.");
  }
  return folders[0].uri;
}

/** (Re)write an exercise's files into an existing folder, overwriting files. */
export async function overwriteExerciseFolder(
  dir: vscode.Uri,
  exercise: ExerciseFiles,
): Promise<void> {
  await writeExerciseFiles(dir, exercise);
}

/** Delete an exercise folder from the local machine (and its history). */
export async function deleteExerciseFolder(dir: vscode.Uri): Promise<void> {
  await vscode.workspace.fs.delete(dir, { recursive: true });
}

/** Write an exercise's program, harness, solution, task, and extra files. */
async function writeExerciseFiles(dir: vscode.Uri, exercise: ExerciseFiles): Promise<void> {
  await vscode.workspace.fs.createDirectory(dir);
  await vscode.workspace.fs.writeFile(
    vscode.Uri.joinPath(dir, "exercise.py"),
    Buffer.from(exercise.source, "utf-8"),
  );
  await vscode.workspace.fs.writeFile(
    vscode.Uri.joinPath(dir, "harness.py"),
    Buffer.from(exercise.harness, "utf-8"),
  );
  // The solution is a teacher-only reference; learners never receive it.
  if (exercise.solution) {
    await vscode.workspace.fs.writeFile(
      vscode.Uri.joinPath(dir, "solution.py"),
      Buffer.from(exercise.solution, "utf-8"),
    );
  }
  await vscode.workspace.fs.writeFile(
    vscode.Uri.joinPath(dir, "task.md"),
    Buffer.from(exercise.task, "utf-8"),
  );
  // Additional files for multi-file exercises, written alongside the main
  // program so the learner can import their helper modules.
  const extraFiles = exercise.files || {};
  for (const [filename, content] of Object.entries(extraFiles)) {
    await vscode.workspace.fs.writeFile(
      vscode.Uri.joinPath(dir, filename),
      Buffer.from(content, "utf-8"),
    );
  }
  await vscode.workspace.fs.writeFile(
    vscode.Uri.joinPath(dir, "exercise.json"),
    Buffer.from(
      JSON.stringify(
        {
          id: exercise.id,
          name: exercise.name,
          description: exercise.description,
          task: exercise.task,
          files: Object.keys(extraFiles),
        },
        null,
        2,
      ),
      "utf-8",
    ),
  );

  // Dynamic recommended settings (DEC-019): enable format-on-save for Python.
  const settingsDir = vscode.Uri.joinPath(dir, ".vscode");
  await vscode.workspace.fs.createDirectory(settingsDir);
  await vscode.workspace.fs.writeFile(
    vscode.Uri.joinPath(settingsDir, "settings.json"),
    Buffer.from(
      JSON.stringify(
        {
          "editor.formatOnSave": true,
          "python.defaultInterpreterPath": "python",
        },
        null,
        2,
      ),
      "utf-8",
    ),
  );
}

/** Initialise a git repository in the exercise folder, if git is available. */
async function gitInit(dir: vscode.Uri): Promise<void> {
  try {
    const local = dir.fsPath;
    await execAsync("git init -q", { cwd: local });
    await execAsync('git add -A && git -c user.name="Debugging Gym" -c user.email="gym@localhost" commit -qm "Initial exercise"', {
      cwd: local,
    });
  } catch {
    // git may be unavailable; the exercise still works without versioning.
  }
}

async function pathExists(path: vscode.Uri): Promise<boolean> {
  var dirExists = false;
  try {
    await vscode.workspace.fs.stat(path);
    dirExists = true;
  } catch { };
  return dirExists;
}

/** The folders of saved exercises under ``root``, as {name, uri} pairs. */
export async function listExerciseFolders(root: vscode.Uri): Promise<{ name: string; uri: vscode.Uri }[]> {
  const entries = await vscode.workspace.fs.readDirectory(root);
  // Exercise folders are named ``<role>-<exercise id>`` (e.g. ``teacher-ex-...``
  // or ``student-exercise-<draft>``); the caller decides which are drafts.
  return entries
    .filter(
      ([name, type]) =>
        type === vscode.FileType.Directory && /^(teacher|student)-(ex-|exercise-)/.test(name),
    )
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name]) => ({ name, uri: vscode.Uri.joinPath(root, name) }));
}

/** A saved exercise loaded from its folder on disk. */
export interface SavedExercise {
  name: string;
  description: string;
  uri: vscode.Uri;
  source: string;
  harness: string;
  task: string;
  id: string;
  /** Additional files (filename -> content) read from the folder. */
  files: Record<string, string>;
  /** The correct program, read from solution.py when present. */
  solution: string;
}

/** Load the program, harness, task, and metadata from an exercise folder. */
export async function loadExerciseFolder(dir: vscode.Uri): Promise<SavedExercise> {
  const read = async (file: string): Promise<string> => {
    try {
      const data = await vscode.workspace.fs.readFile(vscode.Uri.joinPath(dir, file));
      return Buffer.from(data).toString("utf-8");
    } catch {
      return "";
    }
  };
  const folderName = dir.path.split("/").pop() || dir.fsPath.split(/[\\/]/).pop() || "";
  let meta: { id?: string; name?: string; description?: string; task?: string; files?: string[] } = {};
  const rawMeta = await read("exercise.json");
  if (rawMeta) {
    try {
      meta = JSON.parse(rawMeta);
    } catch {
      meta = {};
    }
  }
  const match = folderName.match(/^exercise-(.+)-([a-f0-9]{6})$/);
  const id = meta.id || (match ? `ex-${match[2]}` : folderName);
  const name = meta.name || id;
  const description = meta.description || "";
  const task = meta.task || (await read("task.md"));
  // Read each additional file's current content from disk.
  const files: Record<string, string> = {};
  for (const filename of meta.files || []) {
    files[filename] = await read(filename);
  }
  return {
    name,
    description,
    uri: dir,
    source: await read("exercise.py"),
    harness: await read("harness.py"),
    task,
    id,
    files,
    solution: await read("solution.py"),
  };
}

/** Update the persisted server id in a folder's ``exercise.json`` (after a draft is uploaded). */
export async function setExerciseFolderId(dir: vscode.Uri, id: string): Promise<void> {
  const metaUri = vscode.Uri.joinPath(dir, "exercise.json");
  let meta: Record<string, unknown> = {};
  try {
    const data = await vscode.workspace.fs.readFile(metaUri);
    meta = JSON.parse(Buffer.from(data).toString("utf-8"));
  } catch {
    meta = {};
  }
  meta.id = id;
  await vscode.workspace.fs.writeFile(metaUri, Buffer.from(JSON.stringify(meta, null, 2), "utf-8"));
}

/** Open the exercise folder's files for editing. */
export async function openExerciseFolder(dir: vscode.Uri): Promise<void> {
  const doc = await vscode.workspace.openTextDocument(vscode.Uri.joinPath(dir, "exercise.py"));
  await vscode.window.showTextDocument(doc, { preview: false });
}

/** ``exercise.py`` -> ``exercise.old.py`` (insert ``.old`` before the extension). */
export function insertOldSuffix(filename: string): string {
  const dot = filename.lastIndexOf(".");
  if (dot <= 0) return `${filename}.old`;
  return `${filename.slice(0, dot)}.old${filename.slice(dot)}`;
}

/**
 * Apply an exercise update to a folder. When ``saveOld`` is set, each existing
 * file is first saved under an ``.old`` name so the learner can manually carry
 * their changes over; otherwise the files are replaced in place.
 */
export async function applyExerciseUpdate(
  dir: vscode.Uri,
  files: Record<string, string>,
  saveOld: boolean,
): Promise<void> {
  for (const [name, content] of Object.entries(files)) {
    const target = vscode.Uri.joinPath(dir, name);
    if (saveOld) {
      try {
        await vscode.workspace.fs.rename(
          target,
          vscode.Uri.joinPath(dir, insertOldSuffix(name)),
          { overwrite: true },
        );
      } catch {
        // No existing file to preserve.
      }
    }
    await vscode.workspace.fs.writeFile(target, Buffer.from(content, "utf-8"));
  }
}

/**
 * Run the exercise's pytest harness locally and return the verdict plus output.
 *
 * Used by the "Run tests locally" action. The learner still sees the raw pytest
 * output in the shared "Debugging Gym" terminal, but the extension also learns
 * whether the harness passed so it can prompt them to verify remotely.
 */
export async function runLocalTests(
  dir: vscode.Uri,
): Promise<{ passed: boolean; output: string }> {
  // Prefer a workspace-local uv environment with pytest installed; fall back to
  // the system Python if uv is unavailable or there is no workspace folder.
  let interpreter: string | null = null;
  const root = vscode.workspace.workspaceFolders?.[0]?.uri;
  if (root) interpreter = await ensureUvPytestEnv(root);
  const cmd = interpreter
    ? `"${interpreter}" -m pytest harness.py -q --color=yes`
    : `${pythonCommand()} -m pytest harness.py -q --color=yes`;
  try {
    // ``cwd`` makes this cross-platform (no ``cd ... &&`` chain, which breaks
    // on some Windows shells).
    const { stdout, stderr } = await execAsync(cmd, {
      cwd: dir.fsPath,
      windowsHide: true,
    });
    const output = (stdout || stderr).trim();
    return { passed: true, output: output || "All tests passed." };
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string; message?: string };
    const output = [err.stdout, err.stderr].filter(Boolean).join("\n").trim();
    return { passed: false, output: output || err.message || "Tests failed." };
  }
}

/**
 * A shared "Debugging Gym" terminal, reusing an existing one if it is already
 * open rather than spawning a new tab each time.
 */
export function gymTerminal(cwd?: vscode.Uri): vscode.Terminal {
  const existing = vscode.window.terminals.find((t) => t.name.startsWith("Debugging Gym"));
  if (existing) return existing;
  return vscode.window.createTerminal({ name: "Debugging Gym", cwd: cwd && cwd.fsPath });
}