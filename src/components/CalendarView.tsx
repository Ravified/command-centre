import { useMemo, useState } from "react";
import { monthLabel, monthMatrix, todaySort } from "../lib/dates";
import type { TrackerItem } from "../types";

interface CalendarViewProps {
  items: TrackerItem[];
  onOpen: (id: string) => void;
}

const PRIORITY_DOT: Record<TrackerItem["priority"], string> = {
  urgent: "#fb7185",
  high: "#f5b942",
  normal: "var(--accent)",
};

export function CalendarView({ items, onOpen }: CalendarViewProps) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selected, setSelected] = useState(todaySort(now));
  const matrix = useMemo(() => monthMatrix(year, month), [year, month]);
  const overdue = items.filter((item) => item.lane !== "done" && item.dueSort < todaySort());
  const agenda = items.filter((item) => item.dueSort === selected);

  const shift = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
      <section className="glass rounded-2xl p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl">{monthLabel(year, month)}</h2>
          <div className="flex items-center gap-2">
            {overdue.length > 0 ? (
              <span className="rounded-full bg-rose-500/15 px-2 py-1 font-mono text-xs text-rose-300">{overdue.length} overdue</span>
            ) : null}
            <button type="button" className="rounded-lg border border-[var(--border)] px-2 py-1" onClick={() => shift(-1)}>Prev</button>
            <button type="button" className="rounded-lg border border-[var(--border)] px-2 py-1" onClick={() => shift(1)}>Next</button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center font-mono text-xs text-[var(--muted)]">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <div key={day}>{day}</div>)}
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1">
          {matrix.flat().map((stamp, index) => {
            const dayItems = stamp ? items.filter((item) => item.dueSort === stamp) : [];
            return (
              <button
                key={`${stamp ?? "empty"}-${index}`}
                type="button"
                disabled={!stamp}
                onClick={() => stamp && setSelected(stamp)}
                className={`min-h-16 rounded-xl border p-1 text-left ${selected === stamp ? "border-[var(--accent)]" : "border-[var(--border)]"} ${stamp ? "" : "opacity-30"}`}
              >
                <span className="font-mono text-xs">{stamp ? Number(stamp.slice(-2)) : ""}</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {dayItems.slice(0, 4).map((item) => (
                    <span key={item.id} className="h-1.5 w-1.5 rounded-full" style={{ background: PRIORITY_DOT[item.priority] }} />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>
      <aside className="glass rounded-2xl p-4">
        <h3 className="font-display text-lg">Agenda · {selected}</h3>
        <div className="mt-3 space-y-2">
          {agenda.length === 0 ? <p className="text-sm text-[var(--muted)]">No tasks due this day.</p> : null}
          {agenda.map((item) => (
            <button key={item.id} type="button" className="w-full rounded-xl border border-[var(--border)] p-3 text-left" onClick={() => onOpen(item.id)}>
              <p className="font-medium">{item.title}</p>
              <p className="font-mono text-xs text-[var(--muted)]">{item.priority} · {item.lane}</p>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
