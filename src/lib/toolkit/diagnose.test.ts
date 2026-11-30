import { describe, it, expect } from "vitest";
import { EMPTY_DIAG, briefText, diagnose, normalizeAnswers, visibleQuestions, type DiagForm, type QId, type Ans } from "./diagnose";
const mk = (over: Partial<Record<QId, Ans>>, gap = "التقارير تتأخر"): DiagForm => ({ ...EMPTY_DIAG, gap, ans: { matters: "yes", clear: "yes", couldDo: "yes", usedTo: "", oftenUsed: "", resources: "yes", punished: "no", rewardedWrong: "no", feedback: "yes", ...over } });
describe("diagnose", () => {
  it("is incomplete without a gap or with unanswered questions", () => { expect(diagnose(EMPTY_DIAG).verdict).toBe("incomplete"); expect(diagnose(mk({}, "")).verdict).toBe("incomplete"); expect(diagnose(mk({ feedback: "" })).missing).toEqual(["feedback"]); });
  it("monitor when not important", () => { expect(diagnose(mk({ matters: "no" })).verdict).toBe("monitor"); });
  it("pure skill gap is a training problem, formal when never done well", () => { const r = diagnose(mk({ couldDo: "no", usedTo: "no" })); expect(r.verdict).toBe("training"); expect(r.trainingKind).toBe("formal"); });
  it("skill gap with unclear expectations is training-plus", () => { expect(diagnose(mk({ couldDo: "no", usedTo: "no", clear: "no" })).verdict).toBe("training-plus"); });
  it("could do it => not training when another cause exists", () => { const r = diagnose(mk({ resources: "no", punished: "yes" })); expect(r.verdict).toBe("not-training"); expect(r.causes.map((c) => c.cause)).toEqual(["obstacles", "consequences"]); });
  it("used to do it: practice when rare, feedback when often", () => { expect(diagnose(mk({ couldDo: "no", usedTo: "yes", oftenUsed: "no" })).trainingKind).toBe("practice"); expect(diagnose(mk({ couldDo: "no", usedTo: "yes", oftenUsed: "yes" })).trainingKind).toBe("feedback"); });
  it("follow-up questions only appear when relevant", () => { expect(visibleQuestions(mk({}).ans).some((q) => q.id === "usedTo")).toBe(false); expect(visibleQuestions(mk({ couldDo: "no" }).ans).some((q) => q.id === "usedTo")).toBe(true); });
  it("all-fine answers give unclear, unsure answers are listed to check", () => { expect(diagnose(mk({})).verdict).toBe("unclear"); const r = diagnose(mk({ resources: "unsure" })); expect(r.check.length).toBe(1); expect(r.verdict).toBe("unclear"); });
  it("brief has gap, result and actions in both languages; empty when incomplete", () => { const f = mk({ resources: "no" }); const r = diagnose(f); expect(briefText(f, r, "en")).toContain("Not a training problem"); expect(briefText(f, r, "ar")).toContain("ليست مشكلة تدريب"); expect(briefText(EMPTY_DIAG, diagnose(EMPTY_DIAG), "en")).toBe(""); });
  it("skill unknown with other causes is only 'probably not training' and provisional", () => { const r = diagnose(mk({ couldDo: "unsure", resources: "no" })); expect(r.verdict).toBe("likely-not-training"); expect(r.provisional).toBe(true); expect(briefText(mk({ couldDo: "unsure", resources: "no" }), r, "en")).toContain("provisional"); expect(briefText(mk({ couldDo: "unsure", resources: "no" }), r, "en")).not.toContain("Result: Not a training problem"); });
  it("unsure consequences keep a not-training verdict but mark it provisional", () => { const r = diagnose(mk({ resources: "no", punished: "unsure" })); expect(r.verdict).toBe("not-training"); expect(r.provisional).toBe(true); });
  it("no skill gap and no other cause found is unclear, never a verdict", () => { expect(diagnose(mk({})).verdict).toBe("unclear"); });
  it("changing the skill answer clears stale follow-ups and cannot affect the result", () => { const stale = mk({ couldDo: "yes", usedTo: "yes", oftenUsed: "no", resources: "no" }); expect(normalizeAnswers(stale.ans).usedTo).toBe(""); expect(diagnose(stale).trainingKind).toBeNull(); expect(normalizeAnswers(mk({ couldDo: "no", usedTo: "no", oftenUsed: "yes" }).ans).oftenUsed).toBe(""); });
  it("contradiction: 'not important' wins even if a skill gap was answered", () => { expect(diagnose(mk({ matters: "no", couldDo: "no", usedTo: "no" })).verdict).toBe("monitor"); });
});

import { nextSteps } from "./diagnose";
describe("nextSteps", () => {
  const base = { provisional: false, causes: [], check: [], trainingKind: null, missing: [] } as never;
  it("is empty while incomplete or monitor-only", () => {
    expect(nextSteps({ ...(base as object), verdict: "incomplete" } as never)).toEqual([]);
    expect(nextSteps({ ...(base as object), verdict: "monitor" } as never)).toEqual([]);
  });
  it("points a pure training verdict to t3 and t26 only", () => {
    expect(nextSteps({ ...(base as object), verdict: "training", causes: [{ cause: "skill" }] } as never).map((s) => s.tool)).toEqual(["t3", "t26"]);
  });
  it("adds t4 for unclear expectations and t2 when other causes exist", () => {
    const r = nextSteps({ ...(base as object), verdict: "not-training", causes: [{ cause: "expectations" }, { cause: "obstacles" }] } as never).map((s) => s.tool);
    expect(r).toEqual(["t4", "t2"]);
  });
});
