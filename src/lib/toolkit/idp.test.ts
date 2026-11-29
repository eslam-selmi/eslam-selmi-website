import { describe, it, expect } from "vitest";
import { IDP_SAMPLE, computeIdp, parseDate } from "./idp";
describe("individual development plan", () => {
  it("sample: both rows complete, nothing flagged", () => { const r = computeIdp(IDP_SAMPLE.en); expect(r.complete).toBe(2); expect(r.flagged).toBe(0); expect(r.goalMissing).toBe(false); });
  it("reports exactly which fields a row is missing, and blank rows are skipped", () => {
    const r = computeIdp({ goal: "", role: "", rows: [{ skill: "a", action: "", measure: "", due: "2027-01-01", review: "" }, { skill: "", action: "", measure: "", due: "", review: "" }] });
    expect(r.filled.length).toBe(1); expect(r.checks[0].missing).toEqual(["action", "measure"]); expect(r.goalMissing).toBe(true); expect(r.flagged).toBe(1);
  });
  it("counterexample: a review after the due date or a fake date is flagged, a review before is fine", () => {
    const base = { skill: "a", action: "b", measure: "c" };
    expect(computeIdp({ goal: "g", role: "", rows: [{ ...base, due: "2027-01-10", review: "2027-02-01" }] }).checks[0].reviewAfterDue).toBe(true);
    expect(computeIdp({ goal: "g", role: "", rows: [{ ...base, due: "2027-02-30", review: "" }] }).checks[0].badDate).toBe(true);
    expect(computeIdp({ goal: "g", role: "", rows: [{ ...base, due: "2027-01-10", review: "2027-01-10" }] }).complete).toBe(1);
    expect(parseDate("2027-02-29")).toBeNull(); expect(parseDate("2028-02-29")).not.toBeNull();
  });
});
