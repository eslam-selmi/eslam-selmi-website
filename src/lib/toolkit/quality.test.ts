import { describe, expect, it } from "vitest";
import { ITEMS, QUALITY_SAMPLE, summarize } from "./quality";
describe("material quality", () => {
  it("has 13 unique items across three groups", () => { expect(ITEMS).toHaveLength(13); expect(new Set(ITEMS.map((i) => i.id)).size).toBe(13); expect(new Set(ITEMS.map((i) => i.group)).size).toBe(3); });
  it("slide items name a Mayer principle and the rest are marked ours", () => { for (const i of ITEMS) expect(i.group === "slides" ? i.srcEn.startsWith("Mayer") : i.srcEn === "Ours").toBe(true); });
  it("nothing answered gives no percent", () => { const s = summarize({}); expect(s.pct).toBeNull(); expect(s.answered).toBe(0); });
  it("sample by hand: 7 yes, 2 partly, 3 no, 1 n/a, 12 applicable, (7+1)/12 = 67%", () => { const s = summarize(QUALITY_SAMPLE); expect(s).toMatchObject({ yes: 7, partly: 2, no: 3, na: 1, applicable: 12, pct: 67 }); expect(s.gaps.map((g) => g.id)).toEqual(["s3", "s5", "x2"]); });
  it("not applicable items are left out of the percent", () => { expect(summarize({ s1: "yes", s2: "na" }).pct).toBe(100); });
  it("all partly is 50", () => { expect(summarize({ s1: "partly", s2: "partly" }).pct).toBe(50); });
});
