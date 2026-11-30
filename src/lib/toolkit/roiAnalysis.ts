import { computeRoi, type RoiForm } from "./roi";
import { parseNum } from "./kpi";
/**
 * Decision layer for tool 14. Everything here is arithmetic on the user's own entries under the ROI Institute
 * model already used in roi.ts: attributed = benefits x isolation / 100, BCR = attributed / cost, ROI % = (attributed - cost) / cost x 100.
 * Scenario adjustments and sensitivity steps are the user's what-if settings or display steps, not forecasts.
 * Break-even holds only for this model: costs are treated as fixed, and benefits are the one lump entered. It does not model per-trainee costs.
 */
const r2 = (n: number) => Math.round(n * 100) / 100;
export type Scenario = { id: string; costPct: string; benefitPct: string; isoPct: string };
export type ScenarioRow = { id: string; cost: number; attributed: number; net: number; bcr: number; roiPct: number };
export type Base = { cost: number; benefits: number; iso: number };

/** Base numbers from the form, only when the form is valid and complete. */
export function baseOf(f: RoiForm): Base | null {
  const { result, issues } = computeRoi(f);
  if (result.attributedBenefits === null || result.totalCost <= 0) return null;
  if (issues.some((i) => !i.en.startsWith("No isolation"))) return null;
  const b = parseNum(f.benefits); if (b === null) return null;
  const i = f.isolation.trim() ? parseNum(f.isolation) : 100;
  if (i === null) return null;
  return { cost: result.totalCost, benefits: b, iso: i };
}
const pct = (s: string, dflt: number) => { if (!s.trim()) return dflt; const v = parseNum(s); return v === null || v < 0 ? null : v; };
export function scenarioRow(b: Base, s: Scenario): ScenarioRow | null {
  const c = pct(s.costPct, 100), bn = pct(s.benefitPct, 100), io = pct(s.isoPct, b.iso);
  if (c === null || bn === null || io === null || io > 100) return null;
  const cost = r2((b.cost * c) / 100); if (cost <= 0) return null;
  const attributed = r2((b.benefits * bn / 100) * io / 100);
  return { id: s.id, cost, attributed, net: r2(attributed - cost), bcr: r2(attributed / cost), roiPct: r2(((attributed - cost) / cost) * 100) };
}
/** Break-even under the stated model. */
export function breakEven(b: Base) {
  const attributed = r2((b.benefits * b.iso) / 100);
  return {
    /** Total improvement value (before isolation) needed so attributed benefits equal cost. Null when isolation is 0. */
    benefitNeeded: b.iso > 0 ? r2((b.cost * 100) / b.iso) : null,
    /** Lowest isolation % (at the entered benefit) at which attributed benefits equal cost. Null when it would exceed 100. */
    isoNeeded: b.benefits > 0 && (b.cost * 100) / b.benefits <= 100 ? r2((b.cost * 100) / b.benefits) : null,
    /** Highest total cost the entered attributed benefit can carry at ROI 0. */
    maxCost: attributed,
    /** Share of the entered attributed benefit that could be lost before ROI reaches 0. Negative means already below break-even. */
    marginPct: attributed > 0 ? r2(((attributed - b.cost) / attributed) * 100) : null,
  };
}
export const SENS_ISO = [25, 50, 75, 100];
export const SENS_BEN = [60, 80, 100, 120];
/** ROI % grid: rows = isolation %, columns = benefit as % of the entered figure. */
export function sensitivity(b: Base) {
  return SENS_ISO.map((io) => SENS_BEN.map((bn) => r2(((b.benefits * bn / 100) * io / 100 - b.cost) / b.cost * 100)));
}
export type Verdict = "below" | "thin" | "clear";
/** Margin of 25% or less of the attributed benefit is called thin: our rule of thumb for wording only, not a standard. */
export function verdict(b: Base): Verdict {
  const be = breakEven(b);
  if (be.marginPct === null || be.marginPct < 0) return "below";
  return be.marginPct <= 25 ? "thin" : "clear";
}
/** Plain-language summary lines, each [ar, en]. */
export function summaryLines(b: Base, cur: string, fmt: (n: number) => string): [string, string][] {
  const u = cur.trim() ? ` ${cur.trim()}` : "";
  const be = breakEven(b), v = verdict(b);
  const attributed = r2((b.benefits * b.iso) / 100);
  const L: [string, string][] = [
    [`التكلفة الكاملة ${fmt(b.cost)}${u}، والعائد المنسوب للبرنامج بعد العزل ${fmt(attributed)}${u}.`, `Full cost is ${fmt(b.cost)}${u}; benefit attributed to the program after isolation is ${fmt(attributed)}${u}.`],
  ];
  if (v === "below") L.push([`العائد المنسوب أقل من التكلفة: الخسارة ${fmt(b.cost - attributed)}${u} على هذه الأرقام.`, `Attributed benefit is below cost: a shortfall of ${fmt(b.cost - attributed)}${u} on these numbers.`]);
  else L.push([`نقطة التعادل: يكفي أن يبقى ${fmt(100 - (be.marginPct ?? 0))}٪ من العائد المنسوب ليغطي التكلفة، أي يتحمل الرقم انخفاضًا قدره ${fmt(be.marginPct ?? 0)}٪ قبل أن يصير العائد صفرًا.`, `Break-even: ${fmt(100 - (be.marginPct ?? 0))}% of the attributed benefit would already cover the cost, so the figure can fall by ${fmt(be.marginPct ?? 0)}% before ROI reaches zero.`]);
  if (be.benefitNeeded !== null) L.push([`بنسبة العزل المدخلة (${fmt(b.iso)}٪) تحتاج قيمة تحسن إجمالية ${fmt(be.benefitNeeded)}${u} لتتعادل مع التكلفة.`, `At the entered isolation (${fmt(b.iso)}%) you need a total improvement value of ${fmt(be.benefitNeeded)}${u} to break even.`]);
  if (be.isoNeeded !== null) L.push([`وبقيمة التحسن المدخلة يجب أن تعود ${fmt(be.isoNeeded)}٪ على الأقل من التحسن إلى البرنامج وحده.`, `At the entered improvement value, at least ${fmt(be.isoNeeded)}% of it must be caused by the program alone.`]);
  else L.push([`حتى لو نُسب كل التحسن للبرنامج (١٠٠٪) فلا تتعادل التكلفة مع القيمة المدخلة.`, `Even if 100% of the improvement is credited to the program, the entered value does not cover the cost.`]);
  L.push(v === "clear" ? ["الهامش واسع نسبيًا، لكن العائد والعزل تقديرانك أنت: راجع مصدر الرقمين قبل الاعتماد.", "The margin is fairly wide, but benefit and isolation are your own estimates: check where both numbers come from before relying on them."]
    : v === "thin" ? ["الهامش ضيق (٢٥٪ أو أقل من العائد المنسوب): أي مبالغة في العائد أو العزل قد تقلب النتيجة. هذا حد وضعناه للصياغة وليس معيارًا.", "The margin is thin (25% or less of the attributed benefit): a small overstatement of benefit or isolation could flip the result. This threshold is our wording rule, not a standard."]
      : ["لا يغطي العائد التكلفة على هذه الأرقام. راجع التكلفة أو قيمة التحسن أو نسبة العزل قبل الاعتماد.", "Benefits do not cover cost on these numbers. Review the cost, the improvement value or the isolation before approving."]);
  return L;
}

