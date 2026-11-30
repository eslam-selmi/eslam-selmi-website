import { describe, expect, it } from "vitest";
import { EMPTY_STORY, EXAMPLE_STORY, STORY_QUESTIONS, storyHasErrors, storyRows, storyText, validateStory } from "./successStory";

describe("successStory", () => {
  it("empty form is blocked", () => {
    const issues = validateStory(EMPTY_STORY);
    expect(storyHasErrors(issues)).toBe(true);
    expect(issues.filter((i) => i.level === "error").map((i) => i.field).sort()).toEqual(["best", "cases", "impact", "program", "worst"]);
  });

  it("rejects strongest and weakest being the same case", () => {
    const issues = validateStory({ ...EXAMPLE_STORY, best: "0", worst: "0" });
    expect(issues.some((i) => i.field === "best" && i.level === "error")).toBe(true);
  });

  it("example form is valid and documents the strongest case", () => {
    expect(storyHasErrors(validateStory(EXAMPLE_STORY))).toBe(false);
    const txt = storyText(EXAMPLE_STORY, true);
    expect(txt).toContain("مدير المبيعات");
    expect(txt).toContain(STORY_QUESTIONS[0].ar);
    expect(txt).toContain("أنجح حالة");
    expect(txt).toContain("أضعف حالة");
  });

  it("rows tag strongest and weakest and carry the four answers", () => {
    const rows = storyRows(EXAMPLE_STORY, false);
    expect(rows.some((r) => r[0].includes("strongest"))).toBe(true);
    expect(rows.some((r) => r[0].includes("weakest"))).toBe(true);
    expect(rows.filter((r) => r[0].startsWith("Strongest case"))).toHaveLength(4);
  });

  it("a single case is not enough", () => {
    const f = { ...EXAMPLE_STORY, cases: [EXAMPLE_STORY.cases[0], { name: "", degree: "", notes: "" }, { name: "", degree: "", notes: "" }] as typeof EXAMPLE_STORY.cases, worst: "" };
    expect(storyHasErrors(validateStory(f))).toBe(true);
  });
});
