import { describe, it, expect } from "vitest";
import { SAMPLE_QUIZ_AR, emptyTally, newQuestion, normalizeQuiz, tallyIssue, tallyRows, validateQuiz, type Quiz } from "./pretest";

describe("pre/post test builder", () => {
  it("sample quiz is valid and normalizes unchanged", () => {
    expect(validateQuiz(SAMPLE_QUIZ_AR)).toEqual([]);
    const n = normalizeQuiz(SAMPLE_QUIZ_AR);
    expect(n.questions.length).toBe(3);
    expect(n.questions[1].correct).toBe(3);
  });
  it("catches missing title, question text, choices and unwritten correct choice", () => {
    const q: Quiz = { title: "", questions: [newQuestion()] };
    const issues = validateQuiz(q);
    expect(issues.some((x) => x.ar.includes("عنوان"))).toBe(true);
    expect(issues.some((x) => x.ar.includes("نص السؤال"))).toBe(true);
    expect(issues.some((x) => x.ar.includes("خيارين"))).toBe(true);
    const half: Quiz = { title: "x", questions: [{ ...newQuestion(), text: "سؤال", choices: ["أ", "ب", "", ""], correct: 3, why: "" }] };
    expect(validateQuiz(half).some((x) => x.ar.includes("الإجابة الصحيحة"))).toBe(true);
  });
  it("drops empty choices and remaps the correct index", () => {
    const q: Quiz = { title: "x", questions: [{ id: "a", text: "سؤال", choices: ["", "خيار أ", "خيار ب", ""], correct: 2, why: "" }] };
    const n = normalizeQuiz(q);
    expect(n.questions[0].choices).toEqual(["خيار أ", "خيار ب"]);
    expect(n.questions[0].correct).toBe(1);
  });
  it("computes per-question and overall improvement", () => {
    const t = emptyTally(SAMPLE_QUIZ_AR);
    t.nBefore = "20"; t.nAfter = "18";
    t.before = { q1: "8", q2: "10", q3: "6" };
    t.after = { q1: "15", q2: "14", q3: "12" };
    const rows = tallyRows(SAMPLE_QUIZ_AR, t);
    expect(rows[0]).toMatchObject({ beforePct: 40, afterPct: 83.3, delta: 43.3 });
    const overallBefore = (8 + 10 + 6) / (20 * 3), overallAfter = (15 + 14 + 12) / (18 * 3);
    expect(Math.round(overallBefore * 1000) / 10).toBe(40);
    expect(Math.round(overallAfter * 1000) / 10).toBe(75.9);
    expect(tallyIssue(SAMPLE_QUIZ_AR, t, true)).toBeNull();
  });
  it("flags missing counts and counts over the trainee number", () => {
    const t = emptyTally(SAMPLE_QUIZ_AR);
    expect(tallyIssue(SAMPLE_QUIZ_AR, t, true)).toContain("عدد المتدربين");
    t.nBefore = "5"; t.nAfter = "5"; t.before = { q1: "9", q2: "0", q3: "0" };
    expect(tallyIssue(SAMPLE_QUIZ_AR, t, true)).toContain("أكبر");
  });
});
