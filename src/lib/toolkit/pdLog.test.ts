import { describe, it, expect } from "vitest";
import { SAMPLE_LOG_AR, newEntry, totals, validateLog, yearsOf, logRows, num } from "./pdLog";

describe("trainer PD log", () => {
  it("sample log is valid and totals by kind", () => {
    expect(validateLog(SAMPLE_LOG_AR)).toEqual([]);
    expect(totals(SAMPLE_LOG_AR)).toEqual({ delivery: 16, development: 9, total: 25 });
    expect(yearsOf(SAMPLE_LOG_AR)).toEqual(["2026"]);
  });
  it("catches missing name, date and bad hours", () => {
    const e = newEntry();
    const issues = validateLog([e]);
    expect(issues.length).toBe(3);
    expect(validateLog([{ ...e, name: "نشاط", date: "2026-01-01", hours: "2" }])).toEqual([]);
    expect(validateLog([{ ...e, name: "نشاط", date: "2026-01-01", hours: "0" }])).not.toEqual([]);
    expect(validateLog([{ ...e, name: "نشاط", date: "2026-01-01", hours: "x" }])).not.toEqual([]);
  });
  it("sorts by date and accepts comma decimals", () => {
    const rows = logRows([SAMPLE_LOG_AR[2], SAMPLE_LOG_AR[0]], true);
    expect(String(rows[0][0]) <= String(rows[1][0])).toBe(true);
    expect(num("1,5")).toBe(1.5);
  });
});
