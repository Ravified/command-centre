import { useState } from "react";
import { AREA_PALETTE, type AreaDef } from "../types";

interface AreaManagerProps {
  areas: AreaDef[];
  onChange: (areas: AreaDef[]) => void;
  onClose: () => void;
}

export function AreaManager({ areas, onChange, onClose }: AreaManagerProps) {
  const [name, setName] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-sm" onClick={onClose}>
      <div className="glass-strong w-full max-w-lg rounded-3xl p-6" onClick={(event) => event.stopPropagation()}>
        <h2 className="font-display mb-4 text-2xl">Customize areas</h2>
        <div className="space-y-3">
          {areas.map((area, index) => (
            <div key={`${area.name}-${index}`} className="flex items-center gap-2">
              <input
                type="color"
                value={area.color}
                onChange={(event) => {
                  const next = areas.map((entry, i) => i === index ? { ...entry, color: event.target.value } : entry);
                  onChange(next);
                }}
                aria-label={`Recolor ${area.name}`}
              />
              <input
                className="flex-1 rounded-xl border border-[var(--border)] bg-transparent px-3 py-2"
                value={area.name}
                onChange={(event) => {
                  const next = areas.map((entry, i) => i === index ? { ...entry, name: event.target.value } : entry);
                  onChange(next);
                }}
              />
            </div>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <input
            className="flex-1 rounded-xl border border-[var(--border)] bg-transparent px-3 py-2"
            placeholder="New area name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <button
            type="button"
            className="rounded-xl bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-[var(--accent-ink)]"
            onClick={() => {
              const trimmed = name.trim();
              if (!trimmed) return;
              onChange([...areas, { name: trimmed, color: AREA_PALETTE[areas.length % AREA_PALETTE.length] ?? "#34D399" }]);
              setName("");
            }}
          >
            Add area
          </button>
        </div>
        <button type="button" className="mt-4 text-sm text-[var(--muted)]" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
