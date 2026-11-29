import { describe, it, expect } from "vitest";
import { EMPTY_PLAN, planHasErrors, planText, timeline, validatePlan, type PlanForm } from "./impactPlan";
const full: PlanForm = { program: "Coaching skills", outcome: "Lower repeat complaints", support: "Manager 1:1 every two weeks", levels: {
  1: { measure: "Relevance rating", method: "Feedback form", days: "0", owner: "Trainer" },
  2: { measure: "Coaching quiz score", method: "Pre and post test", days: "0", owner: "Trainer" },
  3: { measure: "Coaching conversations held", method: "Manager observation", days: "60", owner: "Line manager" },
  4: { measure: "Repeat complaints per month", method: "Service report", days: "120", owner: "Ops lead" } } };
describe("impact plan", () => {
  it("empty plan has errors for program, outcome and each level", () => {
    const is = validatePlan(EMPTY_PLAN);
    expect(planHasErrors(is)).toBe(true);
    expect(is.filter((i) => i.level === "error").length).toBe(2 + 4 * 3);
  });
  it("a full plan has no issues", () => { expect(validatePlan(full)).toEqual([]); });
  it("rejects negative or non numeric days", () => {
    const f = structuredClone(full); f.levels[2].days = "-1"; f.levels[3].days = "abc";
    const is = validatePlan(f).filter((i) => i.level === "error").map((i) => i.field);
    expect(is).toEqual(expect.arrayContaining(["l2.days", "l3.days"]));
  });
  it("warns when results are measured before behavior and when behavior is on day 0", () => {
    const f = structuredClone(full); f.levels[4].days = "30";
    expect(validatePlan(f).some((i) => i.field === "l4.days" && i.level === "warn")).toBe(true);
    const g = structuredClone(full); g.levels[3].days = "0";
    expect(validatePlan(g).some((i) => i.field === "l3.days" && i.level === "warn")).toBe(true);
  });
  it("warns about missing post-training support but does not block", () => {
    const f = structuredClone(full); f.support = "";
    const is = validatePlan(f);
    expect(is.map((i) => i.field)).toEqual(["support"]); expect(planHasErrors(is)).toBe(false);
  });
  it("timeline is ordered by days", () => { expect(timeline(full).map((x) => x.n)).toEqual([1, 2, 3, 4]); });
  it("plan text contains each level and the support in both languages", () => {
    expect(planText(full, "en")).toContain("Level 3 Behavior"); expect(planText(full, "en")).toContain("60 days after training ends");
    expect(planText(full, "ar")).toContain("المستوى 4 النتائج"); expect(planText(full, "ar")).toContain("الدعم بعد التدريب");
  });
});
