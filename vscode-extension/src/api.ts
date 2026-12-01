"use strict";

import * as vscode from "vscode";

export interface KindMeta {
  summary: string;
}

/** A stored exercise as returned by the server (US-013, US-016). */
export interface ExerciseMeta {
  id: string;
  kind: string;
  task: string;
  generator: string;
  source: string;
  harness: string;
  name?: string;
  description?: string;
  completed?: boolean;
}

/** A row of the server exercise library with a completion marker (US-019). */
export interface LibraryItem {
  id: string;
  kind: string;
  name?: string;
  description?: string;
  completed: boolean;
}

/** The base URL of the Debugging Gym web app, from settings. */
export function baseUrl(): string {
  const config = vscode.workspace.getConfiguration("debuggingGym");
  return (config.get<string>("baseUrl") || "http://localhost:8000").replace(/\/+$/, "");
}

/**
 * The teacher session token, held in memory so the interface can be switched.
 * A learner (student) has no token and browses only (US-016).
 */
let sessionToken: string | undefined;

export function setSessionToken(token?: string): void {
  sessionToken = token;
}

export function getSessionToken(): string | undefined {
  return sessionToken;
}

/** Request headers with the teacher session attached when present. */
export function headers(extra?: Record<string, string>): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json", ...(extra || {}) };
  if (sessionToken) {
    h["x-session"] = sessionToken;
  }
  return h;
}

/** A typed fetch helper for the Debugging Gym HTTP API. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, init);
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Debugging Gym API ${res.status}: ${body || res.statusText}`);
  }
  return (await res.json()) as T;
}

/** Log in as a teacher with an access key; returns and stores the session. */
export async function teacherLogin(key: string): Promise<string> {
  const data = await api<{ session: string; role: string }>("/api/auth/teacher", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key }),
  });
  setSessionToken(data.session);
  return data.session;
}

/** The server's stored exercise library with completion markers. */
export async function listLibrary(): Promise<LibraryItem[]> {
  return api<LibraryItem[]>("/api/exercises", { headers: headers() });
}

/** Fetch a stored exercise by id, reading server state not local files. */
export async function getExercise(id: string): Promise<ExerciseMeta> {
  return api<ExerciseMeta>(`/api/exercises/${id}`, { headers: headers() });
}

/** Verify a source against the server-stored exercise harness (US-013). */
export async function verifyExercise(
  id: string,
  source: string,
): Promise<{ passed: boolean; output: string; completed?: boolean }> {
  return api(`/api/exercises/${id}/verify`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ source }),
  });
}