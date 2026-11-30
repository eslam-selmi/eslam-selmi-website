import { describe, it, expect } from "vitest";
import { check, vagueIndicator } from "./roleProfile";
describe("role profile check", () => {
  it("counts complete, missing and repeated indicators", () => {
    const r = check({ role: "R", levels: 4, comps: [
      { name: "A", def: "", req: "3", ind: ["a", "b", "c", "d", ""] },
      { name: "B", def: "", req: "", ind: ["x", "x ", "", "y", ""] },
      { name: "", def: "", req: "", ind: ["", "", "", "", ""] }] });
    expect(r.used).toBe(2); expect(r.complete).toBe(1);
    expect(r.rows[1]).toMatchObject({ filled: 3, missingLevels: [3], duplicateLevels: [1, 2], reqOk: false });
  });
  it("five levels need the fifth text and accept required 5", () => {
    const r = check({ role: "R", levels: 5, comps: [{ name: "A", def: "", req: "5", ind: ["a", "b", "c", "d", "e"] }, { name: "B", def: "", req: "5", ind: ["a", "b", "c", "d", ""] }] });
    expect(r.complete).toBe(1); expect(r.rows[1].missingLevels).toEqual([5]);
  });
});

describe("observable wording hint", () => {
  it("flags inner-state verbs in both languages, passes observable ones, ignores empty", () => {
    expect(vagueIndicator("يفهم أساسيات التخطيط")).toBe(true);
    expect(vagueIndicator("understands the planning basics")).toBe(true);
    expect(vagueIndicator("يشرح الخطة لفريقه")).toBe(false);
    expect(vagueIndicator("presents the plan to the team")).toBe(false);
    expect(vagueIndicator("")).toBe(false);
    expect(vagueIndicator("   ")).toBe(false);
  });
});
