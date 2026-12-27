import { useMemo, useState } from "react";
import { LANES, LANE_LABEL, PRIORITIES, PRIORITY_LABEL, type TrackerItem } from "../types";

interface TableViewProps {
  items: TrackerItem[];
  onOpen: (id: string) => void;
  onChange: (item: TrackerItem) => void;
}

type SortKey = "title" | "area" | "lane" | "priority" | "dueSort" | "owner";

export function TableView({ items, onOpen, onChange }: TableViewProps) {
  const [sortKey, setSortKey] = useState<SortKey>("dueSort");
  const [dir, setDir] = useState<"asc" | "desc">("asc");

  const rows = useMemo(() => {
    return [...items].sort((a, b) => {
      const left = a[sortKey];
      const right = b[sortKey];
      return dir === "asc" ? left.localeCompare(right) : right.localeCompare(left);
    });
  }, [items, sortKey, dir]);

  const toggle = (key: SortKey) => {
    if (sortKey === key) setDir(dir === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setDir("asc");
    }
  };

  return (
    <div className="glass overflow-x-auto rounded-2xl">
      <table className="min-w-full text-left text-sm">
        <thead className="font-mono text-xs uppercase tracking-wide text-[var(--muted)]">
          <tr>
            {([
              ["title", "Title"],
              ["area", "Area"],
              ["lane", "Lane"],
              ["priority", "Priority"],
              ["dueSort", "Due"],
              ["owner", "Owner"],
            ] as Array<[SortKey, string]>).map(([key, label]) => (
              <th key={key} className="px-3 py-3">
                <button type="button" onClick={() => toggle(key)}>{label}</button>
              </th>
            ))}
            <th className="px-3 py-3">Next step</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.id} className="border-t border-[var(--border)]">
              <td className="px-3 py-2">
                <button type="button" className="text-left font-medium" onClick={() => onOpen(item.id)}>{item.title}</button>
              </td>
              <td className="px-3 py-2">{item.area}</td>
              <td className="px-3 py-2">
                <select
                  className="rounded-lg border border-[var(--border)] bg-transparent px-2 py-1"
                  value={item.lane}
                  onChange={(event) => onChange({ ...item, lane: event.target.value as TrackerItem["lane"] })}
                >
                  {LANES.map((lane) => <option key={lane} value={lane}>{LANE_LABEL[lane]}</option>)}
                </select>
              </td>
              <td className="px-3 py-2">
                <select
                  className="rounded-lg border border-[var(--border)] bg-transparent px-2 py-1"
                  value={item.priority}
                  onChange={(event) => onChange({ ...item, priority: event.target.value as TrackerItem["priority"] })}
                >
                  {PRIORITIES.map((priority) => <option key={priority} value={priority}>{PRIORITY_LABEL[priority]}</option>)}
                </select>
              </td>
              <td className="px-3 py-2 font-mono text-xs">{item.due}</td>
              <td className="px-3 py-2">{item.owner}</td>
              <td className="px-3 py-2 text-[var(--muted)]">{item.nextStep}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
