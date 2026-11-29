import { describe, it, expect } from "vitest";
import { BSC_SAMPLE, PERSPECTIVES, cardRows, checkCard, emptyCard, linkTargets } from "./bsc";
describe("balanced scorecard (Kaplan and Norton 1992)", () => {
  it("has the four perspectives and their questions", () => {
    expect(PERSPECTIVES.map((p) => p.en)).toEqual(["Financial", "Customer", "Internal business", "Innovation and learning"]);
    expect(PERSPECTIVES[1].qEn).toBe("How do customers see us?");
  });
  it("empty card flags all four perspectives", () => { const r = checkCard(emptyCard()); expect(r.issues.length).toBe(4); expect(r.complete).toBe(false); });
  it("sample is complete with 4 goals and 4 measures", () => { const r = checkCard(BSC_SAMPLE.en); expect(r).toMatchObject({ goals: 4, measures: 4, complete: true }); });
  it("a goal with no measure and a measure with no goal are flagged", () => {
    const c = emptyCard(); c.fin = [{ id: "a", goal: "Save", measure: "", target: "", leads: "" }, { id: "b", goal: "", measure: "Cost", target: "", leads: "" }];
    expect(checkCard(c).issues.filter((i) => i.persp === "fin").map((i) => i.kind)).toEqual(["no-measure", "no-goal"]);
  });
  it("rows keep perspective order", () => { expect(cardRows(BSC_SAMPLE.ar, true).map((r) => r[0])).toEqual(["المالي", "العملاء", "العمليات الداخلية", "الابتكار والتعلم"]); });
  it("sample links form a chain learning -> internal -> customer -> financial and export as a Leads-to column", () => {
    const r = checkCard(BSC_SAMPLE.en); expect(r.links).toBe(3); expect(r.complete).toBe(true);
    expect(cardRows(BSC_SAMPLE.en, false)[3][4]).toBe("Internal business: Deliver programs on time");
    expect(cardRows(BSC_SAMPLE.en, false)[0][4]).toBe("");
  });
  it("a goal with no link is a note; a link may only point upward and to a named goal", () => {
    const c = JSON.parse(JSON.stringify(BSC_SAMPLE.en)); c.learn[0].leads = "";
    expect(checkCard(c).issues).toEqual([{ persp: "learn", kind: "no-link", n: 1 }]);
    c.learn[0].leads = "f1"; c.fin[0].leads = "l1"; // financial pointing down is ignored, learn -> fin is allowed
    expect(checkCard(c).links).toBe(3);
    expect(linkTargets(c, "fin")).toEqual([]);
    expect(linkTargets(c, "cust").map((t: { id: string }) => t.id)).toEqual(["f1"]);
    c.fin[0].goal = ""; expect(linkTargets(c, "cust")).toEqual([]); // empty goal cannot be a target
  });
});
