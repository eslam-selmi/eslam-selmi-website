import { describe, it, expect } from "vitest";
import { compute, cellGap, cellState } from "./skillsGap";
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
