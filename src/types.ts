export type Lane = "now" | "waiting" | "next" | "done";
export type Priority = "urgent" | "high" | "normal";
export type ViewId = "deck" | "board" | "calendar" | "table";
export type ThemeMode = "dark" | "light";
export type AccentId = "emerald" | "cyan" | "amber" | "violet";
export type LaneFilter = "all" | Lane;
export type AreaFilter = "all" | string;
export type PriorityFilter = "all" | Priority;

export interface TrackerItem {
  id: string;
  title: string;
  area: string;
  lane: Lane;
  priority: Priority;
  due: string;
  dueSort: string;
  owner: string;
  nextStep: string;
  notes: string;
  linkLabel?: string;
  linkUrl?: string;
}

export interface AreaDef {
  name: string;
  color: string;
}

export interface Workspace {
  workspaceName: string;
  subtitle: string;
  updatedAt: string;
  areas: AreaDef[];
  items: TrackerItem[];
}

export interface WorkspaceEnvelope {
  workspaceName: string;
  updatedAt: string;
  areas: Array<string | AreaDef>;
  items: TrackerItem[];
  subtitle?: string;
}

export const LANES: Lane[] = ["now", "waiting", "next", "done"];
export const PRIORITIES: Priority[] = ["urgent", "high", "normal"];

export const LANE_LABEL: Record<Lane, string> = {
  now: "Now",
  waiting: "Waiting",
  next: "Up Next",
  done: "Done",
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  urgent: "Urgent",
  high: "High",
  normal: "Normal",
};

export const VIEW_META: Array<{ id: ViewId; label: string; key: string }> = [
  { id: "deck", label: "Command Deck", key: "1" },
  { id: "board", label: "Kanban", key: "2" },
  { id: "calendar", label: "Calendar", key: "3" },
  { id: "table", label: "Table", key: "4" },
];

export const ACCENTS: Array<{ id: AccentId; label: string }> = [
  { id: "emerald", label: "Emerald Telemetry" },
  { id: "cyan", label: "Electric Cyan" },
  { id: "amber", label: "Amber Signal" },
  { id: "violet", label: "Violet Pulse" },
];

export const AREA_PALETTE = [
  "#34D399",
  "#22D3EE",
  "#F5B942",
  "#A78BFA",
  "#FB7185",
  "#60A5FA",
  "#F472B6",
  "#4ADE80",
];
