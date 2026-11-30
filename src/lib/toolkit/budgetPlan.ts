/** Tool 39. Budget lines are quantity times unit cost, grouped under expense categories, and actual amounts are compared with budgeted ones: this follows the PNG EOSDP guide "Prepare and monitor a training budget" (2006), whose text we read. The guide covers a single short course; spreading lines over the months of a year, the monthly and program totals and the annual limit check are ours. No amounts, rates or currency are supplied by the tool. */
export const CATS = [
  { id: "marketing", ar: "التسويق", en: "Marketing" },
  { id: "staff", ar: "الكادر المهني", en: "Professional staff" },
  { id: "transport", ar: "النقل والتنقل", en: "Transport and travelling" },
  { id: "raw", ar: "المواد الخام", en: "Raw materials" },
  { id: "equipment", ar: "المعدات", en: "Equipment" },
  { id: "tools", ar: "الأدوات", en: "Tools" },
  { id: "learning", ar: "المواد التدريبية", en: "Learning materials" },
  { id: "venue", ar: "قاعة التدريب", en: "Training venue" },
  { id: "refresh", ar: "الضيافة", en: "Refreshments" },
  { id: "other", ar: "أخرى", en: "Other" },
] as const;
export type Cat = (typeof CATS)[number]["id"];
export type Line = { prog: string; month: number; cat: Cat; item: string; qty: number; unit: number; actual: number | null; need?: string };
export const EMPTY_LINE: Line = { prog: "", month: 1, cat: "staff", item: "", qty: 1, unit: 0, actual: null };
export const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const lineTotal = (l: Line) => r2((Number(l.qty) || 0) * (Number(l.unit) || 0));
export function evaluate(lines: Line[], limit: number) {
  const byMonth = Array.from({ length: 12 }, () => ({ budget: 0, actual: 0, hasActual: false }));
  const byCat = new Map<string, number>(); const byProg = new Map<string, number>(); const byNeed = new Map<string, number>();
  let total = 0; let actualTotal = 0; let budgetWithActual = 0; let missing = 0;
  for (const l of lines) {
    const t = lineTotal(l); const mi = Math.min(12, Math.max(1, Math.round(l.month))) - 1;
    byMonth[mi].budget = r2(byMonth[mi].budget + t); total = r2(total + t);
    byCat.set(l.cat, r2((byCat.get(l.cat) ?? 0) + t));
    const pk = l.prog.trim() || "-"; byProg.set(pk, r2((byProg.get(pk) ?? 0) + t));
    const nk = (l.need ?? "").trim() || "-"; byNeed.set(nk, r2((byNeed.get(nk) ?? 0) + t));
    if (l.actual !== null && Number.isFinite(l.actual)) { byMonth[mi].actual = r2(byMonth[mi].actual + l.actual); byMonth[mi].hasActual = true; actualTotal = r2(actualTotal + l.actual); budgetWithActual = r2(budgetWithActual + t); }
    if (!l.item.trim() || !l.prog.trim() || !(Number(l.unit) > 0)) missing++;
  }
  return { total, byMonth, byCat, byProg, byNeed, actualTotal, variance: r2(actualTotal - budgetWithActual), hasActual: lines.some((l) => l.actual !== null), overLimit: limit > 0 ? r2(total - limit) : null, missing };
}
