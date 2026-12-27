export function todaySort(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDueLabel(dueSort: string, now = new Date()): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueSort)) return dueSort || "No date";
  const today = todaySort(now);
  if (dueSort === today) return "Today";
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (dueSort === todaySort(tomorrow)) return "Tomorrow";
  const date = new Date(`${dueSort}T00:00:00`);
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}

export function isOverdue(dueSort: string, lane: string, now = new Date()): boolean {
  if (lane === "done") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueSort)) return false;
  return dueSort < todaySort(now);
}

export function monthMatrix(year: number, month: number): Array<Array<string | null>> {
  const first = new Date(year, month, 1);
  const startPad = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: Array<string | null> = [];
  for (let i = 0; i < startPad; i += 1) cells.push(null);
  for (let day = 1; day <= days; day += 1) {
    const stamp = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    cells.push(stamp);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const rows: Array<Array<string | null>> = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

export function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}
