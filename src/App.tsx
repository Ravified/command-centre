import { useEffect, useMemo, useRef, useState } from "react";
import {
  Command,
  Download,
  FolderOpen,
  Moon,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sun,
  Upload,
} from "lucide-react";
import { AmbientBackground } from "./components/AmbientBackground";
import { AreaManager } from "./components/AreaManager";
import { CalendarView } from "./components/CalendarView";
import { CommandDeck } from "./components/CommandDeck";
import { CommandPalette, type PaletteAction } from "./components/CommandPalette";
import { DownloadModal } from "./components/DownloadModal";
import { Inspector } from "./components/Inspector";
import { KanbanBoard } from "./components/KanbanBoard";
import { TableView } from "./components/TableView";
import { Toast } from "./components/Toast";
import { blankWorkspace, DEMO_WORKSPACE } from "./data/demo";
import { celebrate } from "./lib/burst";
import { downloadCleanDesktopApp, downloadWorkspaceDesktopApp } from "./lib/desktop";
import {
  canUseFileSystemAccess,
  downloadJson,
  openWorkspaceFromFile,
  readJsonFile,
  saveWorkspaceToFile,
} from "./lib/files";
import { emptyItem } from "./lib/schema";
import { loadPrefs, loadWorkspace, savePrefs, saveWorkspace } from "./lib/storage";
import {
  ACCENTS,
  VIEW_META,
  type AccentId,
  type AreaDef,
  type AreaFilter,
  type Lane,
  type LaneFilter,
  type PriorityFilter,
  type ThemeMode,
  type TrackerItem,
  type ViewId,
  type Workspace,
} from "./types";

const ACCENT_HEX: Record<AccentId, string> = {
  emerald: "#34d399",
  cyan: "#22d3ee",
  amber: "#f5b942",
  violet: "#a78bfa",
};

