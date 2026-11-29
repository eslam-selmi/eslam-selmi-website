/** Tool 30. First 90 days checklist for a new manager or training lead, in three 30-day phases.
 * The starter tasks are written for this tool as a prompt list. They are not from a study or a standard, and the page says so. The user edits, adds and removes tasks. */
export type Phase = "d30" | "d60" | "d90";
export type Task = { id: number; phase: Phase; text: string; done: boolean };
export const PHASES: { id: Phase; ar: string; en: string }[] = [{ id: "d30", ar: "الأيام 1 إلى 30", en: "Days 1 to 30" }, { id: "d60", ar: "الأيام 31 إلى 60", en: "Days 31 to 60" }, { id: "d90", ar: "الأيام 61 إلى 90", en: "Days 61 to 90" }];
const S: Record<Phase, { ar: string; en: string }[]> = {
  d30: [{ en: "Meet each person in the team one to one", ar: "قابل كل فرد في الفريق على انفراد" }, { en: "Ask my manager what success looks like at 90 days", ar: "اسأل مديري كيف يبدو النجاح بعد 90 يومًا" }, { en: "Read the current training plan and budget", ar: "اقرأ خطة التدريب والميزانية الحالية" }],
  d60: [{ en: "List what is working and what is not", ar: "اكتب ما ينجح وما لا ينجح" }, { en: "Agree two or three priorities with my manager", ar: "اتفق مع مديري على أولويتين أو ثلاث" }, { en: "Start regular one to one meetings", ar: "ابدأ اجتماعات فردية منتظمة" }],
  d90: [{ en: "Share my plan for the next quarter", ar: "شارك خطتي للربع القادم" }, { en: "Review progress against the priorities", ar: "راجع التقدم مقابل الأولويات" }, { en: "Ask for feedback from the team and my manager", ar: "اطلب ملاحظات من الفريق ومن مديري" }],
};
export function starterTasks(lang: "ar" | "en"): Task[] { let id = 1; return PHASES.flatMap((p) => S[p.id].map((x) => ({ id: id++, phase: p.id, text: x[lang], done: false }))); }
export type Progress = { total: number; done: number; pct: number; byPhase: Record<Phase, { total: number; done: number }> };
export function progress(tasks: Task[]): Progress {
  const rows = tasks.filter((t) => t.text.trim()); const byPhase = { d30: { total: 0, done: 0 }, d60: { total: 0, done: 0 }, d90: { total: 0, done: 0 } } as Progress["byPhase"]; let done = 0;
  for (const t of rows) { byPhase[t.phase].total++; if (t.done) { byPhase[t.phase].done++; done++; } }
  return { total: rows.length, done, pct: rows.length ? Math.round((done / rows.length) * 100) : 0, byPhase };
}
