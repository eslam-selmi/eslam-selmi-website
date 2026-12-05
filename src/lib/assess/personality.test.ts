import { describe, it, expect } from "vitest";
import { BIG5_ITEMS, DISC_N, DISC_SETS, discOrder, scoreBig5, scoreDisc, type DiscPick, type Sty } from "./personality";

describe("Big Five (IPIP-50)", () => {
  it("has 50 items, 10 per domain, matching the published key", () => {
    expect(BIG5_ITEMS).toHaveLength(50);
    for (const d of ["E", "A", "C", "S", "O"]) expect(BIG5_ITEMS.filter((i) => i.dom === d)).toHaveLength(10);
    const plus = (d: string) => BIG5_ITEMS.filter((i) => i.dom === d && i.sign === 1).length;
    expect([plus("E"), plus("A"), plus("C"), plus("S"), plus("O")]).toEqual([5, 6, 6, 2, 7]);
  });
  it("scores the pole answers at 0 and 100 per domain with reverse keys", () => {
    const hi = Object.fromEntries(BIG5_ITEMS.map((i) => [i.id, i.sign === 1 ? 5 : 1]));
    const lo = Object.fromEntries(BIG5_ITEMS.map((i) => [i.id, i.sign === 1 ? 1 : 5]));
    expect(Object.values(scoreBig5(hi).scores)).toEqual([100, 100, 100, 100, 100]);
    expect(Object.values(scoreBig5(lo).scores)).toEqual([0, 0, 0, 0, 0]);
  });
  it("flags straight-lining", () => {
    const flat = Object.fromEntries(BIG5_ITEMS.map((i) => [i.id, 3]));
    expect(scoreBig5(flat).quality).toBe("flat");
  });
});
describe("DISC style", () => {
  it("every set has four statements in both languages", () => { for (const s of DISC_SETS) { expect(s).toHaveLength(4); for (const l of s) { expect(l.ar.length).toBeGreaterThan(3); expect(l.en.length).toBeGreaterThan(3); } } });
  it("display order is a permutation", () => { for (let i = 0; i < DISC_N; i++) expect([...discOrder(i)].sort()).toEqual(["C", "D", "I", "S"]); });
  const pick = (most: Sty, least: Sty): Record<number, DiscPick> => Object.fromEntries(DISC_SETS.map((_, i) => [i, { most, least }]));
  it("always choosing D most and S least gives a pure D with ipsative sum zero", () => {
    const r = scoreDisc(pick("D", "S"));
    expect(r.raw).toEqual({ D: 20, I: 0, S: -20, C: 0 }); expect(r.primary).toBe("D"); expect(r.sector).toBe("D");
    expect(Object.values(r.raw).reduce((a, c) => a + c, 0)).toBe(0);
  });
  it("places each pure style in its own sector", () => {
    expect(scoreDisc(pick("I", "C")).sector).toBe("I");
    expect(scoreDisc(pick("S", "D")).sector).toBe("S");
    expect(scoreDisc(pick("C", "I")).sector).toBe("C");
    expect(scoreDisc(pick("D", "S")).sector).toBe("D");
  });
  it("D and I together land on the Di blend", () => {
    const p: Record<number, DiscPick> = {};
    DISC_SETS.forEach((_, i) => { p[i] = i % 2 ? { most: "D", least: "C" } : { most: "I", least: "S" }; });
    expect(scoreDisc(p).sector).toBe("Di");
  });
  it("ignores incomplete or same-letter picks", () => { expect(scoreDisc({ 0: { most: "D", least: "D" }, 1: { most: "D" } }).answered).toBe(0); });
});
