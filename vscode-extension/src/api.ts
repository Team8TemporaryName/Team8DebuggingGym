"use strict";

import * as vscode from "vscode";

export interface KindMeta {
  summary: string;
}

/** A stored exercise as returned by the server (US-013, US-016). */
export interface ExerciseMeta {
  id: string;
  name: string;
  task: string;
  generator: string;
  source: string;
  harness: string;
  /** Additional files (filename -> content) for multi-file exercises. */
  files?: Record<string, string>;
  description?: string;
  completed?: boolean;
  /** The correct program; only ever returned to a teacher, never a learner. */
  solution?: string;
  /** Whether progress on this exercise is tracked for the learner. */
  tracking?: boolean;
  /** The git clone URL for the teacher who owns the exercise. */
  git_clone_url?: string;
  /** The username of the teacher who created the exercise (teachers only). */
  created_by?: string;
  /** ``public`` (any student) or ``private`` (assigned only). */
  visibility?: string;
}

/**
 * The result of a generation request. Either a usable exercise, or a ``failed``
 * payload when the LLM could not package a verifiable exercise after retries
 * (the caller offers the last ``draft`` as-is or a blank exercise).
 */
export type GenerationResult =
  | ExerciseMeta
  | { failed: true; errors: string[]; attempts: number; draft: ExerciseMeta | null };

/** A row of the server exercise library with a completion marker (US-019). */
export interface LibraryItem {
  id: string;
  name: string;
  description?: string;
  completed: boolean;
  /** ``public`` (any student) or ``private`` (assigned only). */
  visibility?: string;
  /** The username of the teacher who created the exercise (teachers only). */
  created_by?: string;
  /** Local-only draft (folder on disk, not yet uploaded to the server). */
  draft?: boolean;
  /** The exercise folders this exercise belongs to (for grouping). */
  folders?: { id: number; name: string }[];
}

/** A student group with its current members (teacher management). */
export interface GroupInfo {
  id: number;
  name: string;
  created_by: string;
  members: string[];
}

/** A student account (teacher management). */
export interface StudentInfo {
  username: string;
}

/** An exercise assignment target (a group id or a student username). */
export interface AssignmentInfo {
  target_type: "group" | "student";
  target: string;
}

/** The base URL of the Debugging Gym web app, from settings. */
export function baseUrl(): string {
  const config = vscode.workspace.getConfiguration("debuggingGym");
  return (config.get<string>("baseUrl") || "http://localhost:8000").replace(/\/+$/, "");
}

/** An authenticated session as returned by the login/register endpoints. */
export interface AuthSession {
  session: string;
  role: string;
  username: string;
}

/**
 * The session token, held in memory so the interface can be switched.
 * A user with no token browses only (US-016).
 */
let sessionToken: string | undefined;

export function setSessionToken(token?: string): void {
  sessionToken = token;
}

export function getSessionToken(): string | undefined {
  return sessionToken;
}

/** Request headers with the session attached when present. */
export function headers(extra?: Record<string, string>): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json", ...(extra || {}) };
  if (sessionToken) {
    h["x-session"] = sessionToken;
  }
  return h;
}

/** A typed fetch helper for the Debugging Gym HTTP API. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("x-client-source", "extension");

  const res = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Debugging Gym API ${res.status}: ${body || res.statusText}`);
  }

  return (await res.json()) as T;
}

/** Log in with a username and password; stores the returned session. */
export async function login(username: string, password: string): Promise<AuthSession> {
  const data = await api<AuthSession>("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  setSessionToken(data.session);
  return data;
}

/** Register a new student account and log it in; stores the returned session. */
export async function register(username: string, password: string): Promise<AuthSession> {
  const data = await api<AuthSession>("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  setSessionToken(data.session);
  return data;
}

/** Log out, discarding the stored session. */
export async function logout(): Promise<void> {
  await api("/api/auth/logout", { method: "POST", headers: headers() }).catch(() => {});
  setSessionToken(undefined);
}

/** Generate a draft exercise from a prompt (teacher only); it is not stored. */
export async function generateExercise(prompt: string): Promise<GenerationResult> {
  return api<GenerationResult>("/api/generate", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ prompt }),
  });
}

