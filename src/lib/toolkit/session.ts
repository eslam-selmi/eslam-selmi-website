/** Tool 21. Lays a session out minute by minute. Plain arithmetic on the trainer's own segments.
 * No source sets a correct explain-to-activity ratio, so the tool shows the split and one prompt when explanation minutes exceed activity minutes.
 * That prompt is a question to the trainer, not a rule. */
import { parseNum } from "./kpi";
export type SegKind = "open" | "explain" | "activity" | "review" | "close" | "break";
export const SEG_KINDS: { id: SegKind; ar: string; en: string }[] = [
  { id: "open", ar: "افتتاح", en: "Opening" },
  { id: "explain", ar: "شرح", en: "Explanation" },
  { id: "activity", ar: "نشاط", en: "Activity" },
  { id: "review", ar: "مراجعة", en: "Review" },
  { id: "close", ar: "ختام", en: "Closing" },
  { id: "break", ar: "استراحة", en: "Break" },
];
export type Seg = { name: string; kind: SegKind; mins: string };
export type SegOut = { name: string; kind: SegKind; mins: number; from: number; to: number };
export type SessionResult = { segs: SegOut[]; used: number; length: number | null; diff: number | null; explain: number; activity: number; ignored: number; explainOverActivity: boolean };
/** "09:30" -> minutes from midnight, or null. Latin digits only. */
export function parseClock(s: string): number | null {
  const m = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(s); if (!m) return null; const h = +m[1], mi = +m[2];
  return h > 23 || mi > 59 ? null : h * 60 + mi;
}
export function fmtClock(total: number): string { const t = ((total % 1440) + 1440) % 1440; return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; }
export function computeSession(segs: Seg[], lengthStr: string, startStr: string): SessionResult {
  const start = parseClock(startStr) ?? 0; let at = start, ignored = 0, explain = 0, activity = 0; const out: SegOut[] = [];
  for (const s of segs) {
    if (!s.name.trim() && !s.mins.trim()) continue; const m = parseNum(s.mins);
    if (m === null || m <= 0) { ignored++; continue; }
    out.push({ name: s.name, kind: s.kind, mins: m, from: at, to: at + m }); at += m;
    if (s.kind === "explain") explain += m; if (s.kind === "activity") activity += m;
  }
  const used = at - start; const len = parseNum(lengthStr); const length = len !== null && len > 0 ? len : null;
  return { segs: out, used, length, diff: length === null ? null : length - used, explain, activity, ignored, explainOverActivity: explain > activity && explain > 0 };
}
export const SESSION_SAMPLE: { ar: Seg[]; en: Seg[] } = {
  ar: [{ name: "ترحيب وهدف الجلسة", kind: "open", mins: "10" }, { name: "شرح خطوات إعطاء الملاحظات", kind: "explain", mins: "20" }, { name: "تمرين بالأزواج", kind: "activity", mins: "25" }, { name: "استراحة", kind: "break", mins: "10" }, { name: "مراجعة ما تعلمناه", kind: "review", mins: "10" }, { name: "التزام كل مشارك", kind: "close", mins: "5" }],
  en: [{ name: "Welcome and session goal", kind: "open", mins: "10" }, { name: "Explain the steps of giving feedback", kind: "explain", mins: "20" }, { name: "Practice in pairs", kind: "activity", mins: "25" }, { name: "Break", kind: "break", mins: "10" }, { name: "Review what we learned", kind: "review", mins: "10" }, { name: "Each participant commits to one action", kind: "close", mins: "5" }],
};
