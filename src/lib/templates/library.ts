import type { SheetSpec, SlideSpec } from "@/lib/toolkit/export/office";
export type Row = string[];
export type TemplateId = "plan" | "scorecard";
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
];
const n = (s: string) => { const v = Number(String(s).replace(",", ".")); return Number.isFinite(v) ? v : 0; };
export function totals(id: TemplateId, rows: Row[]) {
  if (id === "plan") return { label: ["مجموع الساعات", "Total hours"], value: rows.reduce((a, r) => a + n(r[3]), 0) };
  const w = rows.reduce((a, r) => a + n(r[1]), 0);
  return { label: ["الدرجة النهائية %", "Final score %"], value: w ? Math.round((rows.reduce((a, r) => a + n(r[1]) * n(r[2]), 0) / w) * 100) / 100 : 0 };
}
export function sheetFor(t: Tpl, ar: boolean, rows: Row[]): SheetSpec {
  const L = ar ? 0 : 1; const clean = rows.filter((r) => r.some((c) => c.trim()));
  const body = clean.map((r) => r.map((c, i) => (t.cols[i].num ? n(c) : c)));
  const first = 4, last = 3 + clean.length; const tot = totals(t.id, clean);
  const totalRow: (string | number | { formula: string })[] = t.cols.map(() => "");
  totalRow[0] = tot.label[L] as string;
  const last_i = t.cols.length - 1;
  totalRow[last_i] = { formula: t.id === "plan" ? `SUM(D${first}:D${last})` : `IFERROR(SUMPRODUCT(B${first}:B${last},C${first}:C${last})/SUM(B${first}:B${last}),0)` };
  return { name: t[ar ? "ar" : "en"], rtl: ar, title: t[ar ? "ar" : "en"], header: t.cols.map((c) => c[ar ? "ar" : "en"]), rows: [...body, totalRow], widths: [34, 20, 16, 12] };
}
export function slidesFor(t: Tpl, ar: boolean, rows: Row[]): SlideSpec[] {
  const L = ar ? 0 : 1; const clean = rows.filter((r) => r.some((c) => c.trim())); const tot = totals(t.id, clean);
  return [{ title: t[ar ? "ar" : "en"], table: { header: t.cols.map((c) => c[ar ? "ar" : "en"]), rows: [...clean, [tot.label[L], ...Array(t.cols.length - 2).fill(""), String(tot.value)]] } }];
}