/** Upload an exercise to the server exactly as it is on the teacher's machine. */
export async function uploadExercise(
  exercise: Pick<
    ExerciseMeta,
    "name" | "description" | "task" | "source" | "harness" | "files" | "solution"
  > & { visibility?: string },
): Promise<{ id: string; name: string; description?: string | null }> {
  return api("/api/exercises", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(exercise),
  });
}

/** Update a stored exercise (owner teacher only). */
export async function updateExercise(
  id: string,
  exercise: Pick<
    ExerciseMeta,
    "name" | "description" | "task" | "source" | "harness" | "files" | "solution"
  > & { visibility?: string },
): Promise<{ id: string; name: string; description?: string | null }> {
  return api(`/api/exercises/${id}`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify(exercise),
  });
}

/**
 * The server's stored exercise library with completion markers, merged from the
 * "assigned tasks" and "public tasks" views so a student sees both their
 * assigned exercises and any public ones. A teacher sees every exercise.
 */
export async function listLibrary(): Promise<LibraryItem[]> {
  const [assigned, publicEx] = await Promise.all([
    api<LibraryItem[]>("/api/exercises?view=assigned", { headers: headers() }),
    api<LibraryItem[]>("/api/exercises?view=public", { headers: headers() }),
  ]);
  const seen = new Set<string>();
  return [...assigned, ...publicEx].filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

/** The learner's assigned exercises (private, specifically assigned to them). */
export async function listAssignedExercises(): Promise<LibraryItem[]> {
  return api<LibraryItem[]>("/api/exercises?view=assigned", { headers: headers() });
}

/** The public exercises any learner can browse. */
export async function listPublicExercises(): Promise<LibraryItem[]> {
  return api<LibraryItem[]>("/api/exercises?view=public", { headers: headers() });
}

/** Fetch a stored exercise by id, reading server state not local files. */
export async function getExercise(id: string): Promise<ExerciseMeta> {
  return api<ExerciseMeta>(`/api/exercises/${id}`, { headers: headers() });
}

/** Verify a source against the server-stored exercise harness (US-013). */
export async function verifyExercise(
  id: string,
  source: string,
  files?: Record<string, string>,
): Promise<{ passed: boolean; output: string; completed?: boolean }> {
  return api(`/api/exercises/${id}/verify`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ source, files: files || {} }),
  });
}

// ---- Teacher management: groups, students, assignments (RBAC) --------------

/** List the current teacher's groups with their members. */
export async function listGroups(): Promise<GroupInfo[]> {
  return api<GroupInfo[]>("/api/groups", { headers: headers() });
}

/** Create a student group. */
export async function createGroup(name: string): Promise<GroupInfo> {
  return api<GroupInfo>("/api/groups", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ name }),
  });
}

/** Enrol a student into a group by username. */
export async function addGroupMember(groupId: number, username: string): Promise<GroupInfo> {
  return api<GroupInfo>(`/api/groups/${groupId}/members`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ username }),
  });
}

/** Record group memberships from ``email,first name,second name,group,course`` CSV text. */
export async function importStudents(
  csv: string,
): Promise<{ recorded: number; skipped: number; errors: string[] }> {
  return api("/api/students/import", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ csv }),
  });
}

/** A teacher's exercise folder: a named set of exercises assignable at once. */
export interface ExerciseFolder {
  id: number;
  name: string;
  created_by: string;
  /** The member exercise ids in the folder. */
  exercises: string[];
}

/** The current teacher's exercise folders, each with its member exercises. */
export async function listFolders(): Promise<ExerciseFolder[]> {
  return api<ExerciseFolder[]>("/api/folders", { headers: headers() });
}

/** Create an exercise folder. */
export async function createFolder(name: string): Promise<ExerciseFolder> {
  return api<ExerciseFolder>("/api/folders", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ name }),
  });
}

