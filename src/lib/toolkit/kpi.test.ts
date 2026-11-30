import { describe, it, expect } from "vitest";
import { EMPTY_KPI, achievement, formulaText, hasErrors, kpiCardText, parseNum, validateKpi, type KpiForm } from "./kpi";
const ok: KpiForm = { ...EMPTY_KPI, goal: "رفع جودة التدريب", name: "نسبة تطبيق التدريب", definition: "نسبة المتدربين الذين طبقوا مهارة بعد ٩٠ يومًا", numerator: "المتدربون الذين طبقوا", denominator: "إجمالي المتدربين", baseline: "40", target: "70", owner: "مدير التدريب", source: "استبيان ٩٠ يومًا" };
describe("kpi validation", () => {
  it("accepts a complete form", () => { expect(validateKpi(ok)).toEqual([]); });
  it("requires fields on an empty form", () => { const e = validateKpi(EMPTY_KPI); expect(hasErrors(e)).toBe(true); expect(e.map((x) => x.field)).toEqual(expect.arrayContaining(["goal", "name", "definition", "owner", "source", "numerator", "denominator", "target"])); });
  it("warns when wording is not measurable (our rules of thumb, never errors)", () => {
    expect(validateKpi({ ...ok, definition: "مدى رضا المتدربين عن البرنامج بشكل عام" }).some((i) => i.field === "definition" && i.level === "warn")).toBe(true);
    expect(validateKpi({ ...ok, numerator: "المتدربون", denominator: "المتدربون" }).some((i) => i.field === "denominator" && i.level === "warn")).toBe(true);
    expect(validateKpi({ ...ok, unit: "نقطة" }).some((i) => i.field === "unit" && i.level === "warn")).toBe(true);
    expect(validateKpi({ ...ok, name: "تحسين أداء الفريق" }).some((i) => i.field === "name" && i.level === "warn")).toBe(true);
    expect(hasErrors(validateKpi({ ...ok, definition: "مدى رضا المتدربين عن البرنامج بشكل عام", numerator: "المتدربون", denominator: "المتدربون", unit: "نقطة", name: "تحسين أداء الفريق" }))).toBe(false);
  });
  it("rejects direction that contradicts target", () => {
    expect(validateKpi({ ...ok, target: "30" }).some((i) => i.field === "target" && i.level === "error")).toBe(true);
    expect(validateKpi({ ...ok, direction: "lower", target: "70", baseline: "40" }).some((i) => i.level === "error")).toBe(true);
    expect(hasErrors(validateKpi({ ...ok, direction: "lower", baseline: "9", target: "4", unit: "يوم" }))).toBe(false); // days-unit ratio may warn on wording, never an error
  });
  it("rejects equal baseline and target, non numeric target, warns on percent out of range", () => {
    expect(hasErrors(validateKpi({ ...ok, target: "40" }))).toBe(true);
    expect(hasErrors(validateKpi({ ...ok, target: "abc" }))).toBe(true);
    const w = validateKpi({ ...ok, target: "120" }); expect(w.some((i) => i.level === "warn")).toBe(true); expect(hasErrors(w)).toBe(false);
  });
  it("count needs only numerator", () => { expect(validateKpi({ ...ok, calc: "count", denominator: "", unit: "حالة" })).toEqual([]); });
});
describe("numbers and formulas", () => {
  it("parses Arabic digits and decimals", () => { expect(parseNum("٧٥")).toBe(75); expect(parseNum("٣٫٥")).toBe(3.5); expect(parseNum("12.5")).toBe(12.5); expect(parseNum("1e3")).toBeNull(); expect(parseNum("")).toBeNull(); });
  it("builds formula text", () => { expect(formulaText(ok, "en")).toBe("(المتدربون الذين طبقوا ÷ إجمالي المتدربين) × 100"); expect(formulaText({ ...ok, calc: "average", unit: "يوم" }, "en")).toContain("Average of"); });
  it("computes achievement against baseline and target", () => {
    expect(achievement(ok, 55)).toBe(50);
    expect(achievement({ baseline: "9", target: "4", direction: "lower" }, 6.5)).toBe(50);
    expect(achievement({ baseline: "", target: "80", direction: "higher" }, 60)).toBe(75);
    expect(achievement({ baseline: "", target: "4", direction: "lower" }, 8)).toBe(50);
    expect(achievement(ok, 30)).toBe(0);
    expect(achievement({ baseline: "5", target: "5", direction: "higher" }, 5)).toBeNull();
  });
  it("edge cases: zero and negative baseline, wrong-side target, beating target, zero values", () => {
    expect(achievement({ baseline: "0", target: "10", direction: "higher" }, 5)).toBe(50);
    expect(achievement({ baseline: "-10", target: "10", direction: "higher" }, 0)).toBe(50);
    expect(achievement({ baseline: "40", target: "70", direction: "higher" }, 100)).toBe(200);
    expect(achievement({ baseline: "40", target: "30", direction: "higher" }, 35)).toBeNull();
    expect(achievement({ baseline: "9", target: "12", direction: "lower" }, 10)).toBeNull();
    expect(achievement({ baseline: "9", target: "4", direction: "lower" }, 12)).toBe(0);
    expect(achievement({ baseline: "", target: "0", direction: "higher" }, 3)).toBeNull();
    expect(achievement({ baseline: "", target: "4", direction: "lower" }, 0)).toBeNull();
    expect(achievement({ baseline: "", target: "-4", direction: "lower" }, 2)).toBeNull();
    expect(achievement({ baseline: "x", target: "4", direction: "lower" }, 2)).toBeNull();
    expect(achievement({ baseline: "", target: "80", direction: "higher" }, Number.NaN)).toBeNull();
  });
  it("empty form card has no blank fields or broken formula", () => {
    const c = kpiCardText(EMPTY_KPI, "ar");
    expect(c).not.toContain("÷"); expect(c).not.toMatch(/: *$/m);
    expect(kpiCardText({ ...EMPTY_KPI, numerator: "أ" }, "en")).not.toContain("÷");
    expect(kpiCardText({ ...EMPTY_KPI, numerator: "أ", denominator: "ب" }, "en")).toContain("÷");
  });
  it("renders card text in both languages", () => { expect(kpiCardText(ok, "ar")).toContain("بطاقة مؤشر أداء"); expect(kpiCardText(ok, "en")).toContain("Monthly"); });
});

