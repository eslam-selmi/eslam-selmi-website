import { describe, it, expect } from "vitest";
import { checkOkr, gradeKr } from "./okr";
const kr = (text: string, start = "", target = "", current = "") => ({ text, start, target, current });
describe("OKR check (Google re:Work guide)", () => {
  it("grades a key result from start, target and current, clamped 0 to 1", () => {
    expect(gradeKr(kr("x", "0", "6", "3"))).toBe(0.5);
    expect(gradeKr(kr("x", "10", "6", "8"))).toBe(0.5); // lower is better works
    expect(gradeKr(kr("x", "0", "6", "9"))).toBe(1);
    expect(gradeKr(kr("x", "0", "6", "-2"))).toBe(0);
    expect(gradeKr(kr("x", "5", "5", "5"))).toBeNull();
    expect(gradeKr(kr("x", "", "6", "3"))).toBeNull();
  });
  it("objective grade is the rough average and the zone follows the 0.6 to 0.7 range", () => {
    const o = { objective: "Launch the new onboarding", krs: [kr("a 1", "0", "10", "7"), kr("b 2", "0", "10", "6"), kr("c 3", "0", "10", "7")] };
    expect(checkOkr(o)).toMatchObject({ grade: 0.67, zone: "sweet" });
    expect(checkOkr({ ...o, krs: [kr("a 1", "0", "10", "3")] }).zone).toBe("below");
    expect(checkOkr({ ...o, krs: [kr("a 1", "0", "10", "9")] }).zone).toBe("above");
  });
  it("flags maintain-style objectives and activity key results", () => {
    const r = checkOkr({ objective: "Maintain market position", krs: [kr("Consult 5 clients"), kr("Publish satisfaction at 85% by March 7")] });
    expect(r.notes.map((n) => n.kind)).toContain("maint"); expect(r.notes.find((n) => n.kind === "activity")?.n).toBe(1);
  });
  it("counterexamples: an activity word inside a different word is not flagged, and a key result with no number is noted", () => {
    expect(checkOkr({ objective: "Ship feature Y", krs: [kr("Helpful docs reach 90% coverage", "0", "90", "0")] }).notes.some((n) => n.kind === "activity")).toBe(false);
    expect(checkOkr({ objective: "Ship feature Y", krs: [kr("Better onboarding")] }).notes.some((n) => n.kind === "no-number")).toBe(true);
  });
  it("empty objective and no key results are flagged; fewer than three key results is only a note", () => {
    expect(checkOkr({ objective: "", krs: [kr("")] }).notes.map((n) => n.kind)).toEqual(["no-objective", "no-kr"]);
    expect(checkOkr({ objective: "Ship", krs: [kr("x 1")] }).notes.map((n) => n.kind)).toContain("few");
  });
});
