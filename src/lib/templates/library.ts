import type { SheetSpec, SlideSpec } from "@/lib/toolkit/export/office";
export type Row = string[];
export type TemplateId = "plan" | "scorecard" | "attendance" | "evaluation";
export type Meta = { preparedBy: string; date: string; notes: string };
export type Tpl = {
  id: TemplateId; ar: string; en: string; dAr: string; dEn: string;
  cols: { ar: string; en: string; num?: boolean }[];
  sample: { ar: Row[]; en: Row[] };
};
export const TEMPLATES: Tpl[] = [
  { id: "plan", ar: "خطة تدريب", en: "Training plan", dAr: "جدول جلسات التدريب مع المدرب والتاريخ والساعات، ويحسب مجموع الساعات.", dEn: "Training sessions with trainer, date and hours. Totals the hours.",
    cols: [{ ar: "الجلسة", en: "Session" }, { ar: "المدرب", en: "Trainer" }, { ar: "التاريخ", en: "Date" }, { ar: "الساعات", en: "Hours", num: true }],
    sample: { ar: [["مقدمة عن الدور", "اسم المدرب", "2026-01-10", "2"], ["مهارات الحوار", "اسم المدرب", "2026-01-11", "3"]], en: [["Role introduction", "Trainer name", "2026-01-10", "2"], ["Conversation skills", "Trainer name", "2026-01-11", "3"]] } },
  { id: "scorecard", ar: "بطاقة تقييم أداء", en: "Performance scorecard", dAr: "الأهداف وأوزانها ونسبة التحقق، وتحسب الدرجة النهائية الموزونة.", dEn: "Goals, weights and achievement. Computes the weighted final score.",
    cols: [{ ar: "الهدف", en: "Goal" }, { ar: "الوزن", en: "Weight", num: true }, { ar: "التحقق %", en: "Achieved %", num: true }],
    sample: { ar: [["جودة التنفيذ", "50", "90"], ["التسليم في الموعد", "30", "100"], ["المتابعة", "20", "60"]], en: [["Delivery quality", "50", "90"], ["On-time delivery", "30", "100"], ["Follow-up", "20", "60"]] } },
  { id: "attendance", ar: "كشف حضور", en: "Attendance sheet", dAr: "أسماء المتدربين والرقم الوظيفي وحضور كل يوم، ويحسب عدد المسجلين ونسبة الحضور.", dEn: "Trainee names, employee number and attendance per day. Counts trainees and the attendance rate.",
    cols: [{ ar: "الاسم", en: "Name" }, { ar: "الرقم الوظيفي", en: "Employee no." }, { ar: "اليوم 1 (1=حضر)", en: "Day 1 (1=present)", num: true }, { ar: "اليوم 2 (1=حضر)", en: "Day 2 (1=present)", num: true }],
    sample: { ar: [["متدرب 1", "1001", "1", "1"], ["متدرب 2", "1002", "1", "0"], ["متدرب 3", "1003", "0", "1"]], en: [["Trainee 1", "1001", "1", "1"], ["Trainee 2", "1002", "1", "0"], ["Trainee 3", "1003", "0", "1"]] } },
  { id: "evaluation", ar: "تقييم المتدرب للدورة", en: "Course feedback form", dAr: "بنود يقيمها المتدرب من 1 إلى 5، ويحسب متوسط كل بند والمتوسط العام.", dEn: "Items rated 1 to 5. Computes the overall average.",
    cols: [{ ar: "البند", en: "Item" }, { ar: "التقييم (1 إلى 5)", en: "Rating (1 to 5)", num: true }, { ar: "ملاحظة", en: "Comment" }],
    sample: { ar: [["وضوح الأهداف", "5", ""], ["فائدة المحتوى", "4", "أمثلة أكثر"], ["أداء المدرب", "5", ""]], en: [["Clear objectives", "5", ""], ["Useful content", "4", "More examples"], ["Trainer delivery", "5", ""]] } },
];
const n = (s: string) => { const v = Number(String(s).replace(",", ".")); return Number.isFinite(v) ? v : 0; };
export function totals(id: TemplateId, rows: Row[]) {
  if (id === "plan") return { label: ["مجموع الساعات", "Total hours"], value: rows.reduce((a, r) => a + n(r[3]), 0) };
  if (id === "attendance") { const cells = rows.length * 2; const p = rows.reduce((a, r) => a + (n(r[2]) > 0 ? 1 : 0) + (n(r[3]) > 0 ? 1 : 0), 0); return { label: ["نسبة الحضور %", "Attendance rate %"], value: cells ? Math.round((p / cells) * 1000) / 10 : 0 }; }
  if (id === "evaluation") return { label: ["المتوسط العام", "Overall average"], value: rows.length ? Math.round((rows.reduce((a, r) => a + n(r[1]), 0) / rows.length) * 100) / 100 : 0 };
  const w = rows.reduce((a, r) => a + n(r[1]), 0);
  return { label: ["الدرجة النهائية %", "Final score %"], value: w ? Math.round((rows.reduce((a, r) => a + n(r[1]) * n(r[2]), 0) / w) * 100) / 100 : 0 };
}
export function sheetFor(t: Tpl, ar: boolean, rows: Row[], meta?: Meta): SheetSpec {
  const L = ar ? 0 : 1; const clean = rows.filter((r) => r.some((c) => c.trim()));
  const body = clean.map((r) => r.map((c, i) => (t.cols[i].num ? n(c) : c)));
  const first = 4, last = 3 + clean.length; const tot = totals(t.id, clean);
  const totalRow: (string | number | { formula: string })[] = t.cols.map(() => "");
  totalRow[0] = tot.label[L] as string;
  const last_i = t.cols.length - 1;
  const F: Record<string, string> = { plan: `SUM(D${first}:D${last})`, scorecard: `IFERROR(ROUND(SUMPRODUCT(B${first}:B${last},C${first}:C${last})/SUM(B${first}:B${last}),2),0)`, attendance: `IFERROR(ROUND(COUNTIF(C${first}:D${last},">0")/(ROWS(C${first}:D${last})*2)*100,1),0)`, evaluation: `IFERROR(ROUND(AVERAGE(B${first}:B${last}),2),0)` };
  totalRow[t.id === "evaluation" ? 1 : t.id === "attendance" ? 2 : last_i] = clean.length ? { formula: F[t.id] } : 0; // no rows: a range ending above its own row would be a circular reference
  return { name: t[ar ? "ar" : "en"], rtl: ar, title: [t[ar ? "ar" : "en"], meta?.preparedBy && `${ar ? "إعداد" : "Prepared by"}: ${meta.preparedBy}`, meta?.date].filter(Boolean).join(" | "), header: t.cols.map((c) => c[ar ? "ar" : "en"]), rows: [...body, totalRow], widths: [34, 20, 18, 18] };
}
export function slidesFor(t: Tpl, ar: boolean, rows: Row[], meta?: Meta): SlideSpec[] {
  const L = ar ? 0 : 1; const clean = rows.filter((r) => r.some((c) => c.trim())); const tot = totals(t.id, clean);
  const cover: SlideSpec = { title: t[ar ? "ar" : "en"], bullets: [meta?.preparedBy && `${ar ? "إعداد" : "Prepared by"}: ${meta.preparedBy}`, meta?.date && `${ar ? "التاريخ" : "Date"}: ${meta.date}`, `${tot.label[L]}: ${tot.value}`, meta?.notes].filter(Boolean) as string[] };
  return [cover, { title: t[ar ? "ar" : "en"], table: { header: t.cols.map((c) => c[ar ? "ar" : "en"]), rows: [...clean, [tot.label[L], ...Array(t.cols.length - 2).fill(""), String(tot.value)]] } }];
}
