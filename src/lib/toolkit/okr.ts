/** OKR branch of tool 8. Read: Google re:Work, "Set goals with OKRs" (https://rework.withgoogle.com/intl/en/guides/set-goals-with-okrs).
 * Guide rules used: avoid "keep/maintain/continue" objectives; key results describe outcomes, not activities (consult, help, analyze, participate);
 * about three key results per objective; grade 0.0 to 1.0 per key result and take a rough average; 0.6 to 0.7 is the guide's sweet spot.
 * The word lists are signals only. The Arabic words are our own translations of the guide's examples, not from the guide. */
export type KR = { text: string; start: string; target: string; current: string };
export type Okr = { objective: string; krs: KR[] };
const MAINT = /^\s*(?:keep|maintain|continue|sustain|الحفاظ|نحافظ|استمرار|الاستمرار|نواصل|مواصلة)/i;
const ACTIVITY = /\b(?:consult|help|analy[sz]e|participate|assess)\b|(?:استشار|مساعد|نساعد|تحليل|نحلل|مشارك|نشارك|تقييم الوضع)/i;
export type OkrNote = { kind: "maint" | "activity" | "few" | "many" | "no-objective" | "no-kr" | "no-number"; n?: number };
const num = (s: string) => { const v = Number(String(s).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(",", ".")); return s.trim() !== "" && Number.isFinite(v) ? v : null; };
export function gradeKr(k: KR): number | null {
  const a = num(k.start), b = num(k.target), c = num(k.current);
  if (a === null || b === null || c === null || a === b) return null;
  return Math.round(Math.min(1, Math.max(0, (c - a) / (b - a))) * 100) / 100;
}
export function checkOkr(o: Okr): { notes: OkrNote[]; grades: (number | null)[]; grade: number | null; zone: "none" | "below" | "sweet" | "above" } {
  const notes: OkrNote[] = []; const krs = o.krs.filter((k) => k.text.trim());
  if (!o.objective.trim()) notes.push({ kind: "no-objective" }); else if (MAINT.test(o.objective)) notes.push({ kind: "maint" });
  if (!krs.length) notes.push({ kind: "no-kr" });
  krs.forEach((k, i) => { if (ACTIVITY.test(k.text)) notes.push({ kind: "activity", n: i + 1 }); if (!/[0-9٠-٩]/.test(k.text) && gradeKr(k) === null) notes.push({ kind: "no-number", n: i + 1 }); });
  if (krs.length > 0 && krs.length < 3) notes.push({ kind: "few" }); if (krs.length > 5) notes.push({ kind: "many" });
  const grades = krs.map(gradeKr); const g = grades.filter((x): x is number => x !== null);
  const grade = g.length ? Math.round((g.reduce((a, b) => a + b, 0) / g.length) * 100) / 100 : null;
  const zone = grade === null ? "none" : grade < 0.6 ? "below" : grade <= 0.7 ? "sweet" : "above";
  return { notes, grades, grade, zone };
}