import { milestonePath, pathStatus } from "./kpi";
describe("milestonePath", () => {
  it("goes evenly from baseline to target, higher and lower", () => {
    expect(milestonePath({ baseline: "40", target: "80", direction: "higher" }, 4)?.map((p) => p.expected)).toEqual([40, 50, 60, 70, 80]);
    expect(milestonePath({ baseline: "10", target: "4", direction: "lower" }, 3)?.map((p) => p.expected)).toEqual([10, 8, 6, 4]);
  });
  it("rejects missing baseline, wrong-side target and bad period counts", () => {
    expect(milestonePath({ baseline: "", target: "80", direction: "higher" }, 4)).toBeNull();
    expect(milestonePath({ baseline: "40", target: "30", direction: "higher" }, 4)).toBeNull();
    expect(milestonePath({ baseline: "40", target: "80", direction: "higher" }, 0)).toBeNull();
    expect(milestonePath({ baseline: "40", target: "80", direction: "higher" }, 25)).toBeNull();
    expect(milestonePath({ baseline: "40", target: "80", direction: "higher" }, 2.5)).toBeNull();
  });
  it("signs status so positive is better than the path", () => {
    expect(pathStatus({ baseline: "40", target: "80", direction: "higher" }, 4, 2, 65)).toEqual({ expected: 60, diff: 5 });
    expect(pathStatus({ baseline: "10", target: "4", direction: "lower" }, 3, 1, 9)).toEqual({ expected: 8, diff: -1 });
    expect(pathStatus({ baseline: "10", target: "4", direction: "lower" }, 3, 7, 9)).toBeNull();
  });
});
