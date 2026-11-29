/** Tool 24. Training material quality checklist for slides, the trainer guide and exercises.
 * Source read in full: NYU "12 Principles of Multimedia" one-page summary of Richard Mayer's Multimedia Learning (2001)
 * https://www.nyu.edu/content/dam/nyu/facultyResources/documents/ESMITS/12PrinciplesofMultimedia.pdf . The slide items that name a Mayer principle are our reading of that summary into a yes/no check.
 * Mayer's book was not read. Items marked "ours" (guide and exercise items, and the neighbouring practical checks) are NOT from Mayer or any standard.
 * The readiness percentage is this tool's own simple count, not a standard, and there is no pass mark. Pure logic, no I/O. */
export type Group = "slides" | "guide" | "exercises";
export type Ans = "" | "yes" | "partly" | "no" | "na";
export type Item = { id: string; group: Group; ar: string; en: string; srcAr: string; srcEn: string };
export const GROUPS: { id: Group; ar: string; en: string }[] = [{ id: "slides", ar: "الشرائح", en: "Slides" }, { id: "guide", ar: "دليل المدرب", en: "Trainer guide" }, { id: "exercises", ar: "التمارين", en: "Exercises" }];
const M = (p: string, a: string) => ({ srcAr: `مبدأ ${a} (ماير)`, srcEn: `Mayer: ${p} principle` });
const O = { srcAr: "من وضعنا", srcEn: "Ours" };
export const ITEMS: Item[] = [
  { id: "s1", group: "slides", ar: "كل شريحة تخدم هدفًا في الدرس، وحُذف منها ما لا يخدمه من صور وكلام وصوت.", en: "Every slide serves a point in the lesson, and extra pictures, words and sounds that do not were removed.", ...M("Coherence", "الترابط") },
  { id: "s2", group: "slides", ar: "العناوين وألوان التمييز تُظهر ما هو الأهم وكيف تتنظم الفكرة.", en: "Headings and highlights show what matters most and how the material is organized.", ...M("Signaling", "التأشير") },
  { id: "s3", group: "slides", ar: "كل صورة أو رسم قريب من الكلام الذي يشرحه.", en: "Each picture or diagram sits close to the words that explain it.", ...M("Spatial contiguity", "القرب المكاني") },
  { id: "s4", group: "slides", ar: "الدرس مقسّم إلى أجزاء قصيرة يتحكم المتدرب في وتيرتها.", en: "The lesson is split into short parts that the learner can pace.", ...M("Segmenting", "التجزئة") },
  { id: "s5", group: "slides", ar: "تُشرح المصطلحات الأساسية قبل الدخول في الفكرة المعقدة.", en: "Key terms are explained before the complex idea.", ...M("Pre-training", "التدريب المسبق") },
  { id: "s6", group: "slides", ar: "تُستخدم صور أو رسوم مع الكلام وليس كلام فقط.", en: "Pictures or diagrams are used with the words, not words alone.", ...M("Multimedia", "الوسائط المتعددة") },
  { id: "s7", group: "slides", ar: "اللغة قريبة من الحديث المباشر وليست رسمية جامدة.", en: "The language is conversational, not stiff and formal.", ...M("Personalization", "التخصيص") },
  { id: "g1", group: "guide", ar: "الدليل يذكر هدف كل جزء ومدته وما يفعله المدرب فيه.", en: "The guide states each part's objective, its time and what the trainer does.", ...O },
  { id: "g2", group: "guide", ar: "الأمثلة والأسئلة المقترحة مكتوبة، وليست متروكة لارتجال المدرب.", en: "Suggested examples and questions are written out, not left to improvisation.", ...O },
  { id: "g3", group: "guide", ar: "ذُكرت المواد والتجهيزات المطلوبة قبل الجلسة.", en: "Materials and setup needed before the session are listed.", ...O },
  { id: "x1", group: "exercises", ar: "لكل تمرين تعليمات واضحة ومدة محددة.", en: "Each exercise has clear instructions and a set time.", ...O },
  { id: "x2", group: "exercises", ar: "التمرين يشبه مهمة حقيقية من عمل المتدرب.", en: "The exercise resembles a real task from the participant's job.", ...O },
  { id: "x3", group: "exercises", ar: "هناك إجابة نموذجية أو معيار للحكم على الناتج.", en: "There is a model answer or a standard for judging the result.", ...O },
];
export type Summary = { answered: number; applicable: number; yes: number; partly: number; no: number; na: number; pct: number | null; gaps: Item[]; partlyItems: Item[]; byGroup: Record<Group, { yes: number; applicable: number }> };
/** Readiness percent = (yes + half of partly) / applicable items answered, rounded. N/A items and unanswered items are left out. */
export function summarize(a: Record<string, Ans>): Summary {
  const byGroup = { slides: { yes: 0, applicable: 0 }, guide: { yes: 0, applicable: 0 }, exercises: { yes: 0, applicable: 0 } };
  let yes = 0, partly = 0, no = 0, na = 0;
  for (const i of ITEMS) { const v = a[i.id]; if (v === "na") { na++; continue; } if (v === "yes" || v === "partly" || v === "no") { byGroup[i.group].applicable++; if (v === "yes") { yes++; byGroup[i.group].yes++; } else if (v === "partly") partly++; else no++; } }
  const applicable = yes + partly + no;
  return { answered: applicable + na, applicable, yes, partly, no, na, pct: applicable ? Math.round(((yes + partly / 2) / applicable) * 100) : null, gaps: ITEMS.filter((i) => a[i.id] === "no"), partlyItems: ITEMS.filter((i) => a[i.id] === "partly"), byGroup };
}
export const QUALITY_SAMPLE: Record<string, Ans> = { s1: "yes", s2: "yes", s3: "no", s4: "partly", s5: "no", s6: "yes", s7: "yes", g1: "yes", g2: "partly", g3: "na", x1: "yes", x2: "no", x3: "yes" };
