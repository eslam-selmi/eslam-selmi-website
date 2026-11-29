import { parseNum } from "./kpi";
/** Weighted appraisal score (tool 11). Final score = sum(weight_i x achievement_i) / sum(weight_i). Pure logic, no I/O. */
export type GoalRow = { name: string; weight: string; achievement: string };
export type RatingBand = { min: number; label: string };
export type WeightedIssue = { field: string; ar: string; en: string };
export type WeightedResult = { score: number | null; totalWeight: number; rating: string | null; issues: WeightedIssue[] };
const r2 = (n: number) => Math.round(n * 100) / 100;
export function computeWeighted(rows: GoalRow[], bands: RatingBand[]): WeightedResult {
  const issues: WeightedIssue[] = [];
  let tw = 0, sum = 0, used = 0;
  rows.forEach((r, i) => {
    if (!r.name.trim() && !r.weight.trim() && !r.achievement.trim()) return;
    const w = parseNum(r.weight), a = parseNum(r.achievement);
    if (w === null || w <= 0) { issues.push({ field: `weight-${i}`, ar: `الوزن في الصف ${i + 1} يجب أن يكون رقمًا أكبر من صفر`, en: `Weight in row ${i + 1} must be a number above zero` }); return; }
    if (a === null || a < 0) { issues.push({ field: `achievement-${i}`, ar: `نسبة التحقق في الصف ${i + 1} يجب أن تكون رقمًا غير سالب`, en: `Achievement in row ${i + 1} must be a non-negative number` }); return; }
    tw += w; sum += w * a; used++;
  });
  if (used === 0) return { score: null, totalWeight: 0, rating: null, issues };
  if (Math.abs(tw - 100) > 0.001) issues.push({ field: "weights", ar: `مجموع الأوزان ${r2(tw)} وليس ١٠٠، سيُحسب المتوسط الموزون على المجموع الفعلي`, en: `Weights add up to ${r2(tw)}, not 100; the weighted average uses the actual total` });
  if (issues.some((x) => x.field.startsWith("weight-") || x.field.startsWith("achievement-"))) return { score: null, totalWeight: r2(tw), rating: null, issues };
  const score = r2(sum / tw);
  const sorted = [...bands].filter((b) => b.label.trim() && Number.isFinite(b.min)).sort((a, b) => b.min - a.min);
  const rating = sorted.find((b) => score >= b.min)?.label ?? null;
  return { score, totalWeight: r2(tw), rating, issues };
}
