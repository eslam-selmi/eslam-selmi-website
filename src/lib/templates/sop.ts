import type { SheetSpec, SlideSpec } from "@/lib/toolkit/export/office";
import { TEMPLATES } from "./library";
export type Step = { action: string; who: string; when: string; check: string };
export type Sop = { name: string; purpose: string; scope: string; owner: string; version: string; steps: Step[]; forms: string[] };
export const emptySop = (): Sop => ({ name: "", purpose: "", scope: "", owner: "", version: "1", steps: [{ action: "", who: "", when: "", check: "" }], forms: [] });
export const SOP_SAMPLE: { ar: Sop; en: Sop } = {
  ar: { name: "استقبال متدرب جديد", purpose: "أن يبدأ المتدرب الجديد يومه الأول وهو يعرف مكانه ومهامه.", scope: "كل المتدربين الجدد في الإدارة.", owner: "مسؤول التدريب", version: "1", forms: ["attendance", "evaluation"],
    steps: [{ action: "تأكيد الموعد والمكان مع المتدرب قبل يوم", who: "منسق التدريب", when: "قبل يوم", check: "وصلت رسالة تأكيد" }, { action: "تسجيل الحضور في كشف الحضور", who: "المدرب", when: "اليوم الأول، أول ساعة", check: "كل الأسماء مسجلة" }, { action: "شرح الدور والخطة الأسبوعية", who: "المدرب", when: "اليوم الأول", check: "المتدرب يعيد شرح مهامه" }, { action: "جمع تقييم المتدرب للدورة", who: "المدرب", when: "آخر يوم", check: "نموذج التقييم مكتمل" }] },
  en: { name: "Welcoming a new trainee", purpose: "A new trainee starts day one knowing where to go and what to do.", scope: "All new trainees in the department.", owner: "Training lead", version: "1", forms: ["attendance", "evaluation"],
    steps: [{ action: "Confirm time and place with the trainee a day before", who: "Training coordinator", when: "One day before", check: "Confirmation message received" }, { action: "Record attendance on the attendance sheet", who: "Trainer", when: "Day one, first hour", check: "All names recorded" }, { action: "Explain the role and the weekly plan", who: "Trainer", when: "Day one", check: "Trainee can restate their tasks" }, { action: "Collect the course feedback form", who: "Trainer", when: "Last day", check: "Form completed" }] },
};
const live = (s: Step[]) => s.filter((x) => Object.values(x).some((v) => v.trim()));
export function sopProblems(s: Sop, ar: boolean): string[] {
  const out: string[] = []; const st = live(s.steps);
  if (!s.name.trim()) out.push(ar ? "اكتب اسم الإجراء" : "Name the procedure");
  if (!st.length) out.push(ar ? "أضف خطوة واحدة على الأقل" : "Add at least one step");
  st.forEach((x, i) => { if (!x.action.trim()) out.push(ar ? `الخطوة ${i + 1}: اكتب ماذا يحدث` : `Step ${i + 1}: say what happens`); if (!x.who.trim()) out.push(ar ? `الخطوة ${i + 1}: من المسؤول؟` : `Step ${i + 1}: who is responsible?`); });
  return out;
}
const formNames = (ids: string[], ar: boolean) => ids.map((id) => TEMPLATES.find((t) => t.id === id)).filter(Boolean).map((t) => (ar ? t!.ar : t!.en));
export function sopSheet(s: Sop, ar: boolean): SheetSpec {
  const L = (a: string, e: string) => (ar ? a : e); const st = live(s.steps);
  const rows: (string | number)[][] = st.map((x, i) => [i + 1, x.action, x.who, x.when, x.check]);
  return { name: L("إجراء", "SOP"), rtl: ar, title: [s.name, `${L("المالك", "Owner")}: ${s.owner}`, `${L("الإصدار", "Version")} ${s.version}`].join(" | "), header: [L("#", "#"), L("الخطوة", "Step"), L("المسؤول", "Responsible"), L("التوقيت", "When"), L("نقطة تحقق", "Check")], rows, widths: [6, 46, 22, 20, 28] };
}
export function sopSlides(s: Sop, ar: boolean): SlideSpec[] {
  const L = (a: string, e: string) => (ar ? a : e); const st = live(s.steps); const f = formNames(s.forms, ar);
  return [
    { title: s.name, bullets: [s.purpose && `${L("الغرض", "Purpose")}: ${s.purpose}`, s.scope && `${L("النطاق", "Scope")}: ${s.scope}`, s.owner && `${L("المالك", "Owner")}: ${s.owner}`, `${L("الإصدار", "Version")}: ${s.version}`, f.length ? `${L("النماذج المرتبطة", "Related forms")}: ${f.join(", ")}` : ""].filter(Boolean) as string[] },
    { title: L("الخطوات", "Steps"), table: { header: ["#", L("الخطوة", "Step"), L("المسؤول", "Responsible"), L("التوقيت", "When"), L("نقطة تحقق", "Check")], rows: st.map((x, i) => [String(i + 1), x.action, x.who, x.when, x.check]) } },
  ];
}
