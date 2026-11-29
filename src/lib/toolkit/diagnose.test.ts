import { describe, it, expect } from "vitest";
import { EMPTY_DIAG, briefText, diagnose, visibleQuestions, type DiagForm, type QId, type Ans } from "./diagnose";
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
});
