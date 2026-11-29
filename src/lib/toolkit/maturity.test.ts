import { describe, it, expect } from "vitest";
import { evaluate, key, PHASES } from "./maturity";
describe("maturity", () => {
  it("nothing answered gives no working phase", () => { expect(evaluate({}).working).toBeNull(); });
  it("working phase is the first not fully yes; partly counts half", () => {
    const a: Record<string, "yes" | "partly" | "no"> = {};
    PHASES[0].actions.forEach((_, i) => (a[key("awareness", i)] = "yes"));
    a[key("foundation", 0)] = "yes"; a[key("foundation", 1)] = "partly"; a[key("foundation", 2)] = "no";
    const r = evaluate(a);
    expect(r.working).toBe("foundation");
    expect(r.phases[0]).toMatchObject({ met: true, pct: 100 });
    expect(r.phases[1]).toMatchObject({ yes: 1, partly: 1, no: 1, blank: 2, pct: 30 });
    expect(r.gaps.map((g) => g.index)).toEqual([1, 2, 3, 4]);
    expect(r.answered).toBe(7);
  });
  it("all yes means leading", () => {
    const a: Record<string, "yes"> = {}; PHASES.forEach((p) => p.actions.forEach((_, i) => (a[key(p.id, i)] = "yes")));
    expect(evaluate(a).working).toBe("leading");
  });
});
