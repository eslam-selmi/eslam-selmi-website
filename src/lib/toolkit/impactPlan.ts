/**
 * Tool 15: impact measurement plan. The four level names and definitions follow the Kirkpatrick Partners descriptions
 * (https://www.kirkpatrickpartners.com/wp-content/uploads/2024/03/the-new-world-kirkpatrick-model.pdf, one page, read in full).
 * That page defines the four levels only. Timing, baseline, methods and the checks below are this tool's own design, not from that page.
 */
export type Level = 1 | 2 | 3 | 4;
export const LEVELS: { n: Level; ar: string; en: string; defAr: string; defEn: string }[] = [
  { n: 1, ar: "التفاعل", en: "Reaction", defAr: "مدى رؤية المشاركين للتدريب إيجابيًا وجاذبًا وذا صلة بعملهم", defEn: "The degree to which participants find the training favorable, engaging and relevant to their jobs" },
  { n: 2, ar: "التعلم", en: "Learning", defAr: "مدى اكتساب المشاركين المعرفة والمهارة والاتجاه والثقة والالتزام بفضل التدريب", defEn: "The degree to which participants acquire the intended knowledge, skills, attitude, confidence and commitment" },
  { n: 3, ar: "السلوك", en: "Behavior", defAr: "مدى تطبيق المشاركين ما تعلموه عند عودتهم للعمل", defEn: "The degree to which participants apply what they learned when back on the job" },
  { n: 4, ar: "النتائج", en: "Results", defAr: "مدى تحقق النتائج المستهدفة بفضل التدريب وحزمة الدعم والمساءلة", defEn: "The degree to which targeted outcomes occur as a result of the training and the support and accountability package" },
];
/** baseline = how and when the before-training reference is captured (levels 2 to 4). days = offset in days after the training ends. */
export type LevelPlan = { measure: string; method: string; baseline: string; days: string; owner: string };
export type PlanForm = { program: string; outcome: string; levels: Record<Level, LevelPlan>; support: string };
const EL: LevelPlan = { measure: "", method: "", baseline: "", days: "", owner: "" };
export const EMPTY_PLAN: PlanForm = { program: "", outcome: "", levels: { 1: { ...EL }, 2: { ...EL }, 3: { ...EL }, 4: { ...EL } }, support: "" };
/** Suggested methods per level; the user may type any other. */
export const METHOD_HINTS: Record<Level, { ar: string[]; en: string[] }> = {
  1: { ar: ["استمارة تقييم نهاية الجلسة"], en: ["End-of-session feedback form"] },
  2: { ar: ["اختبار قبلي وبعدي", "تقييم عملي"], en: ["Pre and post test", "Practical assessment"] },
  3: { ar: ["ملاحظة المدير المباشر", "استبيان متابعة"], en: ["Line manager observation", "Follow-up survey"] },
  4: { ar: ["مؤشر أداء قائم في المنشأة"], en: ["An existing business indicator"] },
};
export type PlanIssue = { field: string; level: "error" | "warn"; ar: string; en: string };
const num = (s: string): number | null => { const v = s.trim(); if (!v) return null; const n = Number(v); return Number.isFinite(n) ? n : null; };

