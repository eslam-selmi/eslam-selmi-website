import { describe, it, expect } from "vitest";
import { MIX_SAMPLE, computeMix } from "./mix";
describe("70/20/10 mix", () => {
  it("sample: 88 hours, 68.2 / 13.6 / 18.2 percent, gaps -1.8 / -6.4 / +8.2 points", () => {
    const r = computeMix(MIX_SAMPLE.en); expect(r.total).toBe(88); expect(r.shares).toEqual({ work: 68.2, people: 13.6, formal: 18.2 }); expect(r.gapPts).toEqual({ work: -1.8, people: -6.4, formal: 8.2 });
  });
  it("activities with no usable hours are ignored and counted, blank rows are skipped silently", () => {
    const r = computeMix([{ name: "a", kind: "work", hours: "abc" }, { name: "b", kind: "work", hours: "0" }, { name: "", kind: "formal", hours: "" }, { name: "c", kind: "formal", hours: "٤" }]);
    expect(r.ignored).toBe(2); expect(r.total).toBe(4); expect(r.shares.formal).toBe(100);
  });
  it("counterexample: an all-formal plan is reported as a distance only, and nothing is computed with no hours", () => {
    expect(computeMix([{ name: "c", kind: "formal", hours: "10" }]).gapPts).toEqual({ work: -70, people: -20, formal: 90 });
    expect(computeMix([]).shares).toEqual({ work: null, people: null, formal: null });
  });
});
