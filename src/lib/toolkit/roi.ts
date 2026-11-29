import { parseNum } from "./kpi";
/**
 * Training cost and ROI (tool 14). Formulas follow the ROI Institute / Jack Phillips method:
 *   BCR = program benefits / program costs
 *   ROI % = (program benefits - program costs) / program costs x 100
 * Source: roiinstitute.net, "Measuring the Impact and ROI of HR Projects and Programs" (worked example:
 * benefits 230,000, costs 88,000 -> BCR 2.61, ROI 161%). Benefits are the monetary value of the improvement
 * after isolating the share caused by the program (isolation %), and costs are fully loaded.
 */
export const COST_KEYS = ["design", "delivery", "materials", "facilities", "participantTime", "evaluation", "other"] as const;
export type CostKey = (typeof COST_KEYS)[number];
export type RoiForm = { participants: string; costs: Record<CostKey, string>; benefits: string; isolation: string };
export const EMPTY_ROI: RoiForm = { participants: "", costs: { design: "", delivery: "", materials: "", facilities: "", participantTime: "", evaluation: "", other: "" }, benefits: "", isolation: "" };
export type RoiResult = { totalCost: number; costPerTrainee: number | null; attributedBenefits: number | null; netBenefits: number | null; bcr: number | null; roiPct: number | null };
export type RoiIssue = { field: string; ar: string; en: string };

const r2 = (n: number) => Math.round(n * 100) / 100;
export function computeRoi(f: RoiForm): { result: RoiResult; issues: RoiIssue[] } {
  const issues: RoiIssue[] = [];
  let totalCost = 0;
  for (const k of COST_KEYS) {
    const raw = f.costs[k].trim();
    if (!raw) continue;
    const v = parseNum(raw);
    if (v === null || v < 0) issues.push({ field: `cost.${k}`, ar: "التكلفة يجب أن تكون رقمًا غير سالب", en: "Cost must be a non-negative number" });
    else totalCost += v;
  }
  const n = parseNum(f.participants);
  if (f.participants.trim() && (n === null || n <= 0 || !Number.isInteger(n))) issues.push({ field: "participants", ar: "عدد المتدربين عدد صحيح أكبر من صفر", en: "Participants must be a whole number above zero" });
  const costPerTrainee = n !== null && Number.isInteger(n) && n > 0 && totalCost > 0 ? r2(totalCost / n) : null;
  let attributed: number | null = null;
  if (f.benefits.trim()) {
    const b = parseNum(f.benefits);
    if (b === null || b < 0) issues.push({ field: "benefits", ar: "العائد يجب أن يكون رقمًا غير سالب", en: "Benefits must be a non-negative number" });
    else {
      let iso = 100;
      if (f.isolation.trim()) {
        const i = parseNum(f.isolation);
        if (i === null || i < 0 || i > 100) issues.push({ field: "isolation", ar: "نسبة العزل بين ٠ و ١٠٠", en: "Isolation must be between 0 and 100" });
        else iso = i;
      } else issues.push({ field: "isolation", ar: "لم تُدخل نسبة عزل، فاعتُبر كل التحسن ناتجًا عن البرنامج وهذا يرفع العائد", en: "No isolation entered, so all improvement is credited to the program, which overstates the return" });
      if (!issues.some((x) => x.field === "isolation" && x.en.includes("between"))) attributed = r2((b * iso) / 100);
    }
  }
  const hasCost = totalCost > 0;
  if (!hasCost) issues.push({ field: "costs", ar: "أدخل تكلفة واحدة على الأقل أكبر من صفر", en: "Enter at least one cost above zero" });
  const net = attributed !== null && hasCost ? r2(attributed - totalCost) : null;
  const bcr = attributed !== null && hasCost ? r2(attributed / totalCost) : null;
  const roiPct = net !== null && hasCost ? r2((net / totalCost) * 100) : null;
  return { result: { totalCost: r2(totalCost), costPerTrainee, attributedBenefits: attributed, netBenefits: net, bcr, roiPct }, issues };
}
