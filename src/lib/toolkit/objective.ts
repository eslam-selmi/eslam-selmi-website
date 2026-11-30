/**
 * Tool 20 data. Six categories, 19 cognitive processes, four knowledge types and their one-line definitions
 * come from Krathwohl (2002), "A Revision of Bloom's Taxonomy: An Overview", Tables 2 and 3.
 * The ABCD parts (audience, behavior, condition, degree) come from the UT Arlington "ABCD Outcome Writing Model" sheet, which cites Heinich et al. (1996).
 * The Arabic verbs, the sentence order, the vague-verb list and the checks are ours.
 */
export type Process = { en: string; verbEn: string; verbs: string[] };
export type Level = { id: string; ar: string; en: string; defAr: string; defEn: string; procs: Process[] };
const p = (en: string, verbEn: string, ...verbs: string[]): Process => ({ en, verbEn, verbs });
export const LEVELS: Level[] = [
  { id: "remember", ar: "التذكّر", en: "Remember", defAr: "استرجاع المعرفة ذات الصلة من الذاكرة طويلة المدى.", defEn: "Retrieving relevant knowledge from long-term memory.",
    procs: [p("Recognizing", "recognize", "يتعرّف على"), p("Recalling", "recall", "يستدعي", "يذكر")] },
  { id: "understand", ar: "الفهم", en: "Understand", defAr: "تحديد معنى الرسائل التعليمية، شفهية أو مكتوبة أو بيانية.", defEn: "Determining the meaning of instructional messages, including oral, written and graphic communication.",
    procs: [p("Interpreting", "interpret", "يفسّر"), p("Exemplifying", "exemplify", "يمثّل بأمثلة على"), p("Classifying", "classify", "يصنّف"), p("Summarizing", "summarize", "يلخّص"), p("Inferring", "infer", "يستنتج"), p("Comparing", "compare", "يقارن بين"), p("Explaining", "explain", "يشرح")] },
  { id: "apply", ar: "التطبيق", en: "Apply", defAr: "تنفيذ إجراء أو استخدامه في موقف معطى.", defEn: "Carrying out or using a procedure in a given situation.",
    procs: [p("Executing", "execute", "ينفّذ"), p("Implementing", "implement", "يطبّق")] },
  { id: "analyze", ar: "التحليل", en: "Analyze", defAr: "تفكيك المادة إلى أجزائها ورصد علاقة الأجزاء ببعضها وبالبنية أو الغرض العام.", defEn: "Breaking material into its constituent parts and detecting how the parts relate to one another and to an overall structure or purpose.",
    procs: [p("Differentiating", "differentiate", "يميّز بين"), p("Organizing", "organize", "ينظّم"), p("Attributing", "attribute", "ينسب")] },
  { id: "evaluate", ar: "التقويم", en: "Evaluate", defAr: "إصدار أحكام بناءً على معايير ومقاييس.", defEn: "Making judgments based on criteria and standards.",
    procs: [p("Checking", "check", "يتحقق من"), p("Critiquing", "critique", "ينتقد")] },
  { id: "create", ar: "الإبداع (الإنشاء)", en: "Create", defAr: "جمع العناصر لتكوين كلٍّ جديد متماسك أو إنتاج عمل أصلي.", defEn: "Putting elements together to form a novel, coherent whole or make an original product.",
    procs: [p("Generating", "generate", "يولّد"), p("Planning", "plan", "يخطّط لـ"), p("Producing", "produce", "ينتج")] },
];
export const KNOW = [
  { id: "A", ar: "معرفة الحقائق", en: "Factual knowledge", defAr: "العناصر الأساسية التي يلزم أن يعرفها الدارس.", defEn: "The basic elements students must know." },
  { id: "B", ar: "معرفة المفاهيم", en: "Conceptual knowledge", defAr: "العلاقات بين العناصر الأساسية داخل بنية أكبر.", defEn: "The interrelationships among the basic elements within a larger structure." },
  { id: "C", ar: "معرفة الإجراءات", en: "Procedural knowledge", defAr: "كيف يُنجَز شيء، وطرق البحث، ومعايير استخدام المهارات.", defEn: "How to do something; methods of inquiry and criteria for using skills." },
  { id: "D", ar: "المعرفة ما وراء المعرفية", en: "Metacognitive knowledge", defAr: "معرفة الإدراك عمومًا ووعي الشخص بإدراكه هو.", defEn: "Knowledge of cognition in general and awareness of one's own cognition." },
] as const;

export type Draft = { lvl: string; proc: number; vi: number; custom: string; obj: string; aud: string; cond: string; deg: string; know: string; sample?: "sample" | "adapted" };
export const EMPTY: Draft = { lvl: "apply", proc: 0, vi: 0, custom: "", obj: "", aud: "", cond: "", deg: "", know: "" };
export const levelOf = (id: string) => LEVELS.find((l) => l.id === id) ?? LEVELS[0];
export const processOf = (d: Draft) => { const l = levelOf(d.lvl); return l.procs[d.proc] ?? l.procs[0]; };

const VAGUE_AR = ["يفهم", "يعرف", "يدرك", "يعي", "يقدّر", "يلم بـ", "يتعلم"];
const VAGUE_EN = ["understand", "know", "appreciate", "be aware of", "learn", "be familiar with"];
const clean = (s: string) => s.replace(/[\u064B-\u065F\u0640]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
export const isVague = (verb: string) => { const v = clean(verb); return v !== "" && [...VAGUE_AR, ...VAGUE_EN].some((x) => clean(x) === v); };

export function verbText(d: Draft, ar: boolean) {
  const c = d.custom.trim(); if (c) return c;
  const pr = processOf(d); return ar ? (pr.verbs[d.vi] ?? pr.verbs[0]) : pr.verbEn;
}

/** Sentence order follows the ABCD template, with the condition first (the sheet's own example 2 does the same). */
export function sentence(d: Draft, ar: boolean): string {
  const join = (...a: string[]) => a.map((x) => x.trim()).filter(Boolean).join(" ");
  const aud = d.aud.trim() || (ar ? "[الفئة]" : "[audience]");
  const obj = d.obj.trim() || (ar ? "[ماذا]" : "[what]");
  const v = verbText(d, ar);
  if (ar) { const c = d.cond.trim(); return join(c ? c + "،" : "", "سيكون", aud, "قادرًا على أن", v, obj, d.deg) + "."; }
  const c = d.cond.trim(); const cc = c ? c.charAt(0).toUpperCase() + c.slice(1) + "," : "";
  const body = join(cc, cc ? aud : aud.charAt(0).toUpperCase() + aud.slice(1), "will be able to", v, obj, d.deg);
  return body + ".";
}

export type Check = "aud" | "obj" | "cond" | "deg" | "vague";
export function checks(d: Draft): Check[] {
  const out: Check[] = [];
  if (!d.aud.trim()) out.push("aud"); if (!d.obj.trim()) out.push("obj");
  if (!d.cond.trim()) out.push("cond"); if (!d.deg.trim()) out.push("deg");
  if (isVague(d.custom)) out.push("vague");
  return out;
}
export const cellLabel = (d: Draft, ar: boolean) => {
  const k = KNOW.find((x) => x.id === d.know); if (!k) return "";
  const l = levelOf(d.lvl); return ar ? `${l.ar} × ${k.ar}` : `${l.en} × ${k.en}`;
};
