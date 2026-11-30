import { describe, it, expect } from "vitest";
import { AXES, evaluateCoverage, type Cov } from "./coverage";
describe("coverage on four axes", () => {
  it("has four axes with 3 or 4 items", () => { expect(AXES.map((x) => x.id)).toEqual(["analysis", "design", "delivery", "measurement"]); AXES.forEach((x) => expect(x.items.length).toBeGreaterThanOrEqual(3)); });
  it("scores yes=1 partly=0.5 no=0 over answered items", () => {
    const a: Cov = { "analysis:0": "yes", "analysis:1": "partly", "analysis:2": "no", "measurement:0": "no", "measurement:1": "no" };
    const r = evaluateCoverage(a);
    expect(r.axes[0].pct).toBe(50); expect(r.axes[0].blank).toBe(0); expect(r.axes[1].pct).toBeNull(); expect(r.axes[3].pct).toBe(0); expect(r.axes[3].blank).toBe(2);
    expect(r.answered).toBe(5); expect(r.weakest).toBe("measurement");
  });
  it("names no weakest axis with fewer than two scored axes", () => { expect(evaluateCoverage({ "design:0": "yes" }).weakest).toBeNull(); expect(evaluateCoverage({}).answered).toBe(0); });
});