export default function App() {
  const [workspace, setWorkspace] = useState<Workspace>(() => loadWorkspace());
  const [prefs, setPrefs] = useState(() => loadPrefs());
  const [query, setQuery] = useState("");
  const [areaFilter, setAreaFilter] = useState<AreaFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [laneFilter, setLaneFilter] = useState<LaneFilter>("all");
  const [inspectorId, setInspectorId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [areasOpen, setAreasOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; undo?: TrackerItem } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.dataset.accent = prefs.accent;
    savePrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    const next = { ...workspace, updatedAt: new Date().toISOString() };
    saveWorkspace(next);
  }, [workspace]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setDownloadOpen(false);
        setAreasOpen(false);
        setInspectorId(null);
      }
      if (!typing && ["1", "2", "3", "4"].includes(event.key)) {
        const view = VIEW_META[Number(event.key) - 1]?.id;
        if (view) setPrefs((current) => ({ ...current, view }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return workspace.items.filter((item) => {
      if (areaFilter !== "all" && item.area !== areaFilter) return false;
      if (priorityFilter !== "all" && item.priority !== priorityFilter) return false;
      if (laneFilter !== "all" && item.lane !== laneFilter) return false;
      if (!needle) return true;
      return `${item.title} ${item.area} ${item.owner} ${item.nextStep} ${item.notes}`.toLowerCase().includes(needle);
    });
  }, [workspace.items, query, areaFilter, priorityFilter, laneFilter]);

  const inspector = workspace.items.find((item) => item.id === inspectorId) ?? null;
  const viewIndex = VIEW_META.findIndex((view) => view.id === prefs.view);

  const updateItem = (item: TrackerItem) => {
    setWorkspace((current) => ({
      ...current,
      items: current.items.map((entry) => (entry.id === item.id ? item : entry)),
    }));
  };

  const completeItem = (id: string, point?: { x: number; y: number }) => {
    setWorkspace((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === id ? { ...item, lane: "done", due: "Done today" } : item)),
    }));
    if (point) celebrate(point.x, point.y);
    setToast({ message: "Marked done." });
  };

  const addItem = (lane: Lane = "now") => {
    const area = workspace.areas[0]?.name ?? "Product and Builds";
    const item = emptyItem(area, lane);
    setWorkspace((current) => ({ ...current, items: [item, ...current.items] }));
    setInspectorId(item.id);
  };

  const renameAreas = (areas: AreaDef[]) => {
    setWorkspace((current) => {
      const mapping = new Map(current.areas.map((area, index) => [area.name, areas[index]?.name ?? area.name]));
      return {
        ...current,
        areas,
        items: current.items.map((item) => ({ ...item, area: mapping.get(item.area) ?? item.area })),
      };
    });
  };

  const importWorkspace = async (file?: File) => {
    try {
      const next = file ? await readJsonFile(file) : await openWorkspaceFromFile();
      setWorkspace(next);
      setToast({ message: `Imported ${next.items.length} items.` });
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : "Import failed." });
    }
  };

  const paletteActions: PaletteAction[] = [
    { id: "new", label: "Add new task", hint: "N", run: () => addItem("now") },
    { id: "deck", label: "Switch to Command Deck", hint: "1", run: () => setPrefs((current) => ({ ...current, view: "deck" })) },
    { id: "board", label: "Switch to Kanban", hint: "2", run: () => setPrefs((current) => ({ ...current, view: "board" })) },
    { id: "calendar", label: "Switch to Calendar", hint: "3", run: () => setPrefs((current) => ({ ...current, view: "calendar" })) },
    { id: "table", label: "Switch to Table", hint: "4", run: () => setPrefs((current) => ({ ...current, view: "table" })) },
    { id: "export", label: "Export JSON", run: () => downloadJson(workspace) },
    { id: "desktop", label: "Download desktop app", run: () => setDownloadOpen(true) },
    { id: "theme", label: "Toggle theme", run: () => setPrefs((current) => ({ ...current, theme: current.theme === "dark" ? "light" : "dark" })) },
  ];

  return (
    <div className="relative min-h-screen">
      <AmbientBackground accent={ACCENT_HEX[prefs.accent]} />
      <div className="grain" />
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1440px] flex-col px-4 py-4 md:px-6">
        <header className="glass mb-3 rounded-3xl p-3 md:mb-4 md:p-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:flex-wrap xl:items-center xl:justify-between xl:gap-4">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--accent)_16%,transparent)]">
                <Command size={18} />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">Executive tracker</p>
                <h1 className="font-display whitespace-nowrap text-xl">Command Centre</h1>
              </div>
              <button
                type="button"
                className="ml-auto rounded-xl border border-[var(--border)] p-2"
                aria-label="Toggle theme"
                onClick={() => setPrefs((current) => ({ ...current, theme: (current.theme === "dark" ? "light" : "dark") as ThemeMode }))}
              >
                {prefs.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center xl:ml-auto xl:gap-1.5">
              <button type="button" className="whitespace-nowrap rounded-xl border border-[var(--border)] px-3 py-2 text-sm xl:px-2.5" onClick={() => setWorkspace(structuredClone(DEMO_WORKSPACE))}>
                <span className="inline-flex items-center gap-2"><RotateCcw size={14} /> Reset Demo</span>
              </button>
              <button type="button" className="whitespace-nowrap rounded-xl border border-[var(--border)] px-3 py-2 text-sm xl:px-2.5" onClick={() => setWorkspace(blankWorkspace())}>
                Start Blank
              </button>
              <button type="button" className="whitespace-nowrap rounded-xl border border-[var(--border)] px-3 py-2 text-sm xl:px-2.5" onClick={() => downloadJson(workspace)}>
                <span className="inline-flex items-center gap-2"><Save size={14} /> Export JSON</span>
              </button>
              <button type="button" className="whitespace-nowrap rounded-xl border border-[var(--border)] px-3 py-2 text-sm xl:px-2.5" onClick={() => fileInput.current?.click()}>
                <span className="inline-flex items-center gap-2"><Upload size={14} /> Import JSON</span>
              </button>
              {canUseFileSystemAccess() ? (
                <>
                  <button type="button" className="hidden whitespace-nowrap rounded-xl border border-[var(--border)] px-3 py-2 text-sm xl:px-2.5 sm:block" onClick={() => void saveWorkspaceToFile(workspace).then((message) => setToast({ message }))}>
                    Save to File
                  </button>
                  <button type="button" className="hidden whitespace-nowrap rounded-xl border border-[var(--border)] px-3 py-2 text-sm xl:px-2.5 sm:block" onClick={() => void importWorkspace()}>
                    <span className="inline-flex items-center gap-2"><FolderOpen size={14} /> Open File</span>
                  </button>
                </>
              ) : null}
              <button
                type="button"
                data-testid="download-desktop"
                className="col-span-2 whitespace-nowrap rounded-xl bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-[var(--accent-ink)] sm:col-span-1 xl:px-2.5"
                onClick={() => setDownloadOpen(true)}
              >
                <span className="inline-flex items-center gap-2"><Download size={14} /> Download Desktop App (.html)</span>
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2 md:mt-4 md:gap-3 xl:flex-row xl:items-center">
            <div className="seg glass flex-1">
              <div className="seg-indicator" style={{ transform: `translateX(${viewIndex * 100}%)` }} />
              {VIEW_META.map((view) => (
                <button
                  key={view.id}
                  type="button"
                  data-testid={`view-${view.id}`}
                  className="relative z-10 whitespace-nowrap rounded-xl px-1 py-2 text-xs max-[380px]:text-[11px] sm:px-2 sm:text-sm"
                  onClick={() => setPrefs((current) => ({ ...current, view: view.id as ViewId }))}
                >
                  <span className="md:hidden">{view.id === "deck" ? "Deck" : view.label}</span>
                  <span className="hidden md:inline">{view.label}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 md:gap-2">
              {ACCENTS.map((accent) => (
                <button
                  key={accent.id}
                  type="button"
                  className={`rounded-full border px-2.5 py-1 text-[11px] md:px-3 md:text-xs ${prefs.accent === accent.id ? "border-[var(--accent)]" : "border-[var(--border)]"}`}
                  onClick={() => setPrefs((current) => ({ ...current, accent: accent.id }))}
                >
                  {accent.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="glass mb-3 grid grid-cols-2 gap-2 rounded-2xl p-2.5 md:mb-4 md:p-3 lg:flex lg:flex-row lg:items-center lg:gap-3">
          <label className="col-span-2 flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2">
            <Search size={16} className="text-[var(--muted)]" />
            <input
              className="w-full bg-transparent outline-none"
              placeholder="Search tasks"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <select className="min-w-0 rounded-xl border border-[var(--border)] bg-transparent px-2 py-2 text-sm md:px-3" value={areaFilter} onChange={(event) => setAreaFilter(event.target.value)}>
            <option value="all">All areas ({workspace.items.length})</option>
            {workspace.areas.map((area) => (
              <option key={area.name} value={area.name}>
                {area.name} ({workspace.items.filter((item) => item.area === area.name).length})
              </option>
            ))}
          </select>
          <select className="min-w-0 rounded-xl border border-[var(--border)] bg-transparent px-2 py-2 text-sm md:px-3" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value as PriorityFilter)}>
            <option value="all">All priorities</option>
            <option value="urgent">Urgent ({workspace.items.filter((item) => item.priority === "urgent").length})</option>
            <option value="high">High ({workspace.items.filter((item) => item.priority === "high").length})</option>
            <option value="normal">Normal ({workspace.items.filter((item) => item.priority === "normal").length})</option>
          </select>
          <select className="min-w-0 rounded-xl border border-[var(--border)] bg-transparent px-2 py-2 text-sm md:px-3" value={laneFilter} onChange={(event) => setLaneFilter(event.target.value as LaneFilter)}>
            <option value="all">All lanes</option>
            <option value="now">Now ({workspace.items.filter((item) => item.lane === "now").length})</option>
            <option value="waiting">Waiting ({workspace.items.filter((item) => item.lane === "waiting").length})</option>
            <option value="next">Up Next ({workspace.items.filter((item) => item.lane === "next").length})</option>
            <option value="done">Done ({workspace.items.filter((item) => item.lane === "done").length})</option>
          </select>
          <button type="button" className="whitespace-nowrap rounded-xl border border-[var(--border)] px-3 py-2 text-sm xl:px-2.5" onClick={() => setAreasOpen(true)}>
            Areas
          </button>
          <button type="button" data-testid="add-task" className="whitespace-nowrap rounded-xl bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-[var(--accent-ink)]" onClick={() => addItem("now")}>
            <span className="inline-flex items-center gap-2"><Plus size={14} /> New task</span>
          </button>
        </div>

        <main className="flex-1 pb-10">
          {prefs.view === "deck" ? (
            <CommandDeck workspace={workspace} items={filtered} onWorkspace={setWorkspace} onOpen={setInspectorId} onComplete={completeItem} />
          ) : null}
          {prefs.view === "board" ? (
            <KanbanBoard
              items={filtered}
              onOpen={setInspectorId}
              onMove={(id, lane) => {
                const item = workspace.items.find((entry) => entry.id === id);
                if (!item) return;
                updateItem({ ...item, lane });
                if (lane === "done") celebrate(window.innerWidth / 2, window.innerHeight / 2);
              }}
              onQuickAdd={addItem}
            />
          ) : null}
          {prefs.view === "calendar" ? <CalendarView items={filtered} onOpen={setInspectorId} /> : null}
          {prefs.view === "table" ? <TableView items={filtered} onOpen={setInspectorId} onChange={updateItem} /> : null}
        </main>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-[var(--border)] px-1 pb-2 pt-4 text-xs text-[var(--muted)] sm:flex-row" data-testid="site-footer">
          <span>Command Centre. Runs offline, your data stays on your device.</span>
          <a
            href="https://jetblok.com.au"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text)]"
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            Built by <span className="font-semibold text-[var(--text)]">JetBlok Studio</span>
          </a>
        </footer>
      </div>

      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void importWorkspace(file);
          event.target.value = "";
        }}
      />

      {inspector ? (
        <Inspector
          item={inspector}
          areas={workspace.areas}
          onChange={updateItem}
          onClose={() => setInspectorId(null)}
          onDelete={() => {
            setWorkspace((current) => ({ ...current, items: current.items.filter((item) => item.id !== inspector.id) }));
            setInspectorId(null);
            setToast({ message: "Task deleted.", undo: inspector });
          }}
        />
      ) : null}

      {paletteOpen ? (
        <CommandPalette
          items={workspace.items}
          actions={paletteActions}
          onOpenItem={setInspectorId}
          onClose={() => setPaletteOpen(false)}
          onSwitchView={(view) => setPrefs((current) => ({ ...current, view }))}
        />
      ) : null}

      {downloadOpen ? (
        <DownloadModal
          onClose={() => setDownloadOpen(false)}
          onClean={() => {
            void downloadCleanDesktopApp()
              .then(() => setToast({ message: "Downloaded the clean desktop template." }))
              .catch((error: unknown) => setToast({ message: error instanceof Error ? error.message : "Download failed." }));
          }}
          onWorkspace={() => {
            void downloadWorkspaceDesktopApp(workspace)
              .then(() => setToast({ message: "Downloaded your workspace as a standalone HTML file." }))
              .catch((error: unknown) => setToast({ message: error instanceof Error ? error.message : "Download failed." }));
          }}
        />
      ) : null}

      {areasOpen ? <AreaManager areas={workspace.areas} onChange={renameAreas} onClose={() => setAreasOpen(false)} /> : null}

      {toast ? (
        <Toast
          message={toast.message}
          actionLabel={toast.undo ? "Undo" : undefined}
          onAction={
            toast.undo
              ? () => {
                  const restored = toast.undo;
                  if (!restored) return;
                  setWorkspace((current) => ({ ...current, items: [restored, ...current.items] }));
                  setToast(null);
                }
              : undefined
          }
          onDismiss={() => setToast(null)}
        />
      ) : null}
    </div>
  );
}
