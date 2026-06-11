export type EntryType = "Wasooli" | "Adagi";

export interface Entry {
  id: string;
  name: string;
  amount: number;
  type: EntryType;
  date: string; // YYYY-MM-DD
  details?: string;
  createdAt: number;
}

const KEY = "roznamcha.entries";

function read(): Entry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Entry[]) : [];
  } catch {
    return [];
  }
}

function write(entries: Entry[]) {
  window.localStorage.setItem(KEY, JSON.stringify(entries));
}

export function getAll(): Entry[] {
  return read();
}

export function addEntry(input: Omit<Entry, "id" | "createdAt">): Entry {
  const entry: Entry = {
    ...input,
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: Date.now(),
  };
  const all = read();
  all.push(entry);
  write(all);
  return entry;
}

export function queryEntries(filter: { date: string; type: EntryType | "All" }): Entry[] {
  return read()
    .filter((e) => e.date === filter.date)
    .filter((e) => (filter.type === "All" ? true : e.type === filter.type))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function formatCurrency(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}