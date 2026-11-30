import { describe, it, expect } from "vitest";
import { TERMS, search } from "./glossary";
describe("glossary", () => {
  it("has unique English terms and every field filled", () => { expect(new Set(TERMS.map((t) => t.en)).size).toBe(TERMS.length); expect(TERMS.every((t) => t.en && t.ar && t.dAr && t.dEn)).toBe(true); });
  it("finds by English term, Arabic term and definition text", () => {
    expect(search("addie").map((t) => t.en)).toEqual(["ADDIE"]);
    expect(search("الكفاءة").map((t) => t.en)).toContain("Competence");
    expect(search("kolb").map((t) => t.en)).toEqual(["Learning style"]);
  });
  it("ignores Arabic diacritics and hamza forms; empty query returns all", () => { expect(search("الاحتياجات").length).toBeGreaterThanOrEqual(2); expect(search("").length).toBe(TERMS.length); });
});
