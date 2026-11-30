import { describe, expect, it } from "vitest";
import { FACTORS, analyze, emptyBem, BEM_SAMPLE, anchorFor } from "./bem";
describe("bem", () => {
  it("lists the six factors in Gilbert's order", () => { expect(FACTORS.map((f) => f.id)).toEqual(["data", "instruments", "incentives", "knowledge", "capacity", "motives"]); });
  it("nothing rated gives none and no weak factor", () => { const r = analyze(emptyBem()); expect(r.state).toBe("none"); expect(r.weak).toEqual([]); expect(r.average).toBeNull(); });
  it("weak factors are rated 1 or 2 and come in Gilbert's order", () => { const f = emptyBem(); f.ratings.motives = 1; f.ratings.data = 2; f.ratings.knowledge = 3; const r = analyze(f); expect(r.weak.map((x) => x.id)).toEqual(["data", "motives"]); expect(r.state).toBe("partial"); expect(r.missing).toHaveLength(3); });
  it("an unrated factor is never weak", () => { const f = emptyBem(); f.ratings.capacity = 5; expect(analyze(f).weak).toEqual([]); });
  it("sample gives data and instruments, average 3.2", () => { const r = analyze(BEM_SAMPLE("en")); expect(r.weak.map((x) => x.id)).toEqual(["data", "instruments"]); expect(r.average).toBe(3.2); expect(r.state).toBe("complete"); });
  it("splits environment and person averages and leaves them null when unrated", () => { const r = analyze(BEM_SAMPLE("en")); expect(r.envAverage).toBe(2.7); expect(r.personAverage).toBe(3.7); const e = analyze(emptyBem()); expect(e.envAverage).toBeNull(); expect(e.personAverage).toBeNull(); });
  it("anchors exist only for 1, 3, 5 in both languages", () => { expect(anchorFor("data", 1, "ar")).toContain("لا يعرف"); expect(anchorFor("data", 5, "en")).toContain("feedback"); expect(anchorFor("data", 2, "ar")).toBeNull(); expect(anchorFor("data", 0, "en")).toBeNull(); for (const f of FACTORS) { expect(anchorFor(f.id, 3, "ar")).toBeTruthy(); expect(anchorFor(f.id, 3, "en")).toBeTruthy(); } });
});

import { bemNext } from "./bem";
describe("bemNext", () => {
  it("maps weak factors to tools and is empty for environment-only weak factors other than information", () => {
    expect(bemNext([{ id: "data" }, { id: "knowledge" }]).map((n) => n.tool)).toEqual(["t4", "t3", "t26"]);
    expect(bemNext([{ id: "capacity" }]).map((n) => n.tool)).toEqual(["t3", "t26"]);
    expect(bemNext([{ id: "instruments" }, { id: "incentives" }, { id: "motives" }])).toEqual([]);
  });
});
