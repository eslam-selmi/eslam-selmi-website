import { mulberry } from "./ui";
export type Need = "comp" | "auto" | "belong" | "meaning";
export type Elem = "points" | "badges" | "levels" | "board" | "progress" | "goals" | "story" | "team" | "choice" | "prizes";
export const ELEMS: { id: Elem; n: string; d: string; cost: number; serves: string; need?: Need }[] = [
  { id: "points", n: "النقاط", d: "تمنح على الأفعال المهمة", cost: 2, serves: "تقيس الفعل", need: "comp" },
  { id: "badges", n: "الشارات", d: "تقدير لإنجاز محدد", cost: 1, serves: "تكرم الإنجاز", need: "comp" },
  { id: "levels", n: "المستويات", d: "مراحل تفتح بعدد نقاط", cost: 2, serves: "تنظم الرحلة", need: "comp" },
  { id: "board", n: "لوحة الترتيب", d: "مقارنة بين المتدربين", cost: 1, serves: "تنافس" },
  { id: "progress", n: "شريط التقدم", d: "كم أنجزت وكم بقي", cost: 1, serves: "يحفز الإكمال", need: "comp" },
  { id: "goals", n: "المهام الأسبوعية", d: "أهداف صغيرة بوقت", cost: 2, serves: "تصنع الإيقاع" },
  { id: "story", n: "قصة تربط الوحدات", d: "رحلة واحدة عبر الدورة", cost: 3, serves: "تعطي معنى", need: "meaning" },
  { id: "team", n: "تحديات الفرق", d: "إنجاز جماعي مشترك", cost: 2, serves: "ينتمي لفريق", need: "belong" },
  { id: "choice", n: "مسارات اختيارية", d: "يختار المتدرب تحديه", cost: 2, serves: "استقلالية", need: "auto" },
  { id: "prizes", n: "جوائز مادية", d: "هدية للمتصدرين", cost: 2, serves: "تعزز" },
];
export type Config = { elems: Elem[]; links: Partial<Record<Elem, string>>; pts: { start: number; finish: number; correct: number; help: number } };
export type Kind = "achiever" | "explorer" | "social" | "purpose";
export const KINDS: { id: Kind; n: string; need: Need; d: string }[] = [
  { id: "achiever", n: "المنجزون", need: "comp", d: "يريدون أن يتقدموا" },
  { id: "explorer", n: "المستكشفون", need: "auto", d: "يريدون أن يختاروا" },
  { id: "social", n: "الاجتماعيون", need: "belong", d: "يريدون فريقا" },
  { id: "purpose", n: "أصحاب المعنى", need: "meaning", d: "يريدون أثرا واضحا" },
];
export type L = { id: number; kind: Kind; base: number; w: Record<Need, number>; ext: number; perf: number; alive: boolean; dropWeek: number; eng: number[] };
export function makeLearners(seed = 11): L[] {
  const r = mulberry(seed); const out: L[] = []; let id = 0;
  for (const k of KINDS) for (let i = 0; i < 10; i++) {
    const w: Record<Need, number> = { comp: 0.16 + r() * 0.1, auto: 0.16 + r() * 0.1, belong: 0.16 + r() * 0.1, meaning: 0.16 + r() * 0.1 };
    w[k.need] = 0.62 + r() * 0.2;
    out.push({ id: id++, kind: k.id, base: 0.4 + r() * 0.14, w, ext: (k.id === "achiever" ? 0.5 : k.id === "explorer" ? 0.22 : k.id === "social" ? 0.3 : 0.12) + r() * 0.12, perf: r(), alive: true, dropWeek: 0, eng: [] });
  }
  return out;
}
/** share of the points table placed on easy actions (start) vs understanding (correct/finish/help) */
export const gaming = (c: Config) => { const t = c.pts.start + c.pts.finish + c.pts.correct + c.pts.help || 1; return c.pts.start / t; };
const has = (c: Config, e: Elem) => c.elems.includes(e);
/** Engagement of a learner in week t (1..8). Returns score and the breakdown (intrinsic vs extrinsic) */
export function engagement(l: L, c: Config, t: number, rankFrac: number) {
  const g = gaming(c);
  const sat: Record<Need, number> = { comp: 0, auto: 0, belong: 0, meaning: 0 };
  if (has(c, "levels")) sat.comp += 0.4;
  if (has(c, "progress")) sat.comp += 0.25;
  if (has(c, "badges")) sat.comp += 0.2 + (c.links.badges && c.links.badges !== "start" ? 0.1 : 0);
  if (has(c, "points")) sat.comp += g > 0.5 ? 0.05 : 0.22;
  if (has(c, "board")) { sat.comp += rankFrac > 0.67 ? 0.5 : rankFrac > 0.33 ? 0.1 : -0.55; sat.belong += 0.08; }
  if (has(c, "team")) sat.belong += 0.7;
  if (has(c, "story")) sat.meaning += 0.7;
  if (has(c, "choice")) sat.auto += 0.7;
  if (has(c, "goals")) sat.comp += 0.15;
  let intr = 0; (Object.keys(sat) as Need[]).forEach((n) => (intr += l.w[n] * Math.min(1, sat[n])));
  const prizesOn = has(c, "prizes") && t <= 4;
  const over = has(c, "prizes") && t >= 5 ? 0.55 : has(c, "points") && g > 0.6 ? 0.85 : 1;
  const ext = l.ext * ((has(c, "points") ? 0.4 * Math.max(0, 1 - 0.22 * (t - 1)) : 0) + (has(c, "badges") ? 0.12 : 0) + (prizesOn ? 0.75 : 0));
  const novelty = 0.24 * Math.exp(-0.62 * (t - 1));
  const rhythm = has(c, "goals") && t >= 3 ? 0.08 : 0;
  const e = l.base + novelty + intr * over * 0.7 + ext + rhythm - 0.04 * t;
  return { e, intr: intr * over * 0.7, ext };
}
export function stepWeek(ls: L[], c: Config, t: number, seed: number) {
  const r = mulberry(seed * 100 + t);
  const alive = ls.filter((l) => l.alive).sort((a, b) => b.perf - a.perf);
  alive.forEach((l, i) => {
    const frac = 1 - i / Math.max(1, alive.length - 1);
    const { e } = engagement(l, c, t, frac);
    l.eng.push(e);
    const p = e < 0.5 ? Math.min(0.85, (0.5 - e) * 1.5 + 0.06) : Math.max(0.02, 0.06 - (e - 0.5) * 0.25);
    if (r() < p) { l.alive = false; l.dropWeek = t; }
  });
}
export function activeCount(ls: L[]) { return ls.filter((l) => l.alive).length; }
export function comprehension(c: Config) { const g = gaming(c); return Math.round((0.88 - 0.55 * g) * 100); }
