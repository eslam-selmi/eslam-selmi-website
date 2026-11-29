import { describe, expect, it } from "vitest";
import { DELEGATE_SAMPLE, ITEMS, STEPS, summarize } from "./delegate";
describe("delegation readiness", () => {
  it("has 16 unique items across the five steps in order", () => { expect(ITEMS).toHaveLength(16); expect(new Set(ITEMS.map((i) => i.id)).size).toBe(16); expect(STEPS.map((s) => s.id)).toEqual(["task", "person", "time", "talk", "follow"]); for (const s of STEPS) expect(ITEMS.some((i) => i.step === s.id)).toBe(true); });
  it("every item has advice in both languages", () => { for (const i of ITEMS) { expect(i.advAr.length).toBeGreaterThan(5); expect(i.advEn.length).toBeGreaterThan(5); } });
  it("nothing answered gives nothing open", () => { const s = summarize({}); expect(s.answered).toBe(0); expect(s.open).toEqual([]); });
  it("sample by hand: 9 yes, 5 no, 1 unsure, 1 unanswered", () => { const s = summarize(DELEGATE_SAMPLE); expect(s).toMatchObject({ yes: 9, no: 5, unsure: 1, answered: 15 }); expect(s.open.map((o) => o.id)).toEqual(["p2", "m1", "m3", "t2", "t4", "f1"]); });
});
