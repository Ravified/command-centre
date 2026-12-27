import { DEMO_WORKSPACE } from "../data/demo";
import type { AccentId, ThemeMode, ViewId, Workspace } from "../types";
import { parseWorkspacePayload } from "./schema";

const WORKSPACE_KEY = "command-centre-workspace-v1";
const PREFS_KEY = "command-centre-prefs-v1";
const SEED_KEY = "command-centre-seed-v1";

export interface Prefs {
  theme: ThemeMode;
  accent: AccentId;
  view: ViewId;
}

export const DEFAULT_PREFS: Prefs = {
  theme: "dark",
  accent: "emerald",
  view: "deck",
};

export function loadSeedWorkspace(): Workspace | null {
  if (typeof window === "undefined") return null;
  if (window.__CC_SEED__ == null) return null;
  try {
    return parseWorkspacePayload(window.__CC_SEED__);
  } catch {
    return null;
  }
}

export function loadWorkspace(): Workspace {
  const seeded = loadSeedWorkspace();
  if (seeded) {
    const fingerprint = JSON.stringify(window.__CC_SEED__);
    const previous = localStorage.getItem(SEED_KEY);
    if (previous !== fingerprint) {
      localStorage.setItem(SEED_KEY, fingerprint);
      saveWorkspace(seeded);
      return seeded;
    }
  }
  try {
    const raw = localStorage.getItem(WORKSPACE_KEY);
    if (!raw) return structuredClone(DEMO_WORKSPACE);
    return parseWorkspacePayload(JSON.parse(raw) as unknown);
  } catch {
    return structuredClone(DEMO_WORKSPACE);
  }
}

export function saveWorkspace(workspace: Workspace): void {
  localStorage.setItem(WORKSPACE_KEY, JSON.stringify(workspace));
}

export function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    return {
      theme: parsed.theme === "light" ? "light" : "dark",
      accent:
        parsed.accent === "cyan" ||
        parsed.accent === "amber" ||
        parsed.accent === "violet"
          ? parsed.accent
          : "emerald",
      view:
        parsed.view === "board" || parsed.view === "calendar" || parsed.view === "table"
          ? parsed.view
          : "deck",
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs: Prefs): void {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}
