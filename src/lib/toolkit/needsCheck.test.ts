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

import { planLines } from "./needsCheck";
describe("planLines", () => {
  it("lists only below-target needs with the training and timing the user typed", () => {
    const r = rank([{ ...blankNeed(), name: "A", cur: "1", tgt: "3", train: "Course", when: "short" }, { ...blankNeed(), name: "B", cur: "3", tgt: "3" }]);
    expect(planLines(r.ranked, "en")).toEqual(["A: from 1 to 3 | Training: Course | When: Short term (within 6 months)"]);
    expect(planLines(r.ranked, "ar")[0].startsWith("A: من 1 إلى 3 | التدريب: Course")).toBe(true);
  });
});
