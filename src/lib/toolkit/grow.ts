/** Tool 28. GROW coaching session guide: Goal, Reality, Options, Will.
 * Question source, read in full: University of Warwick, "GROW model example questions" (https://warwick.ac.uk/services/lmd/coachingmentoring/grow_model_example_questions.pdf),
 * which says it is adapted from Whitmore, Coaching for Performance, 1992. The English questions below follow that page. The Arabic is our own translation and has not been reviewed by a coach.
 * The tool shows questions and keeps the manager's notes while the page is open. It does not score a session. */
export type Stage = "goal" | "reality" | "options" | "will";
export const STAGES: { id: Stage; letter: string; ar: string; en: string; q: { ar: string; en: string }[] }[] = [
  { id: "goal", letter: "G", ar: "الهدف", en: "Goal", q: [
    { en: "What do you want to achieve?", ar: "ماذا تريد أن تحقق؟" },
    { en: "What do you want the outcome to be?", ar: "ماذا تريد أن تكون النتيجة؟" },
    { en: "How important is it on a scale of one to ten?", ar: "ما أهميته من واحد إلى عشرة؟" },
    { en: "Imagine the problem has been solved. What would you see, hear and feel?", ar: "تخيّل أن المشكلة حُلّت. ماذا سترى وتسمع وتشعر؟" }] },
  { id: "reality", letter: "R", ar: "الواقع", en: "Reality", q: [
    { en: "What is happening right now?", ar: "ماذا يحدث الآن؟" },
    { en: "What action have you taken so far?", ar: "ما الذي فعلته حتى الآن؟" },
    { en: "What has stopped you?", ar: "ما الذي أوقفك؟" },
    { en: "How much control do you have?", ar: "ما مقدار تحكمك في الموقف؟" },
    { en: "What resources do you have, and what else do you need?", ar: "ما الموارد التي لديك، وماذا تحتاج أيضًا؟" }] },
  { id: "options", letter: "O", ar: "الخيارات", en: "Options", q: [
    { en: "What are all the different ways you could approach this?", ar: "ما الطرق المختلفة التي يمكنك أن تتناول بها الموضوع؟" },
    { en: "What else could you do?", ar: "ماذا يمكنك أن تفعل أيضًا؟" },
    { en: "What are the advantages and disadvantages of each?", ar: "ما مزايا كل خيار وعيوبه؟" },
    { en: "Which option appeals most to you?", ar: "أي خيار يناسبك أكثر؟" }] },
  { id: "will", letter: "W", ar: "الالتزام", en: "Will (what next)", q: [
    { en: "Which option or options do you choose?", ar: "ما الخيار أو الخيارات التي تختارها؟" },
    { en: "What are your measures of success?", ar: "ما مقاييس نجاحك؟" },
    { en: "What is the first step, and when will you start and finish each action?", ar: "ما الخطوة الأولى، ومتى تبدأ وتنتهي من كل إجراء؟" },
    { en: "What support do you need and from whom?", ar: "ما الدعم الذي تحتاجه ومن من؟" },
    { en: "How committed are you on a scale of one to ten? What prevents it from being a ten?", ar: "ما مدى التزامك من واحد إلى عشرة؟ وما الذي يمنع أن يكون عشرة؟" }] },
];
export type Notes = Record<string, string>;
/** Key for a note on question i of a stage. */
export const noteKey = (s: Stage, i: number) => `${s}-${i}`;
export function answeredCount(notes: Notes): { answered: number; total: number } {
  const total = STAGES.reduce((n, s) => n + s.q.length, 0); let answered = 0;
  for (const s of STAGES) s.q.forEach((_, i) => { if ((notes[noteKey(s.id, i)] ?? "").trim()) answered++; });
  return { answered, total };
}
export const GROW_SAMPLE_AR: Notes = { "goal-0": "أن أقدّم ورشتي الأولى دون شرائح", "goal-2": "8", "reality-1": "حضرت جلستين كمراقب", "reality-2": "لا أعرف كيف أتعامل مع الأسئلة", "options-3": "أشارك في التيسير أولًا", "will-3": "أطلب من مديري حضور أول ورشة" };
export const GROW_SAMPLE: Notes = { "goal-0": "Run my first workshop without slides", "goal-2": "8", "reality-1": "Observed two sessions", "reality-2": "Not sure how to handle questions", "options-3": "Co-facilitate once first", "will-3": "Ask my manager to attend the first run" };