export type FundedView = { ownCost: number; net: number; bcr: number; roiPct: number };
/**
 * The organisation's own share when someone else pays part of the cost (a grant, a sponsor, a subsidy). The amount is
 * typed by the user. Own-share ROI is this tool's own view; the ROI Institute formulas use fully loaded costs, so the
 * main result must stay on the full cost. Returns null unless the amount is a number from 0 up to less than the full cost.
 */
export function fundedView(b: Base, fundingRaw: string): FundedView | null {
  if (!fundingRaw.trim()) return null;
  const fund = parseNum(fundingRaw);
  if (fund === null || fund < 0 || fund >= b.cost) return null;
  const own = Math.round((b.cost - fund) * 100) / 100; const att = (b.benefits * b.iso) / 100;
  return { ownCost: own, net: Math.round((att - own) * 100) / 100, bcr: Math.round((att / own) * 100) / 100, roiPct: Math.round(((att - own) / own) * 10000) / 100 };
}

export type BenefitLine = { label: string; amount: string };
export const MAX_BENEFIT_LINES = 8;
/** Sum of the benefit lines the user typed. Blank rows are ignored; a row with a bad amount is counted in `invalid` and left out of the total, so the total is never silently wrong. */
export function sumBenefitLines(lines: BenefitLine[]): { total: number | null; used: number; invalid: number } {
  let total = 0, used = 0, invalid = 0;
  for (const l of lines) {
    if (!l.amount.trim()) continue;
    const v = parseNum(l.amount);
    if (v === null || v < 0) { invalid++; continue; }
    total += v; used++;
  }
  return { total: used > 0 ? Math.round(total * 100) / 100 : null, used, invalid };
}
