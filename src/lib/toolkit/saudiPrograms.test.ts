import { describe, it, expect } from "vitest";
import { tamheerCheck, PROGRAMS } from "./saudiPrograms";
describe("saudi programs", () => {
  it("caps at 10% and 100", () => {
    expect(tamheerCheck("private", 50, 5, "medium-green-up", 3)?.cap).toBe(5);
    expect(tamheerCheck("private", 2000, 5, "medium-green-up", 3)?.cap).toBe(100);
    expect(tamheerCheck("private", 25, 3, "unknown", 3)).toMatchObject({ cap: 2, raw: 2.5, over: true, nitaqat: "confirm" });
  });
  it("stipend uses 3000 and only for 3 to 6 months", () => {
    expect(tamheerCheck("private", 100, 2, "medium-green-up", 6)?.stipend).toBe(36000);
    expect(tamheerCheck("private", 100, 2, "medium-green-up", 8)?.stipend).toBeNull();
  });
  it("government skips nitaqat; bad input is null", () => { expect(tamheerCheck("gov", 100, 1, "unknown", 3)?.nitaqat).toBe("na"); expect(tamheerCheck("private", 0, 1, "unknown", 3)).toBeNull(); });
  it("every program has both languages, its own official page and a date", () => { expect(PROGRAMS.every((p) => p.url.startsWith("https://www.hrdf.org.sa/") && /^\d{4}-\d{2}-\d{2}$/.test(p.updated))).toBe(true); expect(PROGRAMS.every((p) => p.ar_f.length && p.en_f.length === p.ar_f.length)).toBe(true); });
});
