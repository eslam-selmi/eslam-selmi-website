import { describe, it, expect } from "vitest";
import { check } from "./roleProfile";
describe("role profile check", () => {
  it("counts complete, missing and repeated indicators", () => {
    const r = check({ role: "R", comps: [
      { name: "A", def: "", req: "3", ind: ["a", "b", "c", "d"] },
      { name: "B", def: "", req: "", ind: ["x", "x ", "", "y"] },
      { name: "", def: "", req: "", ind: ["", "", "", ""] }] });
    expect(r.used).toBe(2); expect(r.complete).toBe(1);
    expect(r.rows[1]).toMatchObject({ filled: 3, missingLevels: [3], duplicateLevels: [1, 2], reqOk: false });
  });
});
