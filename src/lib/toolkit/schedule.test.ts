import { describe, it, expect } from "vitest";
import { planSchedule } from "./schedule";
describe("schedule", () => {
  it("12h content, 6h days, 90 min sessions", () => { const r = planSchedule({ contentHours: 12, hoursPerDay: 6, sessionMinutes: 90, breakMinutes: 15 })!; expect(r.sessions).toBe(8); expect(r.sessionsPerDay).toBe(4); expect(r.days).toBe(2); expect(r.totalHoursWithBreaks).toBe(13.5); });
  it("rejects invalid input", () => { expect(planSchedule({ contentHours: 0, hoursPerDay: 6, sessionMinutes: 90, breakMinutes: 0 })).toBeNull(); expect(planSchedule({ contentHours: 5, hoursPerDay: 6, sessionMinutes: 90, breakMinutes: -1 })).toBeNull(); });
  it("short day still fits one session", () => { expect(planSchedule({ contentHours: 3, hoursPerDay: 1, sessionMinutes: 90, breakMinutes: 10 })!.sessionsPerDay).toBe(1); });
});
