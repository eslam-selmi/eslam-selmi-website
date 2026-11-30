import { describe, it, expect } from "vitest";
import { TRACKER_SAMPLE, cleanEntries, overLimits, parseSaved, serialize, statusFor, summarize, trendOf, type Tracked } from "./tracker";
const k = (o: Partial<Tracked>): Tracked => ({ id: "x", name: "n", unit: "", direction: "higher", baseline: "", target: "100", entries: [], ...o });
describe("KPI tracker", () => {
  it("ignores rows with a bad month or non-number value, keeps the last value for a repeated month, sorts by month", () => {
    const e = cleanEntries(k({ entries: [{ month: "2026-03", value: "5" }, { month: "2026-1", value: "9" }, { month: "2026-02", value: "abc" }, { month: "2026-01", value: "٣" }, { month: "2026-03", value: "7" }] }));
    expect(e).toEqual([{ month: "2026-01", value: 3 }, { month: "2026-03", value: 7 }]);
  });
  it("status follows the user's amber band: 100 and above green, within the band amber, below red, unknown without a result", () => {
    expect(statusFor(100, 10)).toBe("green"); expect(statusFor(95, 10)).toBe("amber"); expect(statusFor(90, 10)).toBe("amber"); expect(statusFor(89.9, 10)).toBe("red");
    expect(statusFor(60, 50)).toBe("amber"); expect(statusFor(null, 10)).toBe("unknown"); expect(statusFor(99, 0)).toBe("red");
  });
  it("trend is judged against direction, needs two entries, and does not mean a cause", () => {
    expect(trendOf(k({ entries: [{ month: "2026-01", value: "5" }] }))).toBe("none");
    expect(trendOf(k({ entries: [{ month: "2026-01", value: "5" }, { month: "2026-02", value: "6" }] }))).toBe("better");
    expect(trendOf(k({ direction: "lower", entries: [{ month: "2026-01", value: "5" }, { month: "2026-02", value: "6" }] }))).toBe("worse");
    expect(trendOf(k({ entries: [{ month: "2026-01", value: "5" }, { month: "2026-02", value: "5" }] }))).toBe("flat");
  });
  it("sample: attendance 84 from baseline 70 to target 90 is 70 percent and red at the default band; days 6 on target is green", () => {
    const [a, d] = TRACKER_SAMPLE.en.map((x) => summarize(x, 10));
    expect(a).toMatchObject({ ach: 70, status: "red", trend: "better", count: 3 }); expect(d).toMatchObject({ ach: 100, status: "green", trend: "better" });
  });
  it("counterexample: no target direction mismatch result, missing target, or no entries gives unknown, not a colour", () => {
    expect(summarize(k({ baseline: "50", target: "40" }), 10).status).toBe("unknown");
    expect(summarize(k({ target: "", entries: [{ month: "2026-01", value: "5" }] }), 10).status).toBe("unknown");
    expect(summarize(k({}), 10)).toMatchObject({ latest: null, status: "unknown" });
  });
  it("saved data round trips and bad data is dropped without throwing", () => {
    const s = parseSaved(serialize(TRACKER_SAMPLE.en, 15)); expect(s.amber).toBe(15); expect(s.kpis).toHaveLength(2); expect(s.kpis[0].entries[2].value).toBe("84");
    for (const bad of [null, "", "{", "[]", '{"v":2,"kpis":[]}', '{"v":1,"kpis":"x"}']) expect(parseSaved(bad).kpis).toEqual([]);
    expect(parseSaved('{"v":1,"amber":500,"kpis":[null,{"name":5,"entries":[{"month":1}]}]}')).toMatchObject({ amber: 10 });
  });
});

describe("overLimits (non-destructive validation)", () => {
  const base = (): Tracked => ({ id: "a", name: "n", unit: "u", direction: "higher", baseline: "1", target: "2", entries: [{ month: "2026-01", value: "5" }] });
  it("returns nothing for data inside the limits", () => {
    expect(overLimits([base()])).toEqual([]);
  });
  it("flags an over-long field and does not change the data", () => {
    const k = { ...base(), name: "x".repeat(300) };
    const before = JSON.stringify([k]);
    expect(overLimits([k])).toEqual([{ kpi: 1, field: "name", n: 300 }]);
    expect(JSON.stringify([k])).toBe(before);
  });
  it("flags too many month rows and over-long entry values", () => {
    const k = { ...base(), entries: Array.from({ length: 121 }, () => ({ month: "2026-01", value: "y".repeat(250) })) };
    const f = overLimits([k]).map((o) => o.field).sort();
    expect(f).toEqual(["entries", "value"]);
  });
  it("a saved copy that is already valid reloads unchanged", () => {
    const k = { ...base(), name: "x".repeat(150) };
    const back = parseSaved(serialize([k], 10));
    expect(back.kpis[0].name.length).toBe(150);
    expect(overLimits(back.kpis)).toEqual([]);
  });
});
