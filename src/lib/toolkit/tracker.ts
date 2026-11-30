/** Tool 12. Personal KPI tracker. Achievement uses achievement() from kpi.ts (a convention of this site, stated on the page).
 * Status colours follow the red, amber, green idea described by ClearPoint Strategy ("RAG Status: A Practical Guide",
 * https://www.clearpointstrategy.com/blog/establish-rag-statuses-for-kpis): write thresholds as numbers, and "start amber at within 10% of target,
 * then adjust". That is a vendor blog suggestion, not a standard, so the amber band is a number the user can change.
 * Data is kept only in this browser (localStorage). */
import { achievement, parseNum, type KpiForm } from "./kpi";
export type Entry = { month: string; value: string };
export type Tracked = { id: string; name: string; unit: string; direction: "higher" | "lower"; baseline: string; target: string; entries: Entry[] };
export type Status = "green" | "amber" | "red" | "unknown";
export type Trend = "better" | "worse" | "flat" | "none";
export const DEFAULT_AMBER = 10;
export const MAX_KPIS = 10;
export const KEY = "kpi-tracker-v1";
export const FIELD_MAX = 200;
export const ENTRIES_MAX = 120;
export type Over = { kpi: number; field: "name" | "unit" | "baseline" | "target" | "month" | "value" | "entries"; n: number };
/** Lists every field or row count above what the saved copy can hold. Nothing is changed or cut. */
export function overLimits(kpis: Tracked[]): Over[] {
  const out: Over[] = [];
  kpis.forEach((k, i) => {
    for (const f of ["name", "unit", "baseline", "target"] as const) if (k[f].length > FIELD_MAX) out.push({ kpi: i + 1, field: f, n: k[f].length });
    if (k.entries.length > ENTRIES_MAX) out.push({ kpi: i + 1, field: "entries", n: k.entries.length });
    for (const f of ["month", "value"] as const) { const m = Math.max(0, ...k.entries.map((e) => e[f].length)); if (m > FIELD_MAX) out.push({ kpi: i + 1, field: f, n: m }); }
  });
  return out;
}
const kf = (k: Tracked): Pick<KpiForm, "baseline" | "target" | "direction"> => ({ baseline: k.baseline, target: k.target, direction: k.direction });
export const validMonth = (m: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
/** Entries with a valid month and a numeric value, oldest first. A repeated month keeps the last typed value. */
export function cleanEntries(k: Tracked): { month: string; value: number }[] {
  const byMonth = new Map<string, number>();
  for (const e of k.entries) { const v = parseNum(e.value); if (validMonth(e.month) && v !== null) byMonth.set(e.month, v); }
  return [...byMonth.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([month, value]) => ({ month, value }));
}
export function statusFor(ach: number | null, amberWithin: number): Status {
  if (ach === null) return "unknown";
  if (ach >= 100) return "green";
  return ach >= 100 - Math.min(Math.max(amberWithin, 0), 100) ? "amber" : "red";
}
export function trendOf(k: Tracked): Trend {
  const e = cleanEntries(k); if (e.length < 2) return "none";
  const d = e[e.length - 1].value - e[e.length - 2].value;
  if (d === 0) return "flat";
  return (d > 0) === (k.direction === "higher") ? "better" : "worse";
}
export type Summary = { latest: { month: string; value: number } | null; ach: number | null; status: Status; trend: Trend; count: number };
export function summarize(k: Tracked, amberWithin: number): Summary {
  const e = cleanEntries(k); const latest = e.length ? e[e.length - 1] : null;
  const ach = latest ? achievement(kf(k), latest.value) : null;
  return { latest, ach, status: statusFor(ach, amberWithin), trend: trendOf(k), count: e.length };
}
export const newKpi = (id: string): Tracked => ({ id, name: "", unit: "", direction: "higher", baseline: "", target: "", entries: [{ month: "", value: "" }] });
/** Parses saved data defensively. Anything unexpected is dropped, never thrown. */
export function parseSaved(raw: string | null): { kpis: Tracked[]; amber: number } {
  const empty = { kpis: [] as Tracked[], amber: DEFAULT_AMBER };
  if (!raw) return empty;
  try {
    const o = JSON.parse(raw); if (!o || o.v !== 1 || !Array.isArray(o.kpis)) return empty;
    const s = (x: unknown) => (typeof x === "string" ? x.slice(0, 200) : "");
    const kpis = o.kpis.slice(0, MAX_KPIS).filter((k: unknown) => k && typeof k === "object").map((k: any): Tracked => ({
      id: s(k.id) || Math.random().toString(36).slice(2), name: s(k.name), unit: s(k.unit), direction: k.direction === "lower" ? "lower" : "higher", baseline: s(k.baseline), target: s(k.target),
      entries: (Array.isArray(k.entries) ? k.entries.slice(0, 120) : []).map((e: any) => ({ month: s(e?.month), value: s(e?.value) })),
    }));
    const a = typeof o.amber === "number" && o.amber >= 0 && o.amber <= 100 ? o.amber : DEFAULT_AMBER;
    return { kpis, amber: a };
  } catch { return empty; }
}
export const serialize = (kpis: Tracked[], amber: number) => JSON.stringify({ v: 1, kpis, amber });
export const SAMPLE_ID = "sample-";
export const TRACKER_SAMPLE: { ar: Tracked[]; en: Tracked[] } = {
  ar: [{ id: "sample-1", name: "نسبة حضور المتدربين", unit: "%", direction: "higher", baseline: "70", target: "90", entries: [{ month: "2026-01", value: "72" }, { month: "2026-02", value: "78" }, { month: "2026-03", value: "84" }] },
    { id: "sample-2", name: "أيام تجهيز البرنامج", unit: "يوم", direction: "lower", baseline: "10", target: "6", entries: [{ month: "2026-01", value: "9" }, { month: "2026-02", value: "8" }, { month: "2026-03", value: "6" }] }],
  en: [{ id: "sample-1", name: "Trainee attendance rate", unit: "%", direction: "higher", baseline: "70", target: "90", entries: [{ month: "2026-01", value: "72" }, { month: "2026-02", value: "78" }, { month: "2026-03", value: "84" }] },
    { id: "sample-2", name: "Days to prepare a program", unit: "days", direction: "lower", baseline: "10", target: "6", entries: [{ month: "2026-01", value: "9" }, { month: "2026-02", value: "8" }, { month: "2026-03", value: "6" }] }],
};
