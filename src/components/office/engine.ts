import { norm } from "./sim";
export { norm };
export type Who = "sara" | "omar" | "cfo" | "sys";
export type Hit = Record<string, boolean>;
export type RubricItem = { id: string; label: string; any: string[]; tip: string };
export type Flaw = { id: string; why: string; sev: number };
export type Seg = { k: "h" | "p" | "row" | "money" | "total"; s: string; cols?: string[]; flaw?: string };
export type Doc = { title: string; segs: Seg[]; quality: number; notes: string[]; file?: string };
export type Carry = Record<string, string | number | boolean>;
export type Outcome = {
  trust: number; qual: number; budget?: number; minutes?: number;
  msgs?: { who: Who; text: string }[];
  out: { kind: "good" | "mid" | "bad"; title: string; lines: string[] };
  carry?: Carry;
};
export type DecideCtx = { rem: string[]; worst: boolean; carry: Carry; classPct: number; orderPct: number; promptScore: number; budget: number };

export type PromptStep = {
  t: "prompt"; title: string; desc: string; placeholder: string; rubric: RubricItem[];
  flaws: Record<string, Flaw>; build: (h: Hit, carry: Carry) => Doc; reply: (score: number) => string; minutes?: number;
};
export type ReviewStep = { t: "review"; title: string; desc: string };
export type ClassifyStep = { t: "classify"; title: string; desc: string; buckets: { id: string; label: string }[]; items: { x: string; b: string; why: string }[] };
export type OrderStep = { t: "order"; title: string; desc: string; items: { x: string; why: string }[] };
export type DecideStep = { t: "decide"; title: string; desc: string; options: { l: string; d: string; minutes: number; run: (c: DecideCtx) => Outcome }[] };
export type Step = PromptStep | ReviewStep | ClassifyStep | OrderStep | DecideStep;

export type FileRef = { name: string; href: string; what: string };
export type Station = {
  id: number; title: string; place: string; deadline: number; // minutes since midnight
  intro: (c: Carry) => { who: Who; text: string }[];
  files: FileRef[];
  steps: Step[];
  lab?: string; paid?: { n: string; p: string; ar: string }[];
  learn: (c: Carry) => string[];
};

export function analyzeWith(rubric: RubricItem[], prompt: string) {
  const t = norm(prompt);
  const hit: Hit = {};
  for (const r of rubric) hit[r.id] = r.any.some((k) => t.includes(norm(k)));
  const score = Object.values(hit).filter(Boolean).length;
  return { hit, score, empty: t.trim().length < 6 };
}
export const shuffleSeed = <T,>(a: T[], seed: number): T[] => {
  const r = [...a]; let s = seed;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
export const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export type Intent = "greet" | "thanks" | "about" | "off" | "vague" | "task";
export function intentOf(raw: string, score: number): Intent {
  const t = norm(raw).replace(/[؟?!.,،]/g, " ").replace(/\s+/g, " ").trim();
  const has = (a: string[]) => a.some((k) => t.includes(norm(k)));
  const W = t.split(" "); const hasW = (a: string[]) => a.some((k) => W.some((w) => w.startsWith(norm(k))));
  const task = hasW(["اكتب", "اعمل", "صمم", "جهز", "حلل", "لخص", "اطلب", "ابني", "اعد", "عدل", "راجع", "خطه", "رساله", "ملخص", "جدول", "تقرير", "جلسه", "اقترح", "حضر", "اعطني", "اديني", "write", "draft", "plan"]);
  if (task || score >= 2) return "task";
  if (has(["شكرا", "تسلم", "ميرسي", "thanks"])) return "thanks";
  if (has(["مين انت", "انت مين", "بتعمل ايه", "تقدر تعمل", "بتقدر", "ايه اللي تقدر", "who are you", "what can you"])) return "about";
  if (has(["الطقس", "الجو", "اخبار", "كوره", "مباراه", "سعر الدولار", "نكته", "اغنيه", "ترجم", "وصفه", "اكل", "سياسه", "بيتكوين", "حل لي", "واجب", "سيارات", "رحله", "فيلم"])) return "off";
  const words = t.split(" ").filter(Boolean);
  if (has(["ازيك", "عامل ايه", "عامله ايه", "اخبارك", "صباح", "مساء", "اهلا", "مرحبا", "هلا", "سلام", "hello", "hi", "هاي", "كيفك", "شلونك", "ايه الاخبار", "تمام"]) && words.length <= 6) return "greet";
  if (score >= 1 && words.length >= 6) return "task";
  return words.length <= 12 ? "vague" : "task";
}
export function smallTalk(i: Intent, stepTitle: string): string {
  switch (i) {
    case "greet": return `أهلاً بيك! أنا تمام. أنا مساعد كتابة تدريبي بشتغل جوه المنصة دي (محاكاة مش نموذج حي). مهمتنا دلوقتي: «${stepTitle}». قولي عايز إيه بالتفصيل وأنا جاهز.`;
    case "thanks": return "العفو. كمّل وقولي لما تحتاج مني حاجة في المهمة.";
    case "about": return "أنا مساعد كتابة مُحاكى للتدريب. بكتب مسودات وخطط وملخصات من المعلومات اللي تديها لي. ما بدخلش إنترنت، وبغلط وبخترع لو ما قلتلوش، عشان كده لازم تراجعني. قولي المهمة.";
    case "off": return "ده برة اللي أقدر أعمله هنا. أنا مساعد محاكاة محصور في مهام المحطة الحالية، وما عنديش إجابة حقيقية على أسئلة عامة. ارجع لمهمة «" + stepTitle + "» وأنا معاك.";
    default: return "مش متأكد فهمت المطلوب بالظبط. عايزني أكتب إيه، لمين، وبأي شكل وطول؟ كل ما تفصّل أكتر، الرد بيبقى أدق.";
  }
}
