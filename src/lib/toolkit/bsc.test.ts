import { describe, it, expect } from "vitest";
import { BSC_SAMPLE, PERSPECTIVES, cardRows, checkCard, emptyCard } from "./bsc";
describe("balanced scorecard (Kaplan and Norton 1992)", () => {
  it("has the four perspectives and their questions", () => {
    expect(PERSPECTIVES.map((p) => p.en)).toEqual(["Financial", "Customer", "Internal business", "Innovation and learning"]);
    expect(PERSPECTIVES[1].qEn).toBe("How do customers see us?");
  });
  it("empty card flags all four perspectives", () => { const r = checkCard(emptyCard()); expect(r.issues.length).toBe(4); expect(r.complete).toBe(false); });
  it("sample is complete with 4 goals and 4 measures", () => { const r = checkCard(BSC_SAMPLE.en); expect(r).toMatchObject({ goals: 4, measures: 4, complete: true }); });
  it("a goal with no measure and a measure with no goal are flagged", () => {
    const c = emptyCard(); c.fin = [{ goal: "Save", measure: "", target: "" }, { goal: "", measure: "Cost", target: "" }];
    expect(checkCard(c).issues.filter((i) => i.persp === "fin").map((i) => i.kind)).toEqual(["no-measure", "no-goal"]);
  });
  it("rows keep perspective order", () => { expect(cardRows(BSC_SAMPLE.ar, true).map((r) => r[0])).toEqual(["المالي", "العملاء", "العمليات الداخلية", "الابتكار والتعلم"]); });
});
