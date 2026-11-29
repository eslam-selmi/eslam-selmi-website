/** Tool 29. 1:1 meeting agenda and action log. The agenda sections and prompts are a starter template written for this tool.
 * They are not taken from a study, and the page says so. The action log counts done and open actions and, given a date, overdue ones. */
export type Section = { id: string; ar: string; en: string; pAr: string; pEn: string };
export const SECTIONS: Section[] = [
  { id: "checkin", ar: "كيف حالك", en: "Check-in", pAr: "كيف تسير الأمور هذا الأسبوع؟", pEn: "How are things going this week?" },
  { id: "prev", ar: "إجراءات الاجتماع السابق", en: "Last meeting's actions", pAr: "ما الذي أُنجز وما الذي تعثر؟", pEn: "What got done and what is stuck?" },
  { id: "topics", ar: "مواضيع الموظف", en: "Employee's topics", pAr: "ما أهم ما تريد مناقشته؟", pEn: "What do you most want to talk about?" },
  { id: "dev", ar: "التطوير", en: "Development", pAr: "ما الذي تتعلمه الآن، وما الذي تريد تعلمه؟", pEn: "What are you learning now, and what do you want to learn?" },
  { id: "feedback", ar: "ملاحظات متبادلة", en: "Feedback both ways", pAr: "ماذا يمكنني أن أفعل لأدعمك أكثر؟", pEn: "What could I do to support you better?" },
];
export type Action = { text: string; owner: string; due: string; done: boolean };
export type ActionStats = { total: number; done: number; open: number; overdue: number };
const iso = /^(\d{4})-(\d{2})-(\d{2})$/;
export function validDate(s: string): boolean { const m = iso.exec(s.trim()); if (!m) return false; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]; }
/** today is YYYY-MM-DD. Overdue means open with a valid due date strictly before today. */
export function actionStats(a: Action[], today: string): ActionStats {
  const rows = a.filter((x) => x.text.trim()); let done = 0, overdue = 0;
  for (const x of rows) { if (x.done) done++; else if (validDate(x.due) && validDate(today) && x.due < today) overdue++; }
  return { total: rows.length, done, open: rows.length - done, overdue };
}
export const ONE_SAMPLE: { ar: Action[]; en: Action[] } = {
  ar: [{ text: "مشاركة مادة ورشة التواصل", owner: "الموظف", due: "2027-01-10", done: true }, { text: "ترتيب حضور ورشة مدرب أول", owner: "المدير", due: "2027-01-20", done: false }],
  en: [{ text: "Share the communication workshop material", owner: "Employee", due: "2027-01-10", done: true }, { text: "Arrange to sit in on a senior trainer's workshop", owner: "Manager", due: "2027-01-20", done: false }],
};
