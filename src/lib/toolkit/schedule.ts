/** Program duration (tool 25). Converts content hours into sessions and days. Break rules are the user's inputs, not a standard. */
export type ScheduleInput = { contentHours: number; hoursPerDay: number; sessionMinutes: number; breakMinutes: number };
export type ScheduleResult = {
  sessions: number; sessionsPerDay: number; days: number; breakMinutesPerDay: number; totalHoursWithBreaks: number;
  lastSessionMinutes: number; sessionLongerThanDay: boolean;
};
const r1 = (n: number) => Math.round(n * 10) / 10;
export function planSchedule(i: ScheduleInput): ScheduleResult | null {
  const ok = [i.contentHours, i.hoursPerDay, i.sessionMinutes].every((x) => Number.isFinite(x) && x > 0) && Number.isFinite(i.breakMinutes) && i.breakMinutes >= 0;
  if (!ok) return null;
  const total = Math.round(i.contentHours * 60 * 1000) / 1000;
  const sessions = Math.ceil(total / i.sessionMinutes - 1e-9);
  const lastSessionMinutes = r1(total - (sessions - 1) * i.sessionMinutes);
  const perDayRaw = Math.floor((i.hoursPerDay * 60) / i.sessionMinutes + 1e-9);
  const sessionsPerDay = Math.max(1, perDayRaw);
  const days = Math.ceil(sessions / sessionsPerDay);
  const breaks = Math.max(0, sessions - days) * i.breakMinutes;
  return { sessions, sessionsPerDay, days, breakMinutesPerDay: r1(breaks / days), totalHoursWithBreaks: Math.round(((total + breaks) / 60) * 100) / 100, lastSessionMinutes, sessionLongerThanDay: perDayRaw < 1 };
}
export type DaySession = { n: number; startMin: number; endMin: number };
/** Day-by-day timetable. startMin = minutes after midnight when each day starts. The last session is shorter when the content does not divide evenly. */
export function buildDays(i: ScheduleInput, startMin: number): DaySession[][] | null {
  const r = planSchedule(i);
  if (!r || !Number.isFinite(startMin) || startMin < 0 || startMin >= 1440) return null;
  const out: DaySession[][] = [];
  let n = 0, cur: DaySession[] = [], t = startMin;
  for (let s = 0; s < r.sessions; s++) {
    const len = s === r.sessions - 1 ? r.lastSessionMinutes : i.sessionMinutes;
    cur.push({ n: ++n, startMin: t, endMin: t + len });
    t += len + i.breakMinutes;
    if (cur.length === r.sessionsPerDay || s === r.sessions - 1) { out.push(cur); cur = []; t = startMin; }
  }
  return out;
}
export const fmtClock = (m: number) => { const x = Math.round(m) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
