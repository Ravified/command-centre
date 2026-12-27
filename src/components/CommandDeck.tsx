import { Check, Pencil } from "lucide-react";
import { AnimatedNumber } from "./AnimatedNumber";
import { CompletionRing } from "./CompletionRing";
import { SpotlightCard } from "./SpotlightCard";
import { isOverdue } from "../lib/dates";
import type { AreaDef, TrackerItem, Workspace } from "../types";

interface CommandDeckProps {
  workspace: Workspace;
  items: TrackerItem[];
  onWorkspace: (workspace: Workspace) => void;
  onOpen: (id: string) => void;
  onComplete: (id: string, point?: { x: number; y: number }) => void;
}

export function CommandDeck({ workspace, items, onWorkspace, onOpen, onComplete }: CommandDeckProps) {
  const { areas } = workspace;
  const now = items.filter((item) => item.lane === "now").length;
  const waiting = items.filter((item) => item.lane === "waiting").length;
  const next = items.filter((item) => item.lane === "next").length;
  const done = items.filter((item) => item.lane === "done").length;
  const completion = items.length === 0 ? 0 : Math.round((done / items.length) * 100);
  const radar = items
    .filter((item) => item.lane !== "done" && (item.priority === "urgent" || item.priority === "high"))
    .sort((a, b) => a.dueSort.localeCompare(b.dueSort))
    .slice(0, 5);
  const upcoming = items
    .filter((item) => item.lane !== "done")
    .sort((a, b) => a.dueSort.localeCompare(b.dueSort))
    .slice(0, 6);

  return (
    <div className="space-y-5">
      <SpotlightCard className="p-5">
        <input
          className="font-display w-full bg-transparent text-3xl outline-none md:text-4xl"
          value={workspace.workspaceName}
          onChange={(event) => onWorkspace({ ...workspace, workspaceName: event.target.value })}
          aria-label="Workspace title"
        />
        <input
          className="mt-2 w-full bg-transparent text-[var(--muted)] outline-none"
          value={workspace.subtitle}
          onChange={(event) => onWorkspace({ ...workspace, subtitle: event.target.value })}
          aria-label="Workspace subtitle"
        />
      </SpotlightCard>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Active Now" value={now} />
        <Kpi label="Waiting" value={waiting} />
        <Kpi label="Up Next" value={next} />
        <SpotlightCard className="flex items-center justify-between p-4">
          <div>
            <p className="text-sm text-[var(--muted)]">Completion</p>
            <p className="font-display text-3xl"><AnimatedNumber value={completion} />%</p>
          </div>
          <CompletionRing value={completion} />
        </SpotlightCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <SpotlightCard className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl">Focus Radar</h2>
            <span className="font-mono text-xs text-[var(--muted)]">{radar.length} priority items</span>
          </div>
          <div className="space-y-3">
            {radar.length === 0 ? <p className="text-sm text-[var(--muted)]">No urgent or high items in flight.</p> : null}
            {radar.map((item) => (
              <div key={item.id} className="priority-edge rounded-xl border border-[var(--border)] p-3" data-priority={item.priority}>
                <div className="flex items-start justify-between gap-3">
                  <button type="button" className="text-left" onClick={() => onOpen(item.id)}>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-[var(--muted)]">{item.nextStep}</p>
                  </button>
                  <div className="flex gap-1">
                    <button type="button" className="rounded-lg p-2 hover:bg-white/5" aria-label={`Complete ${item.title}`} onClick={(event) => onComplete(item.id, { x: event.clientX, y: event.clientY })}>
                      <Check size={16} />
                    </button>
                    <button type="button" className="rounded-lg p-2 hover:bg-white/5" aria-label={`Edit ${item.title}`} onClick={() => onOpen(item.id)}>
                      <Pencil size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <h2 className="font-display mb-4 text-xl">Area Health</h2>
          <div className="space-y-4">
            {areas.map((area) => (
              <AreaBar key={area.name} area={area} items={items} />
            ))}
          </div>
        </SpotlightCard>
      </div>

      <SpotlightCard className="p-5">
        <h2 className="font-display mb-4 text-xl">Upcoming Deadlines</h2>
        <div className="flex gap-3 overflow-x-auto pb-1">
          {upcoming.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpen(item.id)}
              className="min-w-52 rounded-2xl border border-[var(--border)] p-3 text-left"
            >
              <p className="font-mono text-xs text-[var(--muted)]">{item.due}</p>
              <p className="mt-1 font-medium">{item.title}</p>
              {isOverdue(item.dueSort, item.lane) ? <p className="mt-2 text-xs text-rose-300">Overdue</p> : null}
            </button>
          ))}
        </div>
      </SpotlightCard>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: number }) {
  return (
    <SpotlightCard className="p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="font-display text-3xl"><AnimatedNumber value={value} /></p>
    </SpotlightCard>
  );
}

function AreaBar({ area, items }: { area: AreaDef; items: TrackerItem[] }) {
  const scoped = items.filter((item) => item.area === area.name);
  const done = scoped.filter((item) => item.lane === "done").length;
  const pct = scoped.length === 0 ? 0 : Math.round((done / scoped.length) * 100);
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span>{area.name}</span>
        <span className="font-mono text-[var(--muted)]">{pct}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/5">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(pct, pct === 0 ? 0 : 6)}%`, background: area.color }} />
      </div>
    </div>
  );
}
