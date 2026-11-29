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
/** "leads" is the id of a goal in a higher perspective (learning -> internal -> customer -> financial) that this goal is expected to help.
 * The article asks companies to specify how improvements in quality, cycle time, delivery and so on will lead to higher market share, margins and return on investment; the link here is the user's own claim, the tool does not test it. */
export type Line = { id: string; goal: string; measure: string; target: string; leads: string };
let seq = 0;
export type Card = Record<Persp, Line[]>;
export const emptyCard = (): Card => ({ fin: [blank()], cust: [blank()], int: [blank()], learn: [blank()] });
export const blank = (): Line => ({ id: `l${Date.now().toString(36)}${seq++}`, goal: "", measure: "", target: "", leads: "" });
export const ORDER: Persp[] = ["learn", "int", "cust", "fin"];
/** Goals a line in perspective p may point to: named goals in perspectives above it. */
export function linkTargets(c: Card, p: Persp): { id: string; persp: Persp; goal: string }[] {
  const above = ORDER.slice(ORDER.indexOf(p) + 1);
  return above.flatMap((q) => c[q].filter((l) => l.goal.trim()).map((l) => ({ id: l.id, persp: q, goal: l.goal.trim() })));
}
const used = (l: Line) => !!(l.goal.trim() || l.measure.trim() || l.target.trim());
export type Issue = { persp: Persp; kind: "empty" | "no-measure" | "no-goal" | "no-link"; n?: number };
export function checkCard(c: Card): { issues: Issue[]; goals: number; measures: number; complete: boolean; links: number } {
  const issues: Issue[] = []; let goals = 0, measures = 0, links = 0;
  for (const p of PERSPECTIVES) {
    const ls = c[p.id].filter(used);
    if (!ls.length) { issues.push({ persp: p.id, kind: "empty" }); continue; }
    ls.forEach((l, i) => { if (l.goal.trim()) goals++; if (l.measure.trim()) measures++; if (l.goal.trim() && !l.measure.trim()) issues.push({ persp: p.id, kind: "no-measure", n: i + 1 }); if (!l.goal.trim() && l.measure.trim()) issues.push({ persp: p.id, kind: "no-goal", n: i + 1 });
      if (l.goal.trim() && p.id !== "fin") { const ok = linkTargets(c, p.id).some((t) => t.id === l.leads); if (ok) links++; else issues.push({ persp: p.id, kind: "no-link", n: i + 1 }); } });
  }
  return { issues, goals, measures, links, complete: issues.length === 0 };
}
const L = (id: string, goal: string, measure: string, target: string, leads = ""): Line => ({ id, goal, measure, target, leads });
export const BSC_SAMPLE: { ar: Card; en: Card } = {
  ar: { fin: [L("f1", "ضبط تكلفة التدريب", "تكلفة المتدرب الواحد", "أقل من الميزانية المعتمدة")], cust: [L("c1", "رضا الإدارات المستفيدة", "متوسط تقييم الإدارات", "4 من 5", "f1")], int: [L("i1", "تنفيذ البرامج في موعدها", "نسبة البرامج المنفذة في الموعد", "90%", "c1")], learn: [L("l1", "رفع كفاءة المدربين", "ساعات تطوير المدرب في السنة", "24 ساعة", "i1")] },
  en: { fin: [L("f1", "Control training cost", "Cost per trainee", "Under the approved budget")], cust: [L("c1", "Satisfied client departments", "Average department rating", "4 of 5", "f1")], int: [L("i1", "Deliver programs on time", "Share of programs delivered on schedule", "90%", "c1")], learn: [L("l1", "Raise trainer skill", "Trainer development hours per year", "24 hours", "i1")] },
};
export function cardRows(c: Card, ar: boolean): string[][] {
  const all = PERSPECTIVES.flatMap((p) => c[p.id].map((l) => ({ p, l })));
  const rows: string[][] = [];
  for (const { p, l } of all) { if (!used(l)) continue; const t = all.find((x) => x.l.id === l.leads && x.l.goal.trim()); rows.push([ar ? p.ar : p.en, l.goal, l.measure, l.target, t ? `${ar ? t.p.ar : t.p.en}: ${t.l.goal.trim()}` : ""]); }
  return rows;
}
