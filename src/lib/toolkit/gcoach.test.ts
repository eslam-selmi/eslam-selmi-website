import { describe, it, expect } from "vitest";
import { GROW_SAMPLE, GROW_SAMPLE_AR, STAGES, answeredCount } from "./grow";
import { ONE_SAMPLE, actionStats, validDate } from "./oneonone";
import { progress, starterTasks } from "./ninety";
describe("GROW", () => {
  it("four stages with 18 questions, both languages filled", () => { expect(STAGES.map((s) => s.letter).join("")).toBe("GROW"); expect(answeredCount({}).total).toBe(18); expect(STAGES.every((s) => s.q.every((q) => q.ar && q.en))).toBe(true); });
  it("counts only non-blank notes", () => { expect(answeredCount(GROW_SAMPLE).answered).toBe(6); expect(answeredCount(GROW_SAMPLE_AR).answered).toBe(6); expect(answeredCount({ "goal-0": "   " }).answered).toBe(0); });
});
describe("1:1 action log", () => {
  it("sample: 1 done, 1 open, overdue depends on today", () => {
    expect(actionStats(ONE_SAMPLE.en, "2027-01-15")).toEqual({ total: 2, done: 1, open: 1, overdue: 0 });
    expect(actionStats(ONE_SAMPLE.en, "2027-02-01")).toEqual({ total: 2, done: 1, open: 1, overdue: 1 });
  });
  it("counterexample: a done action is never overdue, an invalid or missing due date never counts as overdue, blank rows skipped", () => {
    expect(actionStats([{ text: "a", owner: "", due: "2020-01-01", done: true }, { text: "b", owner: "", due: "2027-02-30", done: false }, { text: "c", owner: "", due: "", done: false }, { text: "", owner: "", due: "2020-01-01", done: false }], "2027-01-01")).toEqual({ total: 3, done: 1, open: 2, overdue: 0 });
    expect(validDate("2027-02-29")).toBe(false);
  });
});
describe("first 90 days", () => {
  it("starter list has 9 tasks, 3 per phase, none done", () => { const t = starterTasks("en"); expect(t.length).toBe(9); expect(progress(t)).toMatchObject({ total: 9, done: 0, pct: 0 }); });
  it("progress counts done tasks per phase and ignores blank tasks", () => {
    const t = starterTasks("ar").map((x, i) => ({ ...x, done: i < 4 })); t.push({ id: 99, phase: "d90", text: " ", done: true });
    const p = progress(t); expect(p.done).toBe(4); expect(p.pct).toBe(44); expect(p.byPhase.d30).toEqual({ total: 3, done: 3 }); expect(p.byPhase.d60).toEqual({ total: 3, done: 1 });
  });
});
