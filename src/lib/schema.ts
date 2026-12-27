import { AREA_PALETTE, LANES, PRIORITIES, type AreaDef, type Lane, type Priority, type TrackerItem, type Workspace } from "../types";
import { DEMO_WORKSPACE } from "../data/demo";

function isLane(value: unknown): value is Lane {
  return typeof value === "string" && (LANES as string[]).includes(value);
}

function isPriority(value: unknown): value is Priority {
  return typeof value === "string" && (PRIORITIES as string[]).includes(value);
}

export function isTrackerItem(value: unknown): value is TrackerItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.area === "string" &&
    isLane(item.lane) &&
    isPriority(item.priority) &&
    typeof item.due === "string" &&
    typeof item.dueSort === "string" &&
    typeof item.owner === "string" &&
    typeof item.nextStep === "string" &&
    typeof item.notes === "string" &&
    (item.linkLabel === undefined || typeof item.linkLabel === "string") &&
    (item.linkUrl === undefined || typeof item.linkUrl === "string")
  );
}

function colorForIndex(index: number): string {
  return AREA_PALETTE[index % AREA_PALETTE.length] ?? "#34D399";
}

export function normalizeAreas(raw: unknown, items: TrackerItem[]): AreaDef[] {
  const names = new Set<string>();
  const areas: AreaDef[] = [];

  if (Array.isArray(raw)) {
    raw.forEach((entry, index) => {
      if (typeof entry === "string" && entry.trim()) {
        if (!names.has(entry)) {
          names.add(entry);
          areas.push({ name: entry, color: colorForIndex(index) });
        }
        return;
      }
      if (entry && typeof entry === "object") {
        const record = entry as Record<string, unknown>;
        if (typeof record.name === "string" && record.name.trim() && !names.has(record.name)) {
          names.add(record.name);
          areas.push({
            name: record.name,
            color: typeof record.color === "string" ? record.color : colorForIndex(index),
          });
        }
      }
    });
  }

  items.forEach((item) => {
    if (!names.has(item.area)) {
      names.add(item.area);
      areas.push({ name: item.area, color: colorForIndex(areas.length) });
    }
  });

  return areas.length > 0 ? areas : DEMO_WORKSPACE.areas.map((area) => ({ ...area }));
}

export function parseWorkspacePayload(payload: unknown): Workspace {
  if (Array.isArray(payload)) {
    if (!payload.every(isTrackerItem)) {
      throw new Error("JSON array contains invalid tracker items.");
    }
    return {
      workspaceName: "Imported Command Centre",
      subtitle: "Imported from a tracker item list.",
      updatedAt: new Date().toISOString(),
      areas: normalizeAreas([], payload),
      items: payload,
    };
  }

  if (!payload || typeof payload !== "object") {
    throw new Error("JSON must be a tracker array or a workspace envelope.");
  }

  const envelope = payload as Record<string, unknown>;
  if (!Array.isArray(envelope.items) || !envelope.items.every(isTrackerItem)) {
    throw new Error("Workspace envelope is missing a valid items array.");
  }

  const items = envelope.items;
  return {
    workspaceName:
      typeof envelope.workspaceName === "string" && envelope.workspaceName.trim()
        ? envelope.workspaceName
        : "Imported Command Centre",
    subtitle:
      typeof envelope.subtitle === "string"
        ? envelope.subtitle
        : "Imported workspace.",
    updatedAt:
      typeof envelope.updatedAt === "string"
        ? envelope.updatedAt
        : new Date().toISOString(),
    areas: normalizeAreas(envelope.areas, items),
    items,
  };
}

export function toEnvelope(workspace: Workspace) {
  return {
    workspaceName: workspace.workspaceName,
    subtitle: workspace.subtitle,
    updatedAt: workspace.updatedAt,
    areas: workspace.areas,
    items: workspace.items,
  };
}

export function createId(prefix = "item"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

export function emptyItem(area: string, lane: Lane = "now"): TrackerItem {
  const dueSort = new Date().toISOString().slice(0, 10);
  return {
    id: createId(),
    title: "Untitled task",
    area,
    lane,
    priority: "normal",
    due: "Today",
    dueSort,
    owner: "",
    nextStep: "",
    notes: "",
  };
}
