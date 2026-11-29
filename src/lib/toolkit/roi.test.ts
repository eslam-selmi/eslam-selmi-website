import { describe, it, expect } from "vitest";
import { EMPTY_ROI, computeRoi, type RoiForm } from "./roi";
const base = (over: Partial<RoiForm> & { c?: Partial<RoiForm["costs"]> } = {}): RoiForm => ({ ...EMPTY_ROI, ...over, costs: { ...EMPTY_ROI.costs, ...(over.c ?? {}) } });
describe("ROI (ROI Institute worked example: benefits 230,000, costs 88,000 -> BCR 2.61, ROI 161%)", () => {
  it("reproduces the published example", () => {
    const { result, issues } = computeRoi(base({ participants: "25", benefits: "230000", isolation: "100", c: { delivery: "60000", materials: "28000" } }));
    expect(result.totalCost).toBe(88000);
    expect(result.bcr).toBe(2.61);
    expect(result.roiPct).toBe(161.36);
    expect(Math.round(result.roiPct!)).toBe(161);
    expect(result.netBenefits).toBe(142000);
    expect(result.costPerTrainee).toBe(3520);
    expect(issues).toEqual([]);
  });
  it("applies isolation before computing", () => {
    const { result } = computeRoi(base({ participants: "10", benefits: "200000", isolation: "50", c: { delivery: "50000" } }));
    expect(result.attributedBenefits).toBe(100000);
    expect(result.bcr).toBe(2);
    expect(result.roiPct).toBe(100);
  });
  it("warns when isolation is missing, and gives negative ROI when costs exceed benefits", () => {
    const a = computeRoi(base({ benefits: "1000", c: { delivery: "2000" } }));
    expect(a.issues.some((i) => i.field === "isolation")).toBe(true);
    expect(a.result.roiPct).toBe(-50);
  });
  it("rejects bad inputs without producing numbers", () => {
    const a = computeRoi(base({ benefits: "x", c: { delivery: "100" } }));
    expect(a.result.roiPct).toBeNull();
    const b = computeRoi(base({ benefits: "100", isolation: "150", c: { delivery: "100" } }));
    expect(b.result.roiPct).toBeNull();
    const c = computeRoi(base({ participants: "0", c: { delivery: "100" } }));
    expect(c.result.costPerTrainee).toBeNull();
    expect(computeRoi(base({ c: { delivery: "-5" } })).issues.length).toBeGreaterThan(0);
    expect(computeRoi(base()).result.roiPct).toBeNull();
  });
  it("accepts Arabic digits", () => { expect(computeRoi(base({ participants: "٢٥", benefits: "٢٣٠٠٠٠", isolation: "١٠٠", c: { delivery: "٨٨٠٠٠" } })).result.bcr).toBe(2.61); });
});
