import { describe, it, expect } from "vitest";
import { rank, blankNeed } from "./needsCheck";
describe("needs check", () => {
  it("orders by gap, keeps input order on ties, skips unrated", () => {
    const r = rank([{ ...blankNeed(), name: "A", cur: "2", tgt: "3" }, { ...blankNeed(), name: "B", cur: "0", tgt: "3" }, { ...blankNeed(), name: "C", cur: "1", tgt: "2" }, { ...blankNeed(), name: "D", cur: "x", tgt: "2" }, { ...blankNeed(), name: "E", cur: "4", tgt: "3" }]);
    expect(r.ranked.map((x) => x.name)).toEqual(["B", "A", "C", "E"]);
    expect(r.ranked.map((x) => x.gap)).toEqual([3, 1, 1, -1]);
    expect(r.skipped).toEqual(["D"]); expect(r.belowTarget).toBe(3);
  });
});
