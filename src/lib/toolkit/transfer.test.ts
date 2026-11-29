import { describe, expect, it } from "vitest";
import { ITEMS, TRANSFER_SAMPLE, summarize } from "./transfer";
describe("transfer climate", () => {
  it("has 12 items, unique ids, covering all three phases", () => { expect(ITEMS).toHaveLength(12); expect(new Set(ITEMS.map((i) => i.id)).size).toBe(12); expect(new Set(ITEMS.map((i) => i.phase)).size).toBe(3); });
  it("nothing answered gives zero counts and no gaps", () => { const s = summarize({}); expect(s.answered).toBe(0); expect(s.gaps).toEqual([]); });
  it("counts the sample by hand: 6 yes, 2 partly, 3 no, 1 unanswered", () => { const s = summarize(TRANSFER_SAMPLE); expect(s).toMatchObject({ answered: 11, yes: 6, partly: 2, no: 3 }); expect(s.gaps.map((g) => g.id)).toEqual(["b1", "a1", "a4"]); expect(s.byPhase.after).toEqual({ yes: 1, partly: 1, no: 2, total: 5 }); });
  it("an unanswered item is not a gap", () => { expect(summarize({ a5: "" }).gaps).toEqual([]); });
});
