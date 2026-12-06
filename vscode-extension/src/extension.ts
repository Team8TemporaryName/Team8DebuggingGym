"use strict";

import * as vscode from "vscode";
import { DebuggingGymSidebar } from "./sidebar";
import { ensureUvPytestEnv } from "./exercise";

/**
 * The Debugging Gym VS Code extension.
 *
 * The primary learner/teacher surface (DEC-015) is the sidebar, which drives
 * the browse, solve, and verify flow and lists the server-stored exercises.
 * The commands keep working for users who prefer the command palette.
 */

export function activate(context: vscode.ExtensionContext): void {
  const provider = new DebuggingGymSidebar(context);
  // Set up the workspace-local uv test environment (non-blocking) so "Run
  // tests locally" has pytest ready in the workspace's own venv.
  const root = vscode.workspace.workspaceFolders?.[0]?.uri;
  if (root) void ensureUvPytestEnv(root);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      DebuggingGymSidebar.viewType,
      provider,
    ),
    vscode.commands.registerCommand("debuggingGym.refreshLibrary", async () => {
      await provider.refreshLibrary();
    }),
    vscode.commands.registerCommand("debuggingGym.verifyFix", async () => {
      await provider.verify();
    }),
    vscode.commands.registerCommand("debuggingGym.runLocal", async () => {
      await provider.runLocal();
    }),
  );
}

export function deactivate(): void {}