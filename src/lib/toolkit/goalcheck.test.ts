import { describe, it, expect } from "vitest";
import { checkGoal } from "./goalcheck";
const base = { goal: "", who: "", when: "", measure: "", specificOk: false, realisticOk: false };
describe("goal check (Doran 1981 SMART)", () => {
  it("empty input meets nothing", () => { const r = checkGoal(base); expect(r.count).toBe(0); expect(r.missing).toEqual(["S", "M", "A", "R", "T"]); });
  it("a full goal meets all five", () => {
    const r = checkGoal({ goal: "Cut onboarding time for new trainers", who: "Training lead", when: "within 3 months", measure: "from 10 days to 6 days", specificOk: true, realisticOk: true });
    expect(r.count).toBe(5); expect(r.missing).toEqual([]); expect(r.rewrite).toContain("Training lead");
  });
  it("a measure without any number does not count", () => { expect(checkGoal({ ...base, goal: "Improve quality", measure: "better feedback" }).met.M).toBe(false); });
  it("Arabic period and Arabic-Indic digits count", () => {
    const r = checkGoal({ ...base, goal: "رفع الرضا", when: "خلال ٣ أشهر", measure: "٨٥٪ رضا" });
    expect(r.met.T).toBe(true); expect(r.met.M).toBe(true);
  });
  it("counterexamples: keywords alone are not a deadline, a stray digit is only a signal", () => {
    expect(checkGoal({ ...base, goal: "x", when: "خلال" }).met.T).toBe(false);
    expect(checkGoal({ ...base, goal: "x", when: "by the end" }).met.T).toBe(false);
    expect(checkGoal({ ...base, goal: "x", when: "weekly" }).met.T).toBe(false);
    expect(checkGoal({ ...base, goal: "x", when: "room 4" }).met.T).toBe(false);
    expect(checkGoal({ ...base, goal: "x", when: "31/12/2026" }).met.T).toBe(true);
    expect(checkGoal({ ...base, goal: "x", when: "Q3" }).met.T).toBe(true);
    // documented limit: any number in the measure passes, even an irrelevant one
    expect(checkGoal({ ...base, goal: "Improve team 2", measure: "better feedback from team 2" }).met.M).toBe(true);
  });
  it("a time field with no date or period is flagged", () => { expect(checkGoal({ ...base, goal: "x", when: "soon" }).met.T).toBe(false); });
});
