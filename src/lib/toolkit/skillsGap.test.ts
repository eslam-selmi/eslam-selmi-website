import { describe, it, expect } from "vitest";
import { compute, cellGap, cellState, LEVEL_ANCHORS, MAX_LEVEL } from "./skillsGap";
const m = { skills: [{ name: "A", req: "3" }, { name: "B", req: "2" }, { name: "C", req: "0" }], people: [{ name: "P1", lv: ["1", "2", "4"] }, { name: "P2", lv: ["3", "1", ""] }] };
describe("skills gap", () => {
  it("gap and state", () => { expect(cellGap("3", "1")).toBe(2); expect(cellState("3", "1")).toBe("gap2"); expect(cellState("3", "2")).toBe("gap1"); expect(cellState("2", "4")).toBe("ok"); expect(cellState("2", "")).toBe("empty"); expect(cellGap("2", "7")).toBeNull(); });
  it("per person and priority", () => {
    const r = compute(m);
    expect(r.people[0]).toMatchObject({ totalGap: 2, below: 1, coverage: 60 });
    expect(r.people[1]).toMatchObject({ totalGap: 1, below: 1, coverage: 80 });
    expect(r.priority.map((s) => s.name)).toEqual(["A", "B"]);
    expect(r.overall).toBe(70);
  });
});

import { personGaps } from "./skillsGap";
describe("personGaps", () => {
  const m = { skills: [{ name: "A", req: "3" }, { name: "B", req: "4" }, { name: "C", req: "2" }, { name: " ", req: "4" }], people: [{ name: "P", lv: ["2", "1", "2", "0"] }, { name: "Q", lv: ["x", "", "1", ""] }] };
  it("orders by gap size and skips ok, blank and invalid cells", () => {
    expect(personGaps(m, 0).map((g) => [g.skill, g.gap])).toEqual([["B", 3], ["A", 1]]);
    expect(personGaps(m, 1).map((g) => g.skill)).toEqual(["C"]);
    expect(personGaps(m, 9)).toEqual([]);
  });
});

describe("level anchors", () => {
  it("covers every level from 0 to MAX_LEVEL in both languages", () => {
    expect(LEVEL_ANCHORS).toHaveLength(MAX_LEVEL + 1);
    LEVEL_ANCHORS.forEach((a) => { expect(a.ar.length).toBeGreaterThan(3); expect(a.en.length).toBeGreaterThan(3); });
  });
});
