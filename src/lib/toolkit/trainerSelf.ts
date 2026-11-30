/**
 * Tool 34. A trainer rates themself on four areas: analysis, design, delivery and facilitation, measurement.
 * The item wording condenses ATD's Talent Development Capability Model definitions (Nov 2024) for Instructional Design, Training Delivery and Facilitation and Evaluating Impact.
 * The four area names, the 1 to 4 rating scale and its labels, and the priority rule are ours. ATD publishes no rating scale for these items.
 */
export type Area = { id: string; ar: string; en: string; items: { ar: string; en: string }[] };
export const AREAS: Area[] = [
  { id: "analysis", ar: "التحليل", en: "Analysis", items: [
    { ar: "أقيّم احتياجات المتدربين قبل تصميم أي برنامج", en: "I assess training needs before designing a program" },
    { ar: "أربط الاحتياج بأهداف العمل لدى الجهة", en: "I link needs to the organization's business goals" },
    { ar: "أجمع بيانات وأحللها لأدعم قرارات الاحتياج", en: "I collect and analyze data to support needs decisions" }] },
  { id: "design", ar: "التصميم", en: "Design", items: [
    { ar: "أصمم البرنامج وفق خطوات معلنة: احتياج، فتصميم، فتطوير مواد، فتقويم", en: "I design programs in stated steps: needs, design, materials, evaluation" },
    { ar: "أختار الأساليب والتقنيات عن قصد بحسب الفئة المستهدفة", en: "I choose methods and technologies on purpose for the audience" },
    { ar: "أبني التصميم على مبادئ تعلم الكبار", en: "I base my design on adult learning principles" },
    { ar: "أطوّر مواد تساعد المتدرب على تطبيق ما تعلّمه", en: "I develop materials that help trainees apply what they learn" }] },
  { id: "delivery", ar: "التنفيذ والتيسير", en: "Delivery and facilitation", items: [
    { ar: "أتعرّف على احتياجات المتعلمين قبل الجلسة", en: "I learn the learners' needs before the session" },
    { ar: "أهيّئ بيئة التعلم المناسبة", en: "I prepare the right learning environment" },
    { ar: "أختار خيارات التنفيذ والوسائط لتكون التجربة جذابة وقابلة للتطبيق", en: "I choose delivery options and media that make learning engaging and applicable" },
    { ar: "أبني علاقة مع المشاركين وأُشركهم", en: "I build rapport with participants and involve them" }] },
  { id: "measurement", ar: "القياس", en: "Measurement", items: [
    { ar: "أستخدم طريقة منهجية متعددة المستويات لتقويم برامجي", en: "I use a systematic, multilevel method to evaluate my programs" },
    { ar: "أجمع بيانات مرتبطة بأهداف العمل", en: "I collect data tied to business goals" },
    { ar: "أحلّل النتائج وأرفعها لأصحاب المصلحة", en: "I analyze results and report them to stakeholders" },
    { ar: "أستخدم النتائج لتحسين برامجي", en: "I use results to improve my programs" }] },
];
export const SCALE = [
  { v: 1, ar: "لا أمارسه بعد", en: "Not practising yet" },
  { v: 2, ar: "أمارسه بمساعدة", en: "Practising with help" },
  { v: 3, ar: "أمارسه باستقلال", en: "Practising on my own" },
  { v: 4, ar: "أمارسه وأساعد غيري عليه", en: "Practising and helping others" },
] as const;
export type Ratings = Record<string, number>; // "area:index" -> 1..4
export const akey = (a: string, i: number) => `${a}:${i}`;
/** Ours: area average over the items rated (one decimal). Priorities are items rated 1 or 2; lowest area = lowest average among areas with at least one rating (needs two rated areas). */
export function evaluateSelf(r: Ratings) {
  const areas = AREAS.map((x) => {
    const vals = x.items.map((_, i) => r[akey(x.id, i)]).filter((v): v is number => v >= 1 && v <= 4);
    return { id: x.id, rated: vals.length, total: x.items.length, avg: vals.length ? Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10) / 10 : null };
  });
  const scored = areas.filter((x) => x.avg !== null);
  const lowest = scored.length > 1 ? scored.reduce((m, x) => (x.avg! < m.avg! ? x : m)).id : null;
  const priorities = AREAS.flatMap((x) => x.items.map((it, i) => ({ area: x.id, index: i, v: r[akey(x.id, i)], it }))).filter((p) => p.v === 1 || p.v === 2).sort((a, b) => a.v - b.v);
  return { areas, rated: areas.reduce((s, x) => s + x.rated, 0), lowest, priorities };
}
