/** Program duration (tool 25). Converts content hours into sessions and days. Break rules are the user's inputs, not a standard. */
export type ScheduleInput = { contentHours: number; hoursPerDay: number; sessionMinutes: number; breakMinutes: number };
export type ScheduleResult = { sessions: number; sessionsPerDay: number; days: number; breakMinutesPerDay: number; totalHoursWithBreaks: number };
export function planSchedule(i: ScheduleInput): ScheduleResult | null {
  const ok = [i.contentHours, i.hoursPerDay, i.sessionMinutes].every((x) => Number.isFinite(x) && x > 0) && Number.isFinite(i.breakMinutes) && i.breakMinutes >= 0;
  if (!ok) return null;
  const sessionLen = i.sessionMinutes;
  const sessions = Math.ceil((i.contentHours * 60) / sessionLen - 1e-9);
  const sessionsPerDay = Math.max(1, Math.floor((i.hoursPerDay * 60) / sessionLen + 1e-9));
  const days = Math.ceil(sessions / sessionsPerDay);
  const breaks = Math.max(0, sessions - days) * i.breakMinutes;
  return { sessions, sessionsPerDay, days, breakMinutesPerDay: Math.round((breaks / days) * 10) / 10, totalHoursWithBreaks: Math.round(((i.contentHours * 60 + breaks) / 60) * 100) / 100 };
}
