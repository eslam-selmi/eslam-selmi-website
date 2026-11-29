/** Tool 26. Turns a career goal into rows of target skill, action, success measure, due date and review date.
 * It checks completeness and date order only. It does not judge whether a skill or action is the right one.
 * No external method is claimed: the row layout follows the registry description (skill, action, success measure, date, review). */
export type IdpRow = { skill: string; action: string; measure: string; due: string; review: string };
export type IdpPlan = { goal: string; role: string; rows: IdpRow[] };
export type RowCheck = { index: number; missing: ("skill" | "action" | "measure" | "due")[]; reviewAfterDue: boolean; badDate: boolean };
export type IdpResult = { filled: IdpRow[]; checks: RowCheck[]; complete: number; goalMissing: boolean; flagged: number };
/** Accepts a real calendar date in YYYY-MM-DD (what a date input gives). */
export function parseDate(s: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim()); if (!m) return null; const y = +m[1], mo = +m[2], d = +m[3]; const t = Date.UTC(y, mo - 1, d);
  const x = new Date(t); return x.getUTCFullYear() === y && x.getUTCMonth() === mo - 1 && x.getUTCDate() === d ? t : null;
}
export function computeIdp(p: IdpPlan): IdpResult {
  const filled = p.rows.filter((r) => r.skill.trim() || r.action.trim() || r.measure.trim() || r.due.trim() || r.review.trim()); const checks: RowCheck[] = []; let complete = 0, flagged = 0;
  filled.forEach((r, index) => {
    const missing: RowCheck["missing"] = []; if (!r.skill.trim()) missing.push("skill"); if (!r.action.trim()) missing.push("action"); if (!r.measure.trim()) missing.push("measure"); if (!r.due.trim()) missing.push("due");
    const d = parseDate(r.due), rv = parseDate(r.review); const badDate = (r.due.trim() !== "" && d === null) || (r.review.trim() !== "" && rv === null);
    const reviewAfterDue = d !== null && rv !== null && rv > d;
    if (!missing.length && !badDate && !reviewAfterDue) complete++; else flagged++;
    checks.push({ index, missing, reviewAfterDue, badDate });
  });
  return { filled, checks, complete, goalMissing: !p.goal.trim(), flagged };
}
export const IDP_SAMPLE: { ar: IdpPlan; en: IdpPlan } = {
  ar: { goal: "أن أصبح مدرب برامج قيادية", role: "أخصائي تدريب", rows: [{ skill: "تيسير ورش العمل", action: "إدارة 3 ورش بحضور مدرب أول يلاحظ", measure: "ملاحظات المدرب الأول على كل ورشة", due: "2027-03-31", review: "2027-02-15" }, { skill: "تحليل الاحتياج التدريبي", action: "إجراء تحليل احتياج لقسم واحد", measure: "تقرير احتياج مكتمل يراجعه المدير", due: "2027-05-31", review: "2027-05-01" }] },
  en: { goal: "Become a leadership program trainer", role: "Training specialist", rows: [{ skill: "Workshop facilitation", action: "Run 3 workshops with a senior trainer observing", measure: "Senior trainer's notes on each workshop", due: "2027-03-31", review: "2027-02-15" }, { skill: "Training needs analysis", action: "Complete a needs analysis for one department", measure: "A finished needs report reviewed by my manager", due: "2027-05-31", review: "2027-05-01" }] },
};
