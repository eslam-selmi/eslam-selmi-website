/** Tool 5. Personal needs check shaped after the UCC (CARDEA) individual training needs analysis: competency, current and target level, justification, training, timeline. Ordering by gap is ours. */
export type NeedRow = { name: string; cur: string; tgt: string; why: string; train: string; when: "" | "short" | "medium" | "long" };
export type Need = { rows: NeedRow[]; evalMethod: string; evalWhen: string; evalCriteria: string };
export const MAX_NEEDS = 8;
export const blankNeed = (): NeedRow => ({ name: "", cur: "", tgt: "", why: "", train: "", when: "" });
const lv = (v: string) => (/^[0-4]$/.test(v.trim()) ? Number(v.trim()) : null);
export type Ranked = NeedRow & { gap: number };
export function rank(rows: NeedRow[]): { ranked: Ranked[]; skipped: string[]; belowTarget: number } {
  const ranked: Ranked[] = []; const skipped: string[] = [];
  rows.filter((r) => r.name.trim()).forEach((r) => {
    const c = lv(r.cur), t = lv(r.tgt);
    if (c === null || t === null) { skipped.push(r.name); return; }
    ranked.push({ ...r, gap: t - c });
  });
  const order = ranked.map((r, i) => ({ r, i })).sort((a, b) => b.r.gap - a.r.gap || a.i - b.i).map((x) => x.r);
  return { ranked: order, skipped, belowTarget: order.filter((r) => r.gap > 0).length };
}
export const WHEN_LABEL = { short: { ar: "قصير المدى (خلال 6 أشهر)", en: "Short term (within 6 months)" }, medium: { ar: "متوسط المدى (خلال سنة)", en: "Medium term (within 1 year)" }, long: { ar: "طويل المدى (أكثر من سنة)", en: "Long term (over 1 year)" } } as const;