export function validatePlan(f: PlanForm): PlanIssue[] {
  const out: PlanIssue[] = [];
  if (!f.program.trim()) out.push({ field: "program", level: "error", ar: "اكتب اسم البرنامج", en: "Enter the program name" });
  if (!f.outcome.trim()) out.push({ field: "outcome", level: "error", ar: "اكتب النتيجة المستهدفة من التدريب", en: "Enter the result the training should contribute to" });
  for (const L of LEVELS) {
    const p = f.levels[L.n];
    const k = `l${L.n}`;
    if (!p.measure.trim()) out.push({ field: `${k}.measure`, level: "error", ar: `ما الذي سيُقاس في مستوى ${L.ar}؟`, en: `What will be measured at ${L.en}?` });
    if (!p.method.trim()) out.push({ field: `${k}.method`, level: "error", ar: "بأي أداة؟", en: "With which tool?" });
    const d = num(p.days);
    if (p.days.trim() === "" ) out.push({ field: `${k}.days`, level: "error", ar: "كم يومًا بعد انتهاء التدريب؟", en: "How many days after the training ends?" });
    else if (d === null || d < 0) out.push({ field: `${k}.days`, level: "error", ar: "أدخل عدد أيام صحيحًا (٠ أو أكثر)", en: "Enter a valid number of days (0 or more)" });
    if (L.n > 1 && !p.baseline.trim()) out.push({ field: `${k}.baseline`, level: "warn", ar: "لا يوجد مرجع قبل التدريب. القياس بعد التدريب وحده لا يُظهر التغيّر", en: "No before-training reference. A measure taken only after training does not show change" });
    if (!p.owner.trim()) out.push({ field: `${k}.owner`, level: "warn", ar: "حدّد من يجمع هذه البيانات", en: "Say who collects this data" });
  }
  const d3 = num(f.levels[3].days), d4 = num(f.levels[4].days);
  if (d3 !== null && d3 < 1) out.push({ field: "l3.days", level: "warn", ar: "السلوك يُقاس بعد العودة للعمل، فاجعله يومًا واحدًا على الأقل بعد التدريب", en: "Behavior is observed back on the job, so allow at least 1 day after training" });
  if (d3 !== null && d4 !== null && d4 < d3) out.push({ field: "l4.days", level: "warn", ar: "قياس النتائج قبل قياس السلوك: النتائج غالبًا تتأخر عن التطبيق", en: "Results are measured before behavior: results usually lag application" });
  if (!f.support.trim()) out.push({ field: "support", level: "warn", ar: "لم تحدد دعمًا بعد التدريب (مثل متابعة المدير أو أدوات مساعدة). بدونه قد لا يظهر السلوك المطلوب", en: "No support after training is set (such as manager follow-up or job aids). Without it the target behavior may not appear" });
  return out;
}
export const planHasErrors = (is: PlanIssue[]) => is.some((i) => i.level === "error");

/** The plan sorted by when each level is measured, as a timeline. */
export function timeline(f: PlanForm): { n: Level; days: number }[] {
  return LEVELS.map((L) => ({ n: L.n, days: num(f.levels[L.n].days) })).filter((x): x is { n: Level; days: number } => x.days !== null && x.days >= 0).sort((a, b) => a.days - b.days || a.n - b.n);
}

export function planText(f: PlanForm, lang: "ar" | "en"): string {
  const ar = lang === "ar";
  const lines: string[] = [ar ? `خطة قياس الأثر: ${f.program}` : `Impact measurement plan: ${f.program}`, (ar ? "النتيجة المستهدفة: " : "Target result: ") + f.outcome, ""];
  for (const L of LEVELS) {
    const p = f.levels[L.n];
    lines.push(`${ar ? "المستوى" : "Level"} ${L.n} ${ar ? L.ar : L.en}`);
    lines.push(`${ar ? "يُقاس" : "Measure"}: ${p.measure}`, `${ar ? "الأداة" : "Tool"}: ${p.method}`);
    if (L.n > 1) lines.push(`${ar ? "المرجع قبل التدريب" : "Before-training reference"}: ${p.baseline.trim() || (ar ? "غير محدد" : "not set")}`);
    lines.push(`${ar ? "التوقيت" : "When"}: ${p.days} ${ar ? "يومًا بعد انتهاء التدريب" : "days after training ends"}`);
    if (p.owner.trim()) lines.push(`${ar ? "المسؤول" : "Owner"}: ${p.owner}`);
    lines.push("");
  }
  if (f.support.trim()) lines.push((ar ? "الدعم بعد التدريب: " : "Support after training: ") + f.support, "");
  lines.push(ar ? "ملاحظة: التغيّر بين المرجع والقياس لا يثبت وحده أن التدريب هو السبب. وثّق العوامل الأخرى المؤثرة." : "Note: a change from the before-training reference to the later measure does not by itself show the training caused it. Record other factors that could explain it.");
  return lines.join("\n");
}
