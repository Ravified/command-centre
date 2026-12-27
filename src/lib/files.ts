import type { Workspace } from "../types";
import { parseWorkspacePayload, toEnvelope } from "./schema";

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadJson(workspace: Workspace): void {
  const payload = JSON.stringify(toEnvelope(workspace), null, 2);
  downloadBlob(
    "command-centre.json",
    new Blob([payload], { type: "application/json" }),
  );
}

export async function readJsonFile(file: File): Promise<Workspace> {
  const text = await file.text();
  return parseWorkspacePayload(JSON.parse(text) as unknown);
}

export function canUseFileSystemAccess(): boolean {
  return typeof window.showOpenFilePicker === "function" && typeof window.showSaveFilePicker === "function";
}

export async function saveWorkspaceToFile(workspace: Workspace): Promise<string> {
  if (!window.showSaveFilePicker) {
    downloadJson(workspace);
    return "Saved command-centre.json to your downloads.";
  }
  const handle = await window.showSaveFilePicker({
    suggestedName: "command-centre.json",
    types: [{ description: "JSON", accept: { "application/json": [".json"] } }],
  });
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify(toEnvelope(workspace), null, 2));
  await writable.close();
  return "Saved workspace to the selected file.";
}

export async function openWorkspaceFromFile(): Promise<Workspace> {
  if (!window.showOpenFilePicker) {
    throw new Error("File picker unavailable");
  }
  const [handle] = await window.showOpenFilePicker({
    multiple: false,
    types: [{ description: "JSON", accept: { "application/json": [".json"] } }],
  });
  if (!handle) throw new Error("No file selected.");
  const file = await handle.getFile();
  return readJsonFile(file);
}