/** Add an exercise to a folder. */
export async function addFolderExercise(
  folderId: number,
  exerciseId: string,
): Promise<{ ok: boolean }> {
  return api(`/api/folders/${folderId}/exercises`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ exercise_id: exerciseId }),
  });
}

/** Assign every exercise in a folder to a group or student. */
export async function assignFolder(
  folderId: number,
  targetType: "group" | "student",
  target: string,
): Promise<{ ok: boolean; assigned: number }> {
  return api(`/api/folders/${folderId}/assignments`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ target_type: targetType, target }),
  });
}

/** Export an exercise's results (``username;score`` CSV) as raw text. */
export async function exportExerciseResults(exerciseId: string): Promise<string> {
  const res = await fetch(`${baseUrl()}/api/exercises/${exerciseId}/results`, {
    headers: headers(),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Debugging Gym API ${res.status}: ${body || res.statusText}`);
  }
  return res.text();
}

/** Export a folder's combined results (``username;task;score`` CSV) as raw text. */
export async function exportFolderResultsCsv(folderId: number): Promise<string> {
  const res = await fetch(`${baseUrl()}/api/folders/${folderId}/results`, {
    headers: headers(),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Debugging Gym API ${res.status}: ${body || res.statusText}`);
  }
  return res.text();
}

/** List the existing student accounts. */
export async function listStudents(): Promise<StudentInfo[]> {
  return api<StudentInfo[]>("/api/students", { headers: headers() });
}

/** Create a student account, optionally enrolling it into a group. */
export async function createStudent(
  username: string,
  password: string,
  groupId?: number,
): Promise<{ ok: boolean; username: string }> {
  const body: Record<string, unknown> = { username, password };
  if (groupId !== undefined) body.group_id = groupId;
  return api("/api/students", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body),
  });
}

/** Assign an exercise to a group (``group``) or a student (``student``). */
export async function assignExercise(
  exerciseId: string,
  targetType: "group" | "student",
  target: string,
): Promise<{ ok: boolean }> {
  return api(`/api/exercises/${exerciseId}/assignments`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ target_type: targetType, target }),
  });
}

/** The groups/students an exercise is assigned to. */
export async function listAssignments(exerciseId: string): Promise<AssignmentInfo[]> {
  return api<AssignmentInfo[]>(`/api/exercises/${exerciseId}/assignments`, {
    headers: headers(),
  });
}

// ---- Learner progress tracking (server-side git, never learner credentials) --

/** Start tracking a learner's work on an assigned exercise (creates their branch). */
export async function trackStart(
  exerciseId: string,
): Promise<{ ok: boolean; branch: string }> {
  return api(`/api/exercises/${exerciseId}/track/start`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({}),
  });
}

/** Commit the learner's current source to their branch if it changed. */
export async function trackPush(
  exerciseId: string,
  source: string,
  files?: Record<string, string>,
): Promise<{ ok: boolean; committed: boolean }> {
  return api(`/api/exercises/${exerciseId}/track/push`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ source, files: files || {} }),
  });
}

/** Whether the exercise's main branch has advanced past the learner's branch. */
export async function trackStatus(exerciseId: string): Promise<{ updated: boolean }> {
  return api(`/api/exercises/${exerciseId}/track/status`, { headers: headers() });
}

/** Rebase the learner's branch onto main; returns the merged files on success. */
export async function trackRebase(
  exerciseId: string,
): Promise<{ ok: boolean; conflicted: boolean; files: Record<string, string> }> {
  return api(`/api/exercises/${exerciseId}/track/rebase`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({}),
  });
}

/** The current main-branch files (for a manual update). */
export async function trackFiles(
  exerciseId: string,
): Promise<{ files: Record<string, string> }> {
  return api(`/api/exercises/${exerciseId}/track/files`, { headers: headers() });
}

/** The teacher's git credentials and the git server base URL. */
export interface GitCredentials {
  username: string;
  password: string;
  base_url: string;
}

export async function gitCredentials(): Promise<GitCredentials> {
  return api<GitCredentials>("/api/git/credentials", { headers: headers() });
}