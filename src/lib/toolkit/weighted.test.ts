import { describe, it, expect } from "vitest";
import { computeWeighted } from "./weighted";
const bands = [{ min: 90, label: "A" }, { min: 70, label: "B" }, { min: 0, label: "C" }];
describe("weighted score", () => {
  it("computes weighted average", () => { const r = computeWeighted([{ name: "a", weight: "60", achievement: "100" }, { name: "b", weight: "40", achievement: "50" }], bands); expect(r.score).toBe(80); expect(r.rating).toBe("B"); expect(r.issues).toEqual([]); });
  it("warns when weights are not 100 but still averages on actual total", () => { const r = computeWeighted([{ name: "a", weight: "30", achievement: "100" }, { name: "b", weight: "30", achievement: "50" }], bands); expect(r.score).toBe(75); expect(r.issues[0].field).toBe("weights"); });
  it("returns no score for invalid rows or empty input", () => { expect(computeWeighted([{ name: "a", weight: "x", achievement: "10" }], bands).score).toBeNull(); expect(computeWeighted([{ name: "", weight: "", achievement: "" }], bands).score).toBeNull(); expect(computeWeighted([{ name: "a", weight: "50", achievement: "-5" }], bands).score).toBeNull(); });
  it("accepts Arabic digits and allows achievement above 100", () => { const r = computeWeighted([{ name: "a", weight: "١٠٠", achievement: "١٢٠" }], bands); expect(r.score).toBe(120); expect(r.rating).toBe("A"); });
  it("gives no rating when below every band", () => { expect(computeWeighted([{ name: "a", weight: "100", achievement: "10" }], [{ min: 50, label: "ok" }]).rating).toBeNull(); });
});
