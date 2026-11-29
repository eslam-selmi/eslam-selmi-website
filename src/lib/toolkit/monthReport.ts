/** Tool 13. Builds the rows of a one-page monthly report from tracker data (tool 12). Status and achievement come from tracker.ts. */
import { achievement } from "./kpi";
import { cleanEntries, statusFor, type Status, type Tracked } from "./tracker";
export type RepRow = { id: string; name: string; unit: string; target: string; value: number | null; ach: number | null; status: Status };
export const monthsOf = (kpis: Tracked[]): string[] => [...new Set(kpis.flatMap((k) => cleanEntries(k).map((e) => e.month)))].sort().reverse();
export function reportRows(kpis: Tracked[], month: string, amber: number): RepRow[] {
  return kpis.filter((k) => k.name.trim()).map((k) => {
    const e = cleanEntries(k).find((x) => x.month === month); const value = e ? e.value : null;
    const ach = value === null ? null : achievement({ baseline: k.baseline, target: k.target, direction: k.direction }, value);
    return { id: k.id, name: k.name.trim(), unit: k.unit, target: k.target, value, ach, status: value === null ? "unknown" : statusFor(ach, amber) };
  });
}
/** Rows that should get a cause and an action: amber and red. Unknown rows are listed as "no value for this month" instead. */
export const needsAction = (r: RepRow) => r.status === "amber" || r.status === "red";
export function counts(rows: RepRow[]) { const c = { green: 0, amber: 0, red: 0, unknown: 0 }; rows.forEach((r) => c[r.status]++); return c; }
export type Notes = { summary: string; cause: Record<string, string>; action: Record<string, string> };
export const emptyNotes = (): Notes => ({ summary: "", cause: {}, action: {} });
/** Missing pieces, so a report is not printed half empty without the user knowing. */
export function gaps(rows: RepRow[], n: Notes): { summary: boolean; missingCause: string[]; missingAction: string[]; noValue: string[] } {
  const act = rows.filter(needsAction);
  return { summary: !n.summary.trim(), missingCause: act.filter((r) => !n.cause[r.id]?.trim()).map((r) => r.name), missingAction: act.filter((r) => !n.action[r.id]?.trim()).map((r) => r.name), noValue: rows.filter((r) => r.status === "unknown").map((r) => r.name) };
}
