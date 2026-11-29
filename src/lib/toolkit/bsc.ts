/** Tool 10. Kaplan and Norton, "The Balanced Scorecard: Measures That Drive Performance", Harvard Business Review, Jan-Feb 1992
 * (read from the copy at https://steinbeis-bi.de/images/artikel/hbr_1992.pdf). Four perspectives, each with goals and measures,
 * and the question the article gives each one. */
export type Persp = "fin" | "cust" | "int" | "learn";
export const PERSPECTIVES: { id: Persp; ar: string; en: string; qAr: string; qEn: string }[] = [
  { id: "fin", ar: "المالي", en: "Financial", qAr: "كيف نبدو للمساهمين؟", qEn: "How do we look to shareholders?" },
  { id: "cust", ar: "العملاء", en: "Customer", qAr: "كيف يرانا العملاء؟", qEn: "How do customers see us?" },
  { id: "int", ar: "العمليات الداخلية", en: "Internal business", qAr: "ما الذي يجب أن نتفوق فيه؟", qEn: "What must we excel at?" },
  { id: "learn", ar: "الابتكار والتعلم", en: "Innovation and learning", qAr: "هل نستطيع أن نستمر في التحسن وخلق القيمة؟", qEn: "Can we continue to improve and create value?" },
];
export type Line = { goal: string; measure: string; target: string };
export type Card = Record<Persp, Line[]>;
export const emptyCard = (): Card => ({ fin: [blank()], cust: [blank()], int: [blank()], learn: [blank()] });
export const blank = (): Line => ({ goal: "", measure: "", target: "" });
const used = (l: Line) => !!(l.goal.trim() || l.measure.trim() || l.target.trim());
export type Issue = { persp: Persp; kind: "empty" | "no-measure" | "no-goal"; n?: number };
export function checkCard(c: Card): { issues: Issue[]; goals: number; measures: number; complete: boolean } {
  const issues: Issue[] = []; let goals = 0, measures = 0;
  for (const p of PERSPECTIVES) {
    const ls = c[p.id].filter(used);
    if (!ls.length) { issues.push({ persp: p.id, kind: "empty" }); continue; }
    ls.forEach((l, i) => { if (l.goal.trim()) goals++; if (l.measure.trim()) measures++; if (l.goal.trim() && !l.measure.trim()) issues.push({ persp: p.id, kind: "no-measure", n: i + 1 }); if (!l.goal.trim() && l.measure.trim()) issues.push({ persp: p.id, kind: "no-goal", n: i + 1 }); });
  }
  return { issues, goals, measures, complete: issues.length === 0 };
}
export const BSC_SAMPLE: { ar: Card; en: Card } = {
  ar: { fin: [{ goal: "ضبط تكلفة التدريب", measure: "تكلفة المتدرب الواحد", target: "أقل من الميزانية المعتمدة" }], cust: [{ goal: "رضا الإدارات المستفيدة", measure: "متوسط تقييم الإدارات", target: "4 من 5" }], int: [{ goal: "تنفيذ البرامج في موعدها", measure: "نسبة البرامج المنفذة في الموعد", target: "90%" }], learn: [{ goal: "رفع كفاءة المدربين", measure: "ساعات تطوير المدرب في السنة", target: "24 ساعة" }] },
  en: { fin: [{ goal: "Control training cost", measure: "Cost per trainee", target: "Under the approved budget" }], cust: [{ goal: "Satisfied client departments", measure: "Average department rating", target: "4 of 5" }], int: [{ goal: "Deliver programs on time", measure: "Share of programs delivered on schedule", target: "90%" }], learn: [{ goal: "Raise trainer skill", measure: "Trainer development hours per year", target: "24 hours" }] },
};
export function cardRows(c: Card, ar: boolean): string[][] {
  const rows: string[][] = [];
  for (const p of PERSPECTIVES) for (const l of c[p.id].filter(used)) rows.push([ar ? p.ar : p.en, l.goal, l.measure, l.target]);
  return rows;
}
