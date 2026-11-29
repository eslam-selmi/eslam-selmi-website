import { describe, it, expect } from "vitest";
import { planSchedule } from "./schedule";
describe("schedule", () => {
  it("12h content, 6h days, 90 min sessions", () => { const r = planSchedule({ contentHours: 12, hoursPerDay: 6, sessionMinutes: 90, breakMinutes: 15 })!; expect(r.sessions).toBe(8); expect(r.sessionsPerDay).toBe(4); expect(r.days).toBe(2); expect(r.totalHoursWithBreaks).toBe(13.5); });
  it("rejects invalid input", () => { expect(planSchedule({ contentHours: 0, hoursPerDay: 6, sessionMinutes: 90, breakMinutes: 0 })).toBeNull(); expect(planSchedule({ contentHours: 5, hoursPerDay: 6, sessionMinutes: 90, breakMinutes: -1 })).toBeNull(); });
  it("short day still fits one session", () => { expect(planSchedule({ contentHours: 3, hoursPerDay: 1, sessionMinutes: 90, breakMinutes: 10 })!.sessionsPerDay).toBe(1); });
});
import { buildDays, fmtClock } from "./schedule";
describe("schedule details", () => {
  it("partial last session: 10h in 90 min sessions = 7 sessions, last is 60 min", () => {
    const i = { contentHours: 10, hoursPerDay: 6, sessionMinutes: 90, breakMinutes: 15 };
    const r = planSchedule(i)!; expect(r.sessions).toBe(7); expect(r.lastSessionMinutes).toBe(60); expect(r.days).toBe(2);
    const d = buildDays(i, 9 * 60)!; expect(d.length).toBe(2); expect(d[0].length).toBe(4); expect(d[1].length).toBe(3);
    const last = d[1][2]; expect(last.endMin - last.startMin).toBe(60);
    expect(fmtClock(d[0][0].startMin)).toBe("09:00"); expect(fmtClock(d[0][1].startMin)).toBe("10:45");
  });
  it("break allocation: only between sessions on the same day", () => {
    const r = planSchedule({ contentHours: 12, hoursPerDay: 6, sessionMinutes: 90, breakMinutes: 15 })!; expect(r.breakMinutesPerDay).toBe(45);
    expect(planSchedule({ contentHours: 1, hoursPerDay: 6, sessionMinutes: 90, breakMinutes: 15 })!.breakMinutesPerDay).toBe(0);
  });
  it("one session only: 1h content in 90 min sessions gives one 60 min session", () => {
    const r = planSchedule({ contentHours: 1, hoursPerDay: 6, sessionMinutes: 90, breakMinutes: 0 })!; expect(r.sessions).toBe(1); expect(r.lastSessionMinutes).toBe(60);
  });
  it("session longer than the day is flagged", () => { expect(planSchedule({ contentHours: 3, hoursPerDay: 1, sessionMinutes: 90, breakMinutes: 10 })!.sessionLongerThanDay).toBe(true); });
  it("rejects zero, negative, NaN, Infinity", () => {
    const ok = { contentHours: 5, hoursPerDay: 6, sessionMinutes: 60, breakMinutes: 5 };
    for (const k of ["contentHours", "hoursPerDay", "sessionMinutes"] as const) for (const v of [0, -1, NaN, Infinity]) expect(planSchedule({ ...ok, [k]: v })).toBeNull();
    for (const v of [-1, NaN, Infinity]) expect(planSchedule({ ...ok, breakMinutes: v })).toBeNull();
    expect(buildDays(ok, -5)).toBeNull(); expect(buildDays(ok, NaN)).toBeNull(); expect(buildDays(ok, 1440)).toBeNull();
  });
});
