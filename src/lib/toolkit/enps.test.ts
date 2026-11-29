import { describe, it, expect } from "vitest";
import { computeEnps } from "./enps";
describe("eNPS", () => {
  it("computes promoters minus detractors", () => { const r = computeEnps([10, 9, 9, 8, 7, 6, 3, 10, 5, 8]); expect(r).toMatchObject({ n: 10, promoters: 4, passives: 3, detractors: 3, score: 10 }); });
  it("returns null with no valid answers and counts invalid ones", () => { expect(computeEnps([]).score).toBeNull(); const r = computeEnps([11, -1, 2.5, 9]); expect(r.invalid).toBe(3); expect(r.score).toBe(100); });
  it("all detractors is -100", () => { expect(computeEnps([0, 6, 5]).score).toBe(-100); });
});
