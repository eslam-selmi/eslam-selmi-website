/** Tool 22. Outline structure (modules with titles and objectives, agenda and timing, supplies list, SAY/DISCUSS/ASK/DO action tags, sequencing by tasks or by topic) follows the ATD guide "Creating a Participant/Facilitator Guide", whose text we read. The checks and the time arithmetic are ours. */
export const ACTS = [
  { id: "SAY", ar: "قل", en: "Say", dAr: "نص يقوله المدرب للمتعلمين", dEn: "text to communicate to learners" },
  { id: "DISCUSS", ar: "ناقش", en: "Discuss", dAr: "توضيح مفهوم لدعم حوار مع المتعلمين", dEn: "illustrate concepts to support an exchange with learners" },
  { id: "ASK", ar: "اسأل", en: "Ask", dAr: "أسئلة مثل استطلاع افتتاحي أو فحص معرفة", dEn: "questions such as opening polls and knowledge checks" },
  { id: "DO", ar: "نفّذ", en: "Do", dAr: "تعليمات لعمل مثل عرض عملي أو تمرين", dEn: "instructions for actions such as demonstrations and exercises" },
] as const;
export type Act = (typeof ACTS)[number]["id"];
export type Lesson = { title: string; min: number; topics?: string };
/** Topics under a lesson: one per line, titles only, no minutes of their own. Blank lines are dropped; at most 10 are kept. */
export const topicsOf = (l: Lesson): string[] => (l.topics ?? "").split(/\n/).map((x) => x.trim()).filter(Boolean).slice(0, 10);
export type Mod = { title: string; obj: string; min: number; acts: Act[]; supplies: string; purpose?: string; points?: string; lessons?: Lesson[] };
export type Plan = { title: string; total: number; seq: "tasks" | "topic"; mods: Mod[] };
export type Flag = "title" | "obj" | "min" | "acts" | "check" | "lessons";
export const EMPTY_MOD: Mod = { title: "", obj: "", min: 0, acts: [], supplies: "", purpose: "", points: "", lessons: [] };
export const lessonSum = (m: Mod) => (m.lessons ?? []).reduce((a, l) => a + Math.max(0, Math.round(l.min) || 0), 0);
export const hm = (m: number) => { const h = Math.floor(m / 60); const r = m % 60; return h ? `${h}:${String(r).padStart(2, "0")}` : `0:${String(r).padStart(2, "0")}`; };
export function flagsOf(m: Mod): Flag[] {
  const f: Flag[] = [];
  if (!m.title.trim()) f.push("title");
  if (!m.obj.trim()) f.push("obj");
  if (!(m.min > 0)) f.push("min");
  if (m.acts.length === 0) f.push("acts");
  else if (!m.acts.includes("ASK") && !m.acts.includes("DO")) f.push("check");
  const ls = lessonSum(m); if ((m.lessons ?? []).length > 0 && ls !== Math.round(m.min || 0)) f.push("lessons");
  return f;
}
export function evaluate(p: Plan) {
  let at = 0;
  const rows = p.mods.map((m) => { const start = at; at += Math.max(0, Math.round(m.min) || 0); let ls = start; const lessons = (m.lessons ?? []).map((l) => { const a = ls; ls += Math.max(0, Math.round(l.min) || 0); return { l, start: a, end: ls }; }); return { m, start, end: at, flags: flagsOf(m), lessons }; });
  const sum = at; const diff = p.total > 0 ? sum - p.total : null;
  const supplies = [...new Set(p.mods.flatMap((m) => m.supplies.split(/[\n,،]/).map((x) => x.trim()).filter(Boolean)))];
  return { rows, sum, diff, supplies };
}
/** Spread the available minutes over modules that have no minutes yet; equal split, remainder to the first modules. */
export function spreadEven(p: Plan): Plan {
  const n = p.mods.length; if (!n || !(p.total > 0)) return p;
  const base = Math.floor(p.total / n); const rem = p.total - base * n;
  return { ...p, mods: p.mods.map((m, i) => ({ ...m, min: base + (i < rem ? 1 : 0) })) };
}
