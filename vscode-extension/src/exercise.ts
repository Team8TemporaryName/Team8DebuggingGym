"use strict";

import * as vscode from "vscode";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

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
 */
export async function createExerciseFolder(
  exercise: ExerciseFiles,
): Promise<vscode.Uri> {
  const root = workspaceRoot();
  const dir = vscode.Uri.joinPath(root, exercise.id);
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
  return entries
    .filter(([name, type]) => type === vscode.FileType.Directory && name.startsWith("exercise-"))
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
 * Run the exercise's pytest harness locally in a real VS Code terminal.
 *
 * Running in a terminal gives the learner the live, coloured pytest output
 * (expected vs. got and stack traces on failure) exactly as if they had typed
 * ``python -m pytest harness.py`` themselves. This is the "run the harness
 * yourself" path — the server-side hidden tests still decide the final verdict.
 */
export function runHarnessLocally(dir: vscode.Uri): void {
  const terminal = gymTerminal();
  terminal.show(true);
  terminal.sendText(`cd "${dir.fsPath}" && python -m pytest harness.py -q`);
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