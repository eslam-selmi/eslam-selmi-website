import { describe, it, expect } from "vitest";
import { SESSION_SAMPLE, computeSession, fmtClock, parseClock } from "./session";
describe("session planner", () => {
  it("sample: 80 minutes, 20 explain, 25 activity, times run on from the start", () => {
    const r = computeSession(SESSION_SAMPLE.en, "90", "09:00");
    expect(r.used).toBe(80); expect(r.diff).toBe(10); expect(r.explain).toBe(20); expect(r.activity).toBe(25); expect(r.explainOverActivity).toBe(false);
    expect(fmtClock(r.segs[1].from)).toBe("09:10"); expect(fmtClock(r.segs[5].to)).toBe("10:20");
  });
  it("over length gives a negative difference; counterexample: explanation over activity raises the prompt", () => {
    const r = computeSession([{ name: "a", kind: "explain", mins: "50" }, { name: "b", kind: "activity", mins: "10" }], "45", "");
    expect(r.diff).toBe(-15); expect(r.explainOverActivity).toBe(true);
  });
  it("bad minutes are ignored and counted, bad clock falls back to 00:00, no length gives no difference", () => {
    const r = computeSession([{ name: "a", kind: "open", mins: "x" }, { name: "b", kind: "open", mins: "5" }], "", "25:99");
    expect(r.ignored).toBe(1); expect(r.diff).toBeNull(); expect(fmtClock(r.segs[0].from)).toBe("00:00"); expect(parseClock("9:05")).toBe(545);
  });
  it("a plan with zero activity and some explanation raises the prompt, an empty plan does not", () => {
    expect(computeSession([{ name: "a", kind: "explain", mins: "5" }], "", "").explainOverActivity).toBe(true);
    expect(computeSession([], "", "").explainOverActivity).toBe(false);
  });
});
