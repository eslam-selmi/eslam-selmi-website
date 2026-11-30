import { describe, it, expect } from "vitest";
import { topicsOf, evaluate, spreadEven, flagsOf, hm, EMPTY_MOD, type Plan } from "./outline";
const mod = (o: Partial<typeof EMPTY_MOD>) => ({ ...EMPTY_MOD, ...o });
describe("training package outline", () => {
  it("lays modules end to end and compares with the available time", () => {
    const p: Plan = { title: "x", total: 180, seq: "tasks", mods: [mod({ min: 60 }), mod({ min: 90, supplies: "Projector, Cards\nProjector" })] };
    const r = evaluate(p);
    expect(r.rows.map((x) => [x.start, x.end])).toEqual([[0, 60], [60, 150]]);
    expect(r.sum).toBe(150); expect(r.diff).toBe(-30); expect(r.supplies).toEqual(["Projector", "Cards"]);
  });
  it("no comparison when no total is given", () => { expect(evaluate({ title: "", total: 0, seq: "topic", mods: [mod({ min: 10 })] }).diff).toBeNull(); });
  it("flags missing parts and a module with no way to check understanding", () => {
    expect(flagsOf(mod({}))).toEqual(["title", "obj", "min", "acts"]);
    expect(flagsOf(mod({ title: "a", obj: "b", min: 5, acts: ["SAY", "DISCUSS"] }))).toEqual(["check"]);
    expect(flagsOf(mod({ title: "a", obj: "b", min: 5, acts: ["SAY", "ASK"] }))).toEqual([]);
  });
  it("spreads minutes evenly with the remainder to the first modules", () => {
    expect(spreadEven({ title: "", total: 100, seq: "tasks", mods: [mod({}), mod({}), mod({})] }).mods.map((m) => m.min)).toEqual([34, 33, 33]);
  });
  it("lays lessons inside their module and flags a lesson total that differs from the module minutes", () => {
    const p: Plan = { title: "", total: 0, seq: "tasks", mods: [mod({ title: "a", obj: "b", min: 60, acts: ["ASK"], lessons: [{ title: "x", min: 20 }, { title: "y", min: 30 }] }), mod({ min: 10 })] };
    const r = evaluate(p);
    expect(r.rows[0].lessons.map((x) => [x.start, x.end])).toEqual([[0, 20], [20, 50]]);
    expect(r.rows[0].flags).toEqual(["lessons"]); expect(r.rows[1].lessons).toEqual([]);
  });
  it("formats minutes as h:mm", () => { expect(hm(150)).toBe("2:30"); expect(hm(5)).toBe("0:05"); });
});

describe("topics under a lesson", () => {
  it("keeps one topic per non-blank line, trimmed, at most 10", () => {
    expect(topicsOf({ title: "x", min: 5, topics: " a \n\n b\n" })).toEqual(["a", "b"]);
    expect(topicsOf({ title: "x", min: 5, topics: Array.from({ length: 14 }, (_, i) => "t" + i).join("\n") }).length).toBe(10);
    expect(topicsOf({ title: "x", min: 5 })).toEqual([]);
  });
});
