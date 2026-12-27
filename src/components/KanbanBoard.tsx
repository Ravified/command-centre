import { useState } from "react";
import { MoreHorizontal, Plus } from "lucide-react";
import { isOverdue } from "../lib/dates";
import { LANES, LANE_LABEL, type Lane, type TrackerItem } from "../types";

interface KanbanBoardProps {
  items: TrackerItem[];
  onOpen: (id: string) => void;
  onMove: (id: string, lane: Lane) => void;
  onQuickAdd: (lane: Lane) => void;
}

export function KanbanBoard({ items, onOpen, onMove, onQuickAdd }: KanbanBoardProps) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);

  return (
    <div className="grid gap-3 lg:grid-cols-4">
      {LANES.map((lane) => {
        const laneItems = items.filter((item) => item.lane === lane);
        return (
          <section
            key={lane}
            className="glass min-h-72 rounded-2xl p-3"
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => {
              if (dragging) onMove(dragging, lane);
              setDragging(null);
            }}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg">{LANE_LABEL[lane]}</h2>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[var(--muted)]">{laneItems.length}</span>
                <button type="button" className="rounded-lg p-1 hover:bg-white/5" aria-label={`Add task to ${LANE_LABEL[lane]}`} onClick={() => onQuickAdd(lane)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {laneItems.map((item) => (
                <article
                  key={item.id}
                  draggable
                  onDragStart={() => setDragging(item.id)}
                  onDragEnd={() => setDragging(null)}
                  className="priority-edge spotlight glass cursor-grab rounded-xl p-3"
                  data-priority={item.priority}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button type="button" className="text-left" onClick={() => onOpen(item.id)}>
                      <p className="font-medium">{item.title}</p>
                    </button>
                    <button type="button" className="rounded-md p-1 hover:bg-white/5" aria-label={`Move ${item.title}`} onClick={() => setMenuFor(menuFor === item.id ? null : item.id)}>
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className="rounded-full border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] uppercase">{item.priority}</span>
                    <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${isOverdue(item.dueSort, item.lane) ? "border-rose-400/50 text-rose-300" : "border-[var(--border)]"}`}>{item.due}</span>
                    {item.linkLabel ? <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px]">{item.linkLabel}</span> : null}
                  </div>
                  {menuFor === item.id ? (
                    <div className="mt-2 grid grid-cols-2 gap-1">
                      {LANES.map((target) => (
                        <button
                          key={target}
                          type="button"
                          className="rounded-lg border border-[var(--border)] px-2 py-1 text-xs"
                          onClick={() => {
                            onMove(item.id, target);
                            setMenuFor(null);
                          }}
                        >
                          {LANE_LABEL[target]}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
