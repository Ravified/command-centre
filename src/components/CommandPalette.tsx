import { useMemo, useState } from "react";
import type { TrackerItem, ViewId } from "../types";

export interface PaletteAction {
  id: string;
  label: string;
  hint?: string;
  run: () => void;
}

interface CommandPaletteProps {
  items: TrackerItem[];
  actions: PaletteAction[];
  onOpenItem: (id: string) => void;
  onClose: () => void;
  onSwitchView: (view: ViewId) => void;
}

export function CommandPalette({ items, actions, onOpenItem, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items
      .filter((item) =>
        !needle ||
        `${item.title} ${item.area} ${item.owner} ${item.nextStep} ${item.notes}`.toLowerCase().includes(needle),
      )
      .slice(0, 8);
  }, [items, query]);
  const filteredActions = actions.filter((action) =>
    action.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div
        className="glass-strong w-full max-w-xl overflow-hidden rounded-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-label="Command palette"
      >
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search tasks, switch views, export…"
          className="w-full border-b border-[var(--border)] bg-transparent px-4 py-4 outline-none"
        />
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {filteredActions.map((action) => (
            <button
              key={action.id}
              type="button"
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/5"
              onClick={() => {
                action.run();
                onClose();
              }}
            >
              <span>{action.label}</span>
              {action.hint ? <span className="font-mono text-xs text-[var(--muted)]">{action.hint}</span> : null}
            </button>
          ))}
          {filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="flex w-full flex-col rounded-xl px-3 py-2 text-left hover:bg-white/5"
              onClick={() => {
                onOpenItem(item.id);
                onClose();
              }}
            >
              <span>{item.title}</span>
              <span className="font-mono text-xs text-[var(--muted)]">{item.area} · {item.lane}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
