import { describe, it, expect } from "vitest";
import { AREAS, evaluateSelf } from "./trainerSelf";
describe("trainer self-assessment", () => {
  it("has four areas and a rating per item", () => { expect(AREAS.map((a) => a.id)).toEqual(["analysis", "design", "delivery", "measurement"]); });
  it("averages rated items, names the lowest area and lists priorities", () => {
    const r = evaluateSelf({ "analysis:0": 4, "analysis:1": 3, "design:0": 2, "design:1": 1, "design:2": 3, "measurement:0": 2 });
    expect(r.areas[0].avg).toBe(3.5); expect(r.areas[1].avg).toBe(2); expect(r.areas[2].avg).toBeNull(); expect(r.areas[3].avg).toBe(2);
    expect(r.rated).toBe(6); expect(r.lowest).toBe("design");
    expect(r.priorities.map((p) => `${p.area}:${p.index}`)).toEqual(["design:1", "design:0", "measurement:0"]);
  });
  it("no lowest area with a single rated area", () => { expect(evaluateSelf({ "analysis:0": 1 }).lowest).toBeNull(); });
});
