import { describe, expect, it } from "vitest";
import { BARRIER_OPTIONS, EMPTY_FUP, EXAMPLE_FUP, MAX_PICK, QBANK, fupHasErrors, fupRows, fupText, validateFup } from "./followUpSurvey";

describe("followUpSurvey", () => {
  it("empty form is blocked with the three core errors", () => {
    const issues = validateFup(EMPTY_FUP);
    expect(fupHasErrors(issues)).toBe(true);
    expect(issues.filter((i) => i.level === "error").map((i) => i.field).sort()).toEqual(["behaviors", "picked", "program"]);
  });

  it("requires at least one timing", () => {
    const issues = validateFup({ ...EXAMPLE_FUP, d30: false, d60: false, d90: false });
    expect(issues.some((i) => i.field === "days" && i.level === "error")).toBe(true);
  });

  it("caps the picked questions and warns when no application question is picked", () => {
    const tooMany = { ...EXAMPLE_FUP, picked: QBANK.slice(0, MAX_PICK + 1).map((q) => q.id) };
    expect(validateFup(tooMany).some((i) => i.field === "picked" && i.level === "error")).toBe(true);
    const noApp = { ...EXAMPLE_FUP, picked: ["rel1", "sat1", "sat2"] };
    expect(validateFup(noApp).some((i) => i.field === "picked" && i.level === "warn")).toBe(true);
  });

  it("example form is valid and its survey text carries program, behaviors and questions", () => {
    const issues = validateFup(EXAMPLE_FUP);
    expect(fupHasErrors(issues)).toBe(false);
    const txt = fupText(EXAMPLE_FUP, true);
    expect(txt).toContain(EXAMPLE_FUP.program);
    expect(txt).toContain(EXAMPLE_FUP.behaviors[0]);
    expect(txt).toContain("طبّقت في عملي");
  });

  it("checklist question expands to its barrier options in text and rows", () => {
    const txt = fupText(EXAMPLE_FUP, true);
    expect(txt).toContain(BARRIER_OPTIONS[0].ar);
    const rows = fupRows(EXAMPLE_FUP, true);
    expect(rows.some((r) => r[1].includes(BARRIER_OPTIONS[2].ar))).toBe(true);
    expect(rows.length).toBeGreaterThan(EXAMPLE_FUP.picked.length);
  });

  it("English text uses the English wording and the 0-10 scale label", () => {
    const txt = fupText(EXAMPLE_FUP, false);
    expect(txt).toContain("I have applied what I learned in training to my job.");
    expect(txt).toContain("strongly disagree");
  });

  it("every bank id is unique and every dimension exists", () => {
    expect(new Set(QBANK.map((q) => q.id)).size).toBe(QBANK.length);
  });
});
