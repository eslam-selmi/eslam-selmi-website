import type { SheetSpec, SlideSpec } from "@/lib/toolkit/export/office";
import { TEMPLATES } from "./library";

/** SOP builder. The section set follows the EPA "Guidance for Preparing Standard
 * Operating Procedures" (QA/G-6, April 2007, read by us), administrative SOP
 * track: title (with revision number and date), purpose, applicability/scope,
 * summary of procedure, definitions, personnel responsibilities, procedure
 * steps, records management (forms), and quality checks. Our builder keeps the
 * same ideas in a compact form; the step fields (action, who, when, check) and
 * all checks and wording are ours. Saved on this device only. */
export type Step = { action: string; who: string; when: string; check: string };
export type Sop = {
  name: string; purpose: string; scope: string; summary: string;
  definitions: string; responsibilities: string; records: string;
  owner: string; version: string; reviewDate: string;
  steps: Step[]; forms: string[];
};
export const emptySop = (): Sop => ({ name: "", purpose: "", scope: "", summary: "", definitions: "", responsibilities: "", records: "", owner: "", version: "1", reviewDate: "", steps: [{ action: "", who: "", when: "", check: "" }], forms: [] });
export const SOP_SAMPLE: { ar: Sop; en: Sop } = {
  ar: { name: "استقبال متدرب جديد", purpose: "أن يبدأ المتدرب الجديد يومه الأول وهو يعرف مكانه ومهامه.", scope: "كل المتدربين الجدد في الإدارة.", summary: "من تأكيد الموعد قبل يوم حتى جمع تقييم الدورة في آخر يوم.", definitions: "المتدرب الجديد: من التحق بالبرنامج خلال آخر ٣٠ يومًا.", responsibilities: "منسق التدريب: التواصل والتجهيز. المدرب: التنفيذ والتسجيل.", records: "يحفظ كشف الحضور ونموذج التقييم في ملف الدورة لدى مسؤول التدريب.", owner: "مسؤول التدريب", version: "1", reviewDate: "2027-01-01", forms: ["attendance", "evaluation"],
    steps: [{ action: "تأكيد الموعد والمكان مع المتدرب قبل يوم", who: "منسق التدريب", when: "قبل يوم", check: "وصلت رسالة تأكيد" }, { action: "تسجيل الحضور في كشف الحضور", who: "المدرب", when: "اليوم الأول، أول ساعة", check: "كل الأسماء مسجلة" }, { action: "شرح الدور والخطة الأسبوعية", who: "المدرب", when: "اليوم الأول", check: "المتدرب يعيد شرح مهامه" }, { action: "جمع تقييم المتدرب للدورة", who: "المدرب", when: "آخر يوم", check: "نموذج التقييم مكتمل" }] },
  en: { name: "Welcoming a new trainee", purpose: "A new trainee starts day one knowing where to go and what to do.", scope: "All new trainees in the department.", summary: "From confirming the appointment a day ahead to collecting the course feedback on the last day.", definitions: "New trainee: anyone who joined the program in the last 30 days.", responsibilities: "Training coordinator: contact and preparation. Trainer: delivery and recording.", records: "The attendance sheet and feedback form are kept in the course file with the training lead.", owner: "Training lead", version: "1", reviewDate: "2027-01-01", forms: ["attendance", "evaluation"],
    steps: [{ action: "Confirm time and place with the trainee a day before", who: "Training coordinator", when: "One day before", check: "Confirmation message received" }, { action: "Record attendance on the attendance sheet", who: "Trainer", when: "Day one, first hour", check: "All names recorded" }, { action: "Explain the role and the weekly plan", who: "Trainer", when: "Day one", check: "Trainee can restate their tasks" }, { action: "Collect the course feedback form", who: "Trainer", when: "Last day", check: "Form completed" }] },
};
const live = (s: Step[]) => s.filter((x) => Object.values(x).some((v) => v.trim()));
export function sopProblems(s: Sop, ar: boolean): string[] {
  const out: string[] = []; const st = live(s.steps);
  if (!s.name.trim()) out.push(ar ? "اكتب اسم الإجراء" : "Name the procedure");
  if (!s.purpose.trim()) out.push(ar ? "اكتب الغرض؛ المصدر يجعله قلب الإجراء" : "Write the purpose; the source makes it the heart of the procedure");
  if (!s.scope.trim()) out.push(ar ? "حدد النطاق: متى يُتبع هذا الإجراء وعلى من ينطبق" : "Set the scope: when this procedure is followed and who it applies to");
  if (!st.length) out.push(ar ? "أضف خطوة واحدة على الأقل" : "Add at least one step");
  st.forEach((x, i) => {
    if (!x.action.trim()) out.push(ar ? `الخطوة ${i + 1}: اكتب ماذا يحدث` : `Step ${i + 1}: say what happens`);
    if (!x.who.trim()) out.push(ar ? `الخطوة ${i + 1}: من المسؤول؟` : `Step ${i + 1}: who is responsible?`);
  });
  return out;
}
/** Non-blocking improvements grounded in the same source. */
export function sopWarnings(s: Sop, ar: boolean): string[] {
  const out: string[] = []; const st = live(s.steps);
  st.forEach((x, i) => { if (!x.check.trim()) out.push(ar ? `الخطوة ${i + 1}: بلا نقطة تحقق؛ كيف نعرف أنها تمت؟` : `Step ${i + 1}: no check point; how do we know it happened?`); });
  if (!s.summary.trim()) out.push(ar ? "أضف ملخصًا للإجراء في سطر؛ يسهّل على القارئ فهم الكل قبل الخطوات" : "Add a one-line procedure summary; it helps the reader grasp the whole before the steps");
  if (!s.responsibilities.trim()) out.push(ar ? "اذكر مسؤوليات الأدوار قبل الخطوات (المصدر يخصص لها قسمًا)" : "Name role responsibilities before the steps (the source gives them their own section)");
  if (!s.reviewDate.trim()) out.push(ar ? "حدد تاريخ المراجعة القادم؛ الإجراء بلا مراجعة يتقادم" : "Set the next review date; an unreviewed procedure goes stale");
  if (!s.records.trim() && s.forms.length === 0) out.push(ar ? "اذكر السجلات: أين تحفظ نماذج هذا الإجراء؟" : "Name the records: where are this procedure's forms kept?");
  return out;
}
const formNames = (ids: string[], ar: boolean) => ids.map((id) => TEMPLATES.find((t) => t.id === id)).filter(Boolean).map((t) => (ar ? t!.ar : t!.en));
const metaRows = (s: Sop, ar: boolean): (string | number)[][] => {
  const L = (a: string, e: string) => (ar ? a : e);
  return [
    [L("الغرض", "Purpose"), s.purpose], [L("النطاق", "Scope"), s.scope], [L("ملخص الإجراء", "Procedure summary"), s.summary],
    [L("التعريفات", "Definitions"), s.definitions], [L("المسؤوليات", "Responsibilities"), s.responsibilities], [L("إدارة السجلات", "Records management"), s.records],
    [L("المالك", "Owner"), s.owner], [L("الإصدار", "Version"), s.version], [L("تاريخ المراجعة", "Review date"), s.reviewDate],
  ].filter((r) => String(r[1]).trim());
};
export function sopSheets(s: Sop, ar: boolean): SheetSpec[] {
  const L = (a: string, e: string) => (ar ? a : e); const st = live(s.steps);
  const title = [s.name, `${L("المالك", "Owner")}: ${s.owner}`, `${L("الإصدار", "Version")} ${s.version}`].join(" | ");
  return [
    { name: L("التعريف", "Overview"), rtl: ar, title, header: [L("البند", "Item"), L("المحتوى", "Content")], rows: metaRows(s, ar), widths: [24, 80] },
    { name: L("الخطوات", "Steps"), rtl: ar, title, header: [L("#", "#"), L("الخطوة", "Step"), L("المسؤول", "Responsible"), L("التوقيت", "When"), L("نقطة تحقق", "Check")], rows: st.map((x, i) => [i + 1, x.action, x.who, x.when, x.check]), widths: [6, 46, 22, 20, 28] },
  ];
}
export function sopSheet(s: Sop, ar: boolean): SheetSpec { return sopSheets(s, ar)[1]; }
export function sopSlides(s: Sop, ar: boolean): SlideSpec[] {
  const L = (a: string, e: string) => (ar ? a : e); const st = live(s.steps); const f = formNames(s.forms, ar);
  return [
    { title: s.name, bullets: [s.purpose && `${L("الغرض", "Purpose")}: ${s.purpose}`, s.scope && `${L("النطاق", "Scope")}: ${s.scope}`, s.summary && `${L("الملخص", "Summary")}: ${s.summary}`, s.owner && `${L("المالك", "Owner")}: ${s.owner}`, `${L("الإصدار", "Version")}: ${s.version}`, s.reviewDate && `${L("تاريخ المراجعة", "Review date")}: ${s.reviewDate}`, f.length ? `${L("النماذج المرتبطة", "Related forms")}: ${f.join(", ")}` : ""].filter(Boolean) as string[] },
    { title: L("الخطوات", "Steps"), table: { header: ["#", L("الخطوة", "Step"), L("المسؤول", "Responsible"), L("التوقيت", "When"), L("نقطة تحقق", "Check")], rows: st.map((x, i) => [String(i + 1), x.action, x.who, x.when, x.check]) } },
    ...(metaRows(s, ar).length ? [{ title: L("التعريفات والمسؤوليات والسجلات", "Definitions, responsibilities, records"), bullets: metaRows(s, ar).filter((r) => ["التعريفات", "Definitions", "المسؤوليات", "Responsibilities", "إدارة السجلات", "Records management"].includes(String(r[0]))).map((r) => `${r[0]}: ${r[1]}`) } as SlideSpec] : []),
  ];
}
