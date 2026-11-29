import { describe, it, expect } from "vitest";
import { TRACKER_SAMPLE } from "./tracker";
import { counts, emptyNotes, gaps, monthsOf, needsAction, reportRows } from "./monthReport";
const K = TRACKER_SAMPLE.en;
describe("monthly report rows", () => {
  it("months are newest first and unique", () => { expect(monthsOf(K)).toEqual(["2026-03", "2026-02", "2026-01"]); });
  it("March: attendance 70% red, days 100% green; February: attendance 40% red, days 50% red", () => {
    const m = reportRows(K, "2026-03", 10); expect(m.map((r) => [r.ach, r.status])).toEqual([[70, "red"], [100, "green"]]);
    const f = reportRows(K, "2026-02", 10); expect(f.map((r) => [r.ach, r.status])).toEqual([[40, "red"], [50, "red"]]);
    expect(counts(f)).toEqual({ green: 0, amber: 0, red: 2, unknown: 0 });
  });
  it("a month with no value for an indicator is unknown, not a colour, and needs no action row", () => {
    const r = reportRows([K[0], { ...K[1], entries: [] }], "2026-03", 10); expect(r[1]).toMatchObject({ value: null, status: "unknown" }); expect(needsAction(r[1])).toBe(false);
    expect(gaps(r, emptyNotes()).noValue).toEqual([K[1].name]);
  });
  it("gaps list the missing summary, cause and action for amber and red rows only", () => {
    const rows = reportRows(K, "2026-03", 10); const n = emptyNotes(); const g = gaps(rows, n);
    expect(g).toMatchObject({ summary: true, missingCause: [K[0].name], missingAction: [K[0].name] });
    n.summary = "x"; n.cause["sample-1"] = "c"; n.action["sample-1"] = "a"; expect(gaps(rows, n)).toMatchObject({ summary: false, missingCause: [], missingAction: [] });
  });
  it("tracker data with only blank rows has no months, so the page must show its empty state", () => { expect(monthsOf([{ id: "a", name: "", unit: "", direction: "higher", baseline: "", target: "", entries: [{ month: "", value: "" }] }])).toEqual([]); });
  it("a wide amber band moves red to amber", () => { expect(reportRows(K, "2026-03", 30)[0].status).toBe("amber"); });
});
