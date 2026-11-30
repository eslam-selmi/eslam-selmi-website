/**
 * Tool 23: pre and post test builder. One multiple-choice set printed as a before form and an
 * after form with an answer key; comparing before with after measures learning (Kirkpatrick
 * level 2, the Learning level definition from the Kirkpatrick Partners page we read in full).
 * There is no answer-collecting link: the trainer runs the forms through their own channels and
 * types the tally afterwards. Editor, checks and wording are ours. Saved on this device only.
 */
export type Mcq = { id: string; text: string; choices: string[]; correct: number; why: string };
export type Quiz = { title: string; questions: Mcq[] };
export const MAX_Q = 20;
export const CHOICES_PER_Q = 4;
let uid = 0;
export const newQuestion = (): Mcq => ({ id: `q${Date.now().toString(36)}-${(uid += 1)}`, text: "", choices: ["", "", "", ""], correct: 0, why: "" });
export const EMPTY_QUIZ: Quiz = { title: "", questions: [newQuestion()] };
export type QuizIssue = { level: "error"; ar: string; en: string };
export function validateQuiz(q: Quiz): QuizIssue[] {
  const out: QuizIssue[] = [];
  if (!q.title.trim()) out.push({ level: "error", ar: "اكتب عنوان الاختبار", en: "Name the test" });
  if (!q.questions.length) out.push({ level: "error", ar: "أضف سؤالًا واحدًا على الأقل", en: "Add at least one question" });
  q.questions.forEach((x, i) => {
    const n = i + 1;
    if (!x.text.trim()) out.push({ level: "error", ar: `السؤال ${n}: اكتب نص السؤال`, en: `Question ${n}: write the question` });
    const written = x.choices.map((c) => c.trim()).filter(Boolean).length;
    if (written < 2) out.push({ level: "error", ar: `السؤال ${n}: اكتب خيارين على الأقل`, en: `Question ${n}: write at least two choices` });
    if (!(x.correct >= 0 && x.correct < x.choices.length) || !x.choices[x.correct]?.trim()) out.push({ level: "error", ar: `السؤال ${n}: حدد الإجابة الصحيحة من الخيارات المكتوبة`, en: `Question ${n}: mark the correct answer among the written choices` });
  });
  return out;
}
/** Trim, drop empty choices and remap the correct index. Assumes a valid quiz. */
export function normalizeQuiz(q: Quiz): Quiz {
  return { title: q.title.trim(), questions: q.questions.filter((x) => x.text.trim()).map((x) => {
    const keep = x.choices.map((c, i) => ({ c: c.trim(), i })).filter((k) => k.c);
    return { ...x, text: x.text.trim(), choices: keep.map((k) => k.c), correct: Math.max(0, keep.findIndex((k) => k.i === x.correct)), why: x.why.trim() };
  }) };
}
export type Tally = { nBefore: string; nAfter: string; before: Record<string, string>; after: Record<string, string> };
export const emptyTally = (q: Quiz): Tally => ({ nBefore: "", nAfter: "", before: Object.fromEntries(q.questions.map((x) => [x.id, ""])), after: Object.fromEntries(q.questions.map((x) => [x.id, ""])) });
export const pct = (num: number, den: number) => (den > 0 ? Math.round((num / den) * 1000) / 10 : NaN);
export type TallyRow = { id: string; text: string; beforePct: number; afterPct: number; delta: number };
export function tallyRows(q: Quiz, t: Tally): TallyRow[] {
  const nb = Number(t.nBefore) || 0, na = Number(t.nAfter) || 0;
  return normalizeQuiz(q).questions.map((x) => {
    const b = pct(Number(t.before[x.id]) || 0, nb), a = pct(Number(t.after[x.id]) || 0, na);
    return { id: x.id, text: x.text, beforePct: b, afterPct: a, delta: Math.round((a - b) * 10) / 10 };
  });
}
export function tallyIssue(q: Quiz, t: Tally, ar: boolean): string | null {
  const nb = Number(t.nBefore) || 0, na = Number(t.nAfter) || 0;
  if (nb < 1 || na < 1) return ar ? "اكتب عدد المتدربين في الجولتين (قبل وبعد)" : "Enter the trainee counts for both rounds (before and after)";
  for (const x of q.questions) {
    if ((Number(t.before[x.id]) || 0) > nb) return ar ? "عدد الصحيحة «قبل» أكبر من عدد المتدربين في أحد الأسئلة" : "A before count is over the trainee count in one question";
    if ((Number(t.after[x.id]) || 0) > na) return ar ? "عدد الصحيحة «بعد» أكبر من عدد المتدربين في أحد الأسئلة" : "An after count is over the trainee count in one question";
  }
  return null;
}
export const SAMPLE_QUIZ_AR: Quiz = { title: "اختبار برنامج مهارات التوجيه (مثال)", questions: [
  { id: "q1", text: "متى يكون إعطاء الملاحظة أكثر فائدة؟", choices: ["في تقييم نهاية السنة فقط", "قريبًا من وقوع السلوك وعلى انفراد", "أمام الفريق ليعرف الجميع", "بعد أن يتكرر الخطأ عشر مرات"], correct: 1, why: "القرب الزمني والخصوصية يجعلان الملاحظة مقبولة وقابلة للتطبيق" },
  { id: "q2", text: "أي صيغة تصف سلوكًا يمكن ملاحظته؟", choices: ["كن أكثر التزامًا", "حسّن أداءك العام", "تحدث باختصار في الاجتماعات", "قاطعت منى مرتين في اجتماع اليوم"], correct: 3, why: "وصف واقعة محددة لا حكم عام" },
  { id: "q3", text: "ما أفضل ختام لجلسة ملاحظات؟", choices: ["الاتفاق على خطوة تالية محددة", "الاعتذار عن صراحتك", "تكرار النقاط نفسها بحزم", "إنهاء الجلسة دون التزام"], correct: 0, why: "الخطوة التالية تحول الحديث إلى تغيير" },
] };
export const SAMPLE_QUIZ_EN: Quiz = { title: "Coaching skills program test (sample)", questions: [
  { id: "q1", text: "When is feedback most useful?", choices: ["Only in the yearly review", "Close to the behavior and in private", "In front of the team so everyone knows", "After the mistake repeats ten times"], correct: 1, why: "Recency and privacy keep feedback acceptable and actionable" },
  { id: "q2", text: "Which wording describes observable behavior?", choices: ["Be more committed", "Improve your overall performance", "Keep it short in meetings", "You spoke over Dana twice in today's meeting"], correct: 3, why: "A specific event, not a general judgment" },
  { id: "q3", text: "What is the best close for a feedback session?", choices: ["Agreeing one specific next step", "Apologizing for being direct", "Repeating the same points firmly", "Ending with no commitment"], correct: 0, why: "A next step turns talk into change" },
] };
