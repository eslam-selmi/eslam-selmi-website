import { describe, it, expect } from "vitest";
import { evaluate, spreadEven, flagsOf, hm, EMPTY_MOD, type Plan } from "./outline";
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
  it("formats minutes as h:mm", () => { expect(hm(150)).toBe("2:30"); expect(hm(5)).toBe("0:05"); });
});
