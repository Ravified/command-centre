import type { Workspace } from "../types";
import { toEnvelope } from "./schema";
import { downloadBlob } from "./files";

const SEED_PATTERN = /window\.__CC_SEED__\s*=\s*[\s\S]*?;/;

function escapeSeed(workspace: Workspace): string {
  return JSON.stringify(toEnvelope(workspace)).replace(/</g, "\\u003c");
}

export function injectWorkspace(html: string, workspace: Workspace | null): string {
  const seed = workspace ? escapeSeed(workspace) : "null";
  if (SEED_PATTERN.test(html)) {
    return html.replace(SEED_PATTERN, `window.__CC_SEED__=${seed};`);
  }
  return html.replace(
    "</head>",
    `<script id="cc-seed">window.__CC_SEED__=${seed};</script></head>`,
  );
}

async function fetchDesktopTemplate(): Promise<string | null> {
  if (window.location.protocol === "file:") return null;
  const candidates = [
    "./downloads/command-centre-desktop.html",
    "./command-centre-desktop.html",
  ];
  for (const path of candidates) {
    try {
      const response = await fetch(path);
      if (response.ok) return await response.text();
    } catch {
      // Missing asset — try the next candidate
    }
  }
  return null;
}

export async function loadDesktopTemplate(): Promise<string> {
  const fetched = await fetchDesktopTemplate();
  if (fetched && fetched.includes("<html")) return fetched;
  const current = `<!doctype html>\n${document.documentElement.outerHTML}`;
  if (current.includes("<script") && current.includes("root")) {
    return injectWorkspace(current, null);
  }
  throw new Error("Desktop template is unavailable. Build the app, then try again.");
}

export async function downloadCleanDesktopApp(): Promise<void> {
  const html = injectWorkspace(await loadDesktopTemplate(), null);
  downloadBlob(
    "command-centre-desktop.html",
    new Blob([html], { type: "text/html" }),
  );
}

export async function downloadWorkspaceDesktopApp(workspace: Workspace): Promise<void> {
  const html = injectWorkspace(await loadDesktopTemplate(), workspace);
  const slug = workspace.workspaceName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  downloadBlob(
    `${slug || "command-centre"}-desktop.html`,
    new Blob([html], { type: "text/html" }),
  );
}
