/**
 * Tool 40: trainer professional development log. Two hour kinds: delivering training and
 * developing yourself. The CPD notion (a professional keeps proof of continued learning)
 * follows the Hargill House glossary of training and occupational learning terms (read by us).
 * The two kinds, the fields and the statement layout are our design; hours are the user's own.
 * Saved on this device only; nothing is sent.
 */
export type PdKind = "delivery" | "development";
export type PdEntry = { id: string; date: string; kind: PdKind; name: string; provider: string; hours: string; note: string };
export const KIND_LABEL: Record<PdKind, { ar: string; en: string }> = {
  delivery: { ar: "ساعات تقديم تدريبي", en: "Training delivery hours" },
  development: { ar: "ساعات تطوير مهني", en: "Professional development hours" },
};
let uid = 0;
export const newEntry = (): PdEntry => ({ id: `e${Date.now().toString(36)}-${(uid += 1)}`, date: "", kind: "delivery", name: "", provider: "", hours: "", note: "" });
export const EMPTY_LOG: PdEntry[] = [];
export type PdIssue = { id: string; level: "error"; ar: string; en: string };
export const num = (s: string) => { const v = Number(String(s).replace(",", ".")); return Number.isFinite(v) ? v : NaN; };
export function validateLog(entries: PdEntry[]): PdIssue[] {
  const out: PdIssue[] = [];
  entries.forEach((e, i) => {
    const n = i + 1;
    if (!e.name.trim()) out.push({ id: e.id, level: "error", ar: `السجل ${n}: اكتب اسم النشاط`, en: `Entry ${n}: name the activity` });
    if (!e.date.trim()) out.push({ id: e.id, level: "error", ar: `السجل ${n}: اكتب التاريخ`, en: `Entry ${n}: set the date` });
    const h = num(e.hours);
    if (!(h > 0)) out.push({ id: e.id, level: "error", ar: `السجل ${n}: الساعات رقم أكبر من صفر`, en: `Entry ${n}: hours must be a number over zero` });
  });
  return out;
}
export const sorted = (entries: PdEntry[]) => [...entries].sort((a, b) => a.date.localeCompare(b.date));
export function totals(entries: PdEntry[]): { delivery: number; development: number; total: number } {
  const d = entries.filter((e) => e.kind === "delivery").reduce((a, e) => a + (num(e.hours) || 0), 0);
  const v = entries.filter((e) => e.kind === "development").reduce((a, e) => a + (num(e.hours) || 0), 0);
  const r = (x: number) => Math.round(x * 100) / 100;
  return { delivery: r(d), development: r(v), total: r(d + v) };
}
export const yearsOf = (entries: PdEntry[]) => [...new Set(entries.map((e) => e.date.slice(0, 4)).filter((y) => y.length === 4))].sort();
export function logRows(entries: PdEntry[], ar: boolean): (string | number)[][] {
  return sorted(entries).map((e) => [e.date, ar ? KIND_LABEL[e.kind].ar : KIND_LABEL[e.kind].en, e.name, e.provider, num(e.hours) || 0, e.note]);
}
export const SAMPLE_LOG_AR: PdEntry[] = [
  { id: "s1", date: "2026-03-14", kind: "delivery", name: "برنامج مهارات التوجيه للمديرين", provider: "شركة الأفق للتدريب", hours: "12", note: "يومان" },
  { id: "s2", date: "2026-04-02", kind: "development", name: "دورة تصميم التجارب التعليمية", provider: "منصة تعليمية", hours: "6", note: "" },
  { id: "s3", date: "2026-05-20", kind: "delivery", name: "ورشة كتابة أهداف التعلم", provider: "شركة الأفق للتدريب", hours: "4", note: "" },
  { id: "s4", date: "2026-06-09", kind: "development", name: "قراءة منهجية قياس الأثر وتطبيقها", provider: "ذاتي", hours: "3", note: "ملخص موثق" },
];
export const SAMPLE_LOG_EN: PdEntry[] = [
  { id: "s1", date: "2026-03-14", kind: "delivery", name: "Coaching skills for managers program", provider: "Ofoq Training Co.", hours: "12", note: "Two days" },
  { id: "s2", date: "2026-04-02", kind: "development", name: "Learning experience design course", provider: "Online platform", hours: "6", note: "" },
  { id: "s3", date: "2026-05-20", kind: "delivery", name: "Writing learning objectives workshop", provider: "Ofoq Training Co.", hours: "4", note: "" },
  { id: "s4", date: "2026-06-09", kind: "development", name: "Reading impact measurement method and applying it", provider: "Self", hours: "3", note: "Documented summary" },
];
