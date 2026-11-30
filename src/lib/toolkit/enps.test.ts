import { describe, it, expect } from "vitest";
import { computeEnps, enpsFromCounts } from "./enps";
describe("eNPS", () => {
  it("computes promoters minus detractors", () => { const r = computeEnps([10, 9, 9, 8, 7, 6, 3, 10, 5, 8]); expect(r).toMatchObject({ n: 10, promoters: 4, passives: 3, detractors: 3, score: 10 }); });
  it("returns null with no valid answers and counts invalid ones", () => { expect(computeEnps([]).score).toBeNull(); const r = computeEnps([11, -1, 2.5, 9]); expect(r.invalid).toBe(3); expect(r.score).toBe(100); });
  it("all detractors is -100", () => { expect(computeEnps([0, 6, 5]).score).toBe(-100); });
});

describe("eNPS from counts", () => {
  it("matches the answer-list result", () => { const c = [0, 0, 0, 1, 0, 1, 1, 1, 2, 2, 2]; const r = enpsFromCounts(c); expect(r).toMatchObject({ n: 10, promoters: 4, passives: 3, detractors: 3, score: 10, pctP: 40, tooFew: false }); });
  it("flags fewer than 5 answers and bad counts", () => { expect(enpsFromCounts([0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1]).tooFew).toBe(true); expect(enpsFromCounts([-1, 1.5, 0, 0, 0, 0, 0, 0, 0, 5, 0]).invalid).toBe(2); });
});
