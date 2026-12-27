import { X } from "lucide-react";
import { LANES, LANE_LABEL, PRIORITIES, PRIORITY_LABEL, type AreaDef, type TrackerItem } from "../types";

interface InspectorProps {
  item: TrackerItem;
  areas: AreaDef[];
  onChange: (item: TrackerItem) => void;
  onClose: () => void;
  onDelete: () => void;
}

export function Inspector({ item, areas, onChange, onClose, onDelete }: InspectorProps) {
  const field = "mt-1 w-full rounded-xl border border-[var(--border)] bg-transparent px-3 py-2 outline-none focus:border-[var(--accent)]";

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <aside
        className="drawer-enter glass-strong flex h-full w-full max-w-md flex-col overflow-y-auto p-5"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-label="Task inspector"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Inspector</p>
            <h2 className="font-display text-2xl">Edit task</h2>
          </div>
          <button type="button" className="rounded-xl p-2 hover:bg-white/5" onClick={onClose} aria-label="Close inspector">
            <X size={18} />
          </button>
        </div>

        <label className="mb-3 block text-sm text-[var(--muted)]">
          Title
          <input className={field} value={item.title} onChange={(event) => onChange({ ...item, title: event.target.value })} />
        </label>

        <div className="mb-3 grid grid-cols-2 gap-3">
          <label className="block text-sm text-[var(--muted)]">
            Area
            <select className={field} value={item.area} onChange={(event) => onChange({ ...item, area: event.target.value })}>
              {areas.map((area) => (
                <option key={area.name} value={area.name}>{area.name}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-[var(--muted)]">
            Lane
            <select className={field} value={item.lane} onChange={(event) => onChange({ ...item, lane: event.target.value as TrackerItem["lane"] })}>
              {LANES.map((lane) => (
                <option key={lane} value={lane}>{LANE_LABEL[lane]}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="mb-3 grid grid-cols-2 gap-3">
          <label className="block text-sm text-[var(--muted)]">
            Priority
            <select className={field} value={item.priority} onChange={(event) => onChange({ ...item, priority: event.target.value as TrackerItem["priority"] })}>
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>{PRIORITY_LABEL[priority]}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-[var(--muted)]">
            Due date
            <input
              className={field}
              type="date"
              value={item.dueSort}
              onChange={(event) => onChange({ ...item, dueSort: event.target.value, due: event.target.value })}
            />
          </label>
        </div>

        <label className="mb-3 block text-sm text-[var(--muted)]">
          Due label
          <input className={field} value={item.due} onChange={(event) => onChange({ ...item, due: event.target.value })} />
        </label>
        <label className="mb-3 block text-sm text-[var(--muted)]">
          Owner
          <input className={field} value={item.owner} onChange={(event) => onChange({ ...item, owner: event.target.value })} />
        </label>
        <label className="mb-3 block text-sm text-[var(--muted)]">
          Next step
          <textarea className={`${field} min-h-20`} value={item.nextStep} onChange={(event) => onChange({ ...item, nextStep: event.target.value })} />
        </label>
        <label className="mb-3 block text-sm text-[var(--muted)]">
          Notes
          <textarea className={`${field} min-h-28`} value={item.notes} onChange={(event) => onChange({ ...item, notes: event.target.value })} />
        </label>
        <label className="mb-3 block text-sm text-[var(--muted)]">
          Link label
          <input className={field} value={item.linkLabel ?? ""} onChange={(event) => onChange({ ...item, linkLabel: event.target.value || undefined })} />
        </label>
        <label className="mb-4 block text-sm text-[var(--muted)]">
          Link URL
          <input className={field} value={item.linkUrl ?? ""} onChange={(event) => onChange({ ...item, linkUrl: event.target.value || undefined })} />
        </label>

        <div className="mt-auto flex flex-wrap gap-2">
          {item.linkUrl ? (
            <a
              className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm"
              href={item.linkUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open link
            </a>
          ) : null}
          <button type="button" className="rounded-xl bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-[var(--accent-ink)]" onClick={onClose}>
            Done
          </button>
          <button type="button" className="rounded-xl border border-rose-400/40 px-3 py-2 text-sm text-rose-300" onClick={onDelete}>
            Delete
          </button>
        </div>
      </aside>
    </div>
  );
}
