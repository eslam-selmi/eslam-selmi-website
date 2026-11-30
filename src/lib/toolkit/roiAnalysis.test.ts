import { describe, it, expect } from "vitest";
import { EMPTY_ROI } from "./roi";
import { baseOf, scenarioRow, breakEven, sensitivity, verdict, summaryLines } from "./roiAnalysis";
const ex = { ...EMPTY_ROI, participants: "25", costs: { ...EMPTY_ROI.costs, other: "88000" }, benefits: "230000", isolation: "100" };
describe("roiAnalysis", () => {
  it("base needs a complete valid form", () => {
    expect(baseOf(EMPTY_ROI)).toBeNull();
    expect(baseOf({ ...ex, benefits: "x" })).toBeNull();
    expect(baseOf({ ...ex, isolation: "150" })).toBeNull();
    expect(baseOf(ex)).toEqual({ cost: 88000, benefits: 230000, iso: 100 });
    expect(baseOf({ ...ex, isolation: "" })!.iso).toBe(100);
  });
  it("scenario row matches the published example at 100/100", () => {
    const b = baseOf(ex)!; const r = scenarioRow(b, { id: "a", costPct: "", benefitPct: "", isoPct: "" })!;
    expect(r.bcr).toBe(2.61); expect(r.roiPct).toBe(161.36); expect(r.net).toBe(142000);
    const w = scenarioRow(b, { id: "w", costPct: "110", benefitPct: "70", isoPct: "50" })!;
    expect(w.cost).toBe(96800); expect(w.attributed).toBe(80500); expect(w.net).toBe(-16300); expect(w.roiPct).toBe(-16.84);
    expect(scenarioRow(b, { id: "x", costPct: "-1", benefitPct: "", isoPct: "" })).toBeNull();
    expect(scenarioRow(b, { id: "x", costPct: "", benefitPct: "", isoPct: "101" })).toBeNull();
  });
  it("break-even under the model", () => {
    const e = breakEven(baseOf(ex)!);
    expect(e.benefitNeeded).toBe(88000); expect(e.isoNeeded).toBe(38.26); expect(e.maxCost).toBe(230000); expect(e.marginPct).toBe(61.74);
    const h = breakEven({ cost: 100, benefits: 100, iso: 50 });
    expect(h.benefitNeeded).toBe(200); expect(h.isoNeeded).toBe(100); expect(h.marginPct).toBe(-100);
    expect(breakEven({ cost: 100, benefits: 50, iso: 100 }).isoNeeded).toBeNull();
    expect(breakEven({ cost: 100, benefits: 500, iso: 0 }).benefitNeeded).toBeNull();
  });
  it("sensitivity grid and verdict", () => {
    const g = sensitivity(baseOf(ex)!);
    expect(g[3][2]).toBe(161.36); expect(g[0][0]).toBe(-60.8);  // 25% iso, 60% benefit: 34500 vs 88000
    expect(verdict(baseOf(ex)!)).toBe("clear"); expect(verdict({ cost: 100, benefits: 120, iso: 100 })).toBe("thin"); expect(verdict({ cost: 100, benefits: 90, iso: 100 })).toBe("below");
  });
  it("summary is non-empty and mentions the shortfall when below", () => {
    const s = summaryLines({ cost: 100, benefits: 90, iso: 100 }, "SAR", (n) => String(n));
    expect(s.length).toBeGreaterThanOrEqual(4); expect(s[1][1]).toContain("shortfall of 10 SAR");
  });
});

import { fundedView } from "./roiAnalysis";
describe("fundedView", () => {
  const b = { cost: 88000, benefits: 230000, iso: 100 };
  it("uses the own share of the cost and keeps the benefits", () => {
    expect(fundedView(b, "28000")).toEqual({ ownCost: 60000, net: 170000, bcr: 3.83, roiPct: 283.33 });
    expect(fundedView(b, "0")?.roiPct).toBe(161.36);
  });
  it("rejects blank, negative, text and funding at or above the full cost", () => {
    for (const x of ["", " ", "-1", "abc", "88000", "90000"]) expect(fundedView(b, x)).toBeNull();
  });
});

import { sumBenefitLines } from "./roiAnalysis";
describe("sumBenefitLines", () => {
  it("adds valid amounts, ignores blanks and counts bad rows", () => {
    expect(sumBenefitLines([{ label: "a", amount: "100.5" }, { label: "b", amount: "" }, { label: "c", amount: "x" }, { label: "d", amount: "-5" }, { label: "e", amount: "20" }])).toEqual({ total: 120.5, used: 2, invalid: 2 });
    expect(sumBenefitLines([{ label: "", amount: "" }])).toEqual({ total: null, used: 0, invalid: 0 });
  });
});
