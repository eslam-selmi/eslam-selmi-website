import { describe, it, expect } from "vitest";
import { METRICS, compute, search } from "./kpiLibrary";
const by = (id: string) => METRICS.find((m) => m.id === id)!;
describe("kpi library", () => {
  it("source worked examples reproduce", () => {
    expect(compute(by("participation"), 80, 100)).toBe(80); expect(compute(by("hours"), 1000, 50)).toBe(20);
    expect(compute(by("breakeven"), 100000, 50000)).toBe(2); expect(compute(by("costbenefit"), 500000, 250000)).toBe(2);
    expect(compute(by("revenue"), 10000000, 2000000)).toBe(5); expect(compute(by("reviews"), 75, 100)).toBe(75);
    expect(compute(by("offer"), 10, 50)).toBe(20); expect(compute(by("promotion"), 10, 50)).toBe(20); expect(compute(by("keyretention"), 40, 50)).toBe(80);
  });
  it("division by zero gives null; every entry has a source and 2 inputs", () => {
    expect(compute(by("offer"), 1, 0)).toBeNull();
    METRICS.forEach((m) => { expect(["WB", "APS", "IBM", "HS", "ATL"]).toContain(m.src); expect(m.inAr.length).toBe(2); expect(m.fAr).not.toMatch(/÷|×/); });
    expect(new Set(METRICS.map((m) => m.id)).size).toBe(METRICS.length);
  });
  it("sales and service metrics compute the formula the source states", () => {
    expect(compute(by("csat"), 42, 50)).toBe(84); expect(compute(by("winrate"), 12, 40)).toBe(30); expect(compute(by("fcr"), 70, 100)).toBe(70);
    expect(search("", "sales", "").map((m) => m.id)).toEqual(["winrate"]); expect(search("", "", "service").map((m) => m.id)).toEqual(["csat", "fcr"]);
  });
  it("search by area and text", () => { expect(search("", "training", "").map((m) => m.id)).toEqual(["participation", "hours"]); expect(search("offer", "", "").length).toBeGreaterThan(0); });
});
