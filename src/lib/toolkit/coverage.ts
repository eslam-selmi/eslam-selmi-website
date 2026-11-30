/**
 * Tool 6, second view. Coverage of a training function on four axes: analysis, design, delivery, measurement.
 * The axis names and the scoring are ours. The items are our condensed wording of what ATD's Talent Development Capability Model
 * (definitions, Nov 2024) says under Instructional Design, Training Delivery and Facilitation, Evaluating Impact, Learning Sciences,
 * Consulting and Business Partnering and Business Insight. ATD does not publish these four axes or any score.
 */
import type { Ans } from "./maturity";
export type Axis = { id: string; ar: string; en: string; items: { ar: string; en: string }[] };
export const AXES: Axis[] = [
  { id: "analysis", ar: "التحليل", en: "Analysis", items: [
    { ar: "تُقيَّم الاحتياجات التدريبية قبل تصميم أي برنامج", en: "Training needs are assessed before a program is designed" },
    { ar: "تُربط الاحتياجات باستراتيجية العمل وأهدافه", en: "Needs are linked to business strategy and goals" },
    { ar: "تُجمع بيانات وتُحلَّل لدعم قرارات الاحتياج", en: "Data is collected and analyzed to support needs decisions" }] },
  { id: "design", ar: "التصميم", en: "Design", items: [
    { ar: "تتبع البرامج عملية معلنة: تقييم الاحتياج، فالتصميم، فتطوير المواد، فالتقويم", en: "Programs follow a stated process: assess needs, design, develop materials, evaluate" },
    { ar: "تُختار الاستراتيجيات والأساليب والتقنيات عن قصد بحسب الفئة المستهدفة", en: "Strategies, methods and technologies are chosen on purpose for the audience" },
    { ar: "يستند التصميم إلى مبادئ تعلم الكبار ونتائج علوم التعلم", en: "Design draws on adult learning principles and learning-science findings" },
    { ar: "تُطوَّر المواد لتدعم تطبيق المعرفة والمهارات", en: "Materials are developed to support applying knowledge and skills" }] },
  { id: "delivery", ar: "التنفيذ والتيسير", en: "Delivery and facilitation", items: [
    { ar: "يعرف المدرب احتياجات المتعلمين قبل الجلسة", en: "Facilitators understand the learners' needs before the session" },
    { ar: "تُهيَّأ بيئة التعلم المناسبة", en: "The right learning environment is prepared" },
    { ar: "تُختار خيارات التنفيذ والوسائط لتكون التجربة جذابة وقابلة للتطبيق", en: "Delivery options and media are chosen to make learning engaging and applicable" },
    { ar: "يبني المدرب علاقة مع المشاركين ويُشركهم", en: "Facilitators build rapport with participants and involve them" }] },
  { id: "measurement", ar: "القياس", en: "Measurement", items: [
    { ar: "تُستخدم طريقة منهجية متعددة المستويات لتقويم البرامج", en: "A systematic, multilevel method is used to evaluate programs" },
    { ar: "تُجمع بيانات ذات صلة باستراتيجية العمل وأهدافه", en: "Data relevant to business strategy and goals is collected" },
    { ar: "تُحلَّل النتائج وتُرفع إلى أصحاب المصلحة", en: "Results are analyzed and reported to stakeholders" },
    { ar: "تُستخدم النتائج في تحسين البرامج", en: "Results are used to improve programs" }] },
];
export type Cov = Record<string, Ans>; // "axis:index"
export const ckey = (a: string, i: number) => `${a}:${i}`;
export type AxisResult = { id: string; yes: number; partly: number; no: number; blank: number; total: number; pct: number | null };
/** Ours: Yes = 1, Partly = 0.5, No = 0, over the items answered; blank items are listed, not counted. The weakest axis is the lowest percentage among axes with at least one answer (ties: first in order). */
export function evaluateCoverage(a: Cov) {
  const axes: AxisResult[] = AXES.map((x) => {
    let yes = 0, partly = 0, no = 0, blank = 0;
    x.items.forEach((_, i) => { const v = a[ckey(x.id, i)] ?? ""; if (v === "yes") yes++; else if (v === "partly") partly++; else if (v === "no") no++; else blank++; });
    const answered = yes + partly + no;
    return { id: x.id, yes, partly, no, blank, total: x.items.length, pct: answered === 0 ? null : Math.round(((yes + partly / 2) / answered) * 100) };
  });
  const answered = axes.reduce((s, x) => s + x.total - x.blank, 0);
  const scored = axes.filter((x) => x.pct !== null);
  const weakest = scored.length > 1 ? scored.reduce((m, x) => (x.pct! < m.pct! ? x : m)).id : null;
  return { axes, answered, weakest };
}
