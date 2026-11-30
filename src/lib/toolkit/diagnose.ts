/**
 * Tool 1: "Is it a training problem?" A guided version of the Mager & Pipe performance analysis flow
 * (Analyzing Performance Problems, 1997). The question order and the split between skill/knowledge gaps and
 * expectations, obstacles, consequences and feedback are modeled on the flowchart as described in secondary sources (the book itself was not read); the wording, the
 * "unsure" answer and the report layout are this tool's own. Pure logic, no I/O.
 */
export type Ans = "yes" | "no" | "unsure" | "";
export type QId = "matters" | "couldDo" | "usedTo" | "oftenUsed" | "clear" | "resources" | "punished" | "rewardedWrong" | "feedback";
export type DiagForm = { gap: string; expected: string; ans: Record<QId, Ans> };
export const EMPTY_DIAG: DiagForm = { gap: "", expected: "", ans: { matters: "", couldDo: "", usedTo: "", oftenUsed: "", clear: "", resources: "", punished: "", rewardedWrong: "", feedback: "" } };
export type Question = { id: QId; ar: string; en: string; hintAr: string; hintEn: string; showIf?: (a: Record<QId, Ans>) => boolean };
export const QUESTIONS: Question[] = [
  { id: "matters", ar: "هل المشكلة مهمة بما يكفي لتستحق التدخل (تكلفتها أو أثرها على العملاء أو الجودة أو الأمان)؟", en: "Is the problem important enough to act on (cost, customers, quality, safety)?", hintAr: "إن كان أثرها بسيطًا أو مؤقتًا فقد يكون الأفضل المراقبة فقط.", hintEn: "If the impact is small or temporary, monitoring may be the better choice." },
  { id: "clear", ar: "هل يعرف الناس بالضبط ما المطلوب منهم ومتى يُعدّ الأداء جيدًا؟", en: "Do people know exactly what is expected and what good looks like?", hintAr: "اسأل ٣ منهم عن توقعاتك وقارن إجاباتهم.", hintEn: "Ask three of them what is expected and compare their answers." },
  { id: "couldDo", ar: "لو كانت وظيفتهم تعتمد على ذلك اليوم، هل كانوا سيستطيعون أداء المهمة بشكل صحيح؟", en: "If their job depended on it today, could they do the task correctly?", hintAr: "«لا» تعني فجوة مهارة أو معرفة، وهي التي يعالجها التدريب.", hintEn: "\"No\" points to a skill or knowledge gap, which is what training addresses." },
  { id: "usedTo", ar: "هل سبق أن أدّوها جيدًا في الماضي؟", en: "Have they done it well in the past?", hintAr: "", hintEn: "", showIf: (a) => a.couldDo === "no" },
  { id: "oftenUsed", ar: "هل تُمارَس المهمة بشكل متكرر في العمل؟", en: "Is the task performed often in the job?", hintAr: "", hintEn: "", showIf: (a) => a.couldDo === "no" && a.usedTo === "yes" },
  { id: "resources", ar: "هل لديهم الأدوات والوقت والمعلومات والصلاحيات اللازمة؟", en: "Do they have the tools, time, information and authority they need?", hintAr: "عوائق النظام والعملية تُعالَج بإزالتها لا بالتدريب.", hintEn: "System and process obstacles are removed, not trained away." },
  { id: "punished", ar: "هل يُعاقَب الأداء المطلوب فعلًا (يزيد عليهم عملًا، أو يُنتقدون عليه، أو يخسرون شيئًا)؟", en: "Is the desired performance actually punished (more work, criticism, a loss for them)?", hintAr: "", hintEn: "" },
  { id: "rewardedWrong", ar: "هل يُكافأ الأداء الخاطئ أو يمرّ بلا أثر (سرعة مقابل جودة مثلًا)؟", en: "Is the wrong performance rewarded or does it carry no consequence (speed over quality, say)?", hintAr: "", hintEn: "" },
  { id: "feedback", ar: "هل يصلهم رأي منتظم وواضح عن أدائهم؟", en: "Do they get regular, clear feedback on their performance?", hintAr: "", hintEn: "" },
];
export type Cause = "skill" | "expectations" | "obstacles" | "consequences" | "feedback";
export type Action = { cause: Cause; ar: string; en: string; actionAr: string; actionEn: string };
const ACTIONS: Record<Cause, Action> = {
  skill: { cause: "skill", ar: "فجوة مهارة أو معرفة", en: "Skill or knowledge gap", actionAr: "تدريب أو تعلّم موجّه على المهمة نفسها", actionEn: "Training or guided learning on the task itself" },
  expectations: { cause: "expectations", ar: "توقعات غير واضحة", en: "Unclear expectations", actionAr: "وضّح المطلوب كتابيًا وبمعيار قابل للملاحظة، ثم تأكد أنه فُهم", actionEn: "State the expectation in writing with an observable standard and check it was understood" },
  obstacles: { cause: "obstacles", ar: "عوائق في الأدوات أو الوقت أو العملية", en: "Obstacles in tools, time or process", actionAr: "أزل العائق أو وفّر المورد الناقص", actionEn: "Remove the obstacle or provide the missing resource" },
  consequences: { cause: "consequences", ar: "نتائج تحفّز غير المطلوب", en: "Consequences that favor the wrong behavior", actionAr: "غيّر ما يترتب على الأداء: أزل العقاب على المطلوب وأضف أثرًا إيجابيًا له", actionEn: "Change what follows the behavior: stop punishing the desired one and add a positive result for it" },
  feedback: { cause: "feedback", ar: "غياب الرأي المنتظم", en: "No regular feedback", actionAr: "رتّب رأيًا دوريًا قصيرًا ومحددًا عن الأداء", actionEn: "Set up short, specific, regular feedback" },
};
export type Verdict = "incomplete" | "monitor" | "training" | "training-plus" | "not-training" | "likely-not-training" | "unclear";
export type TrainingKind = "formal" | "practice" | "feedback" | null;
export type DiagResult = { provisional: boolean; verdict: Verdict; causes: Action[]; check: Action[]; trainingKind: TrainingKind; missing: QId[] };

export function visibleQuestions(a: Record<QId, Ans>): Question[] { return QUESTIONS.filter((q) => !q.showIf || q.showIf(a)); }

/** Clears answers to follow-up questions that are no longer shown, so a changed answer cannot leave a stale one behind. */
export function normalizeAnswers(a: Record<QId, Ans>): Record<QId, Ans> {
  const n = { ...a };
  if (n.couldDo !== "no") { n.usedTo = ""; n.oftenUsed = ""; }
  if (n.usedTo !== "yes") n.oftenUsed = "";
  return n;
}
export function diagnose(f0: DiagForm): DiagResult {
  const f = { ...f0, ans: normalizeAnswers(f0.ans) };
  const a = f.ans;
  const missing = visibleQuestions(a).filter((q) => !a[q.id]).map((q) => q.id);
  const causes: Action[] = [], check: Action[] = [];
  const put = (cause: Cause, state: "yes" | "unsure") => (state === "yes" ? causes : check).push(ACTIONS[cause]);
  if (!f.gap.trim() || missing.length) return { provisional: true, verdict: "incomplete", causes, check, trainingKind: null, missing };
  if (a.matters === "no") return { provisional: false, verdict: "monitor", causes, check, trainingKind: null, missing };
  if (a.clear === "no") put("expectations", "yes"); else if (a.clear === "unsure") put("expectations", "unsure");
  if (a.couldDo === "no") put("skill", "yes"); else if (a.couldDo === "unsure") put("skill", "unsure");
  if (a.resources === "no") put("obstacles", "yes"); else if (a.resources === "unsure") put("obstacles", "unsure");
  if (a.punished === "yes" || a.rewardedWrong === "yes") put("consequences", "yes"); else if (a.punished === "unsure" || a.rewardedWrong === "unsure") put("consequences", "unsure");
  if (a.feedback === "no") put("feedback", "yes"); else if (a.feedback === "unsure") put("feedback", "unsure");
  let trainingKind: TrainingKind = null;
  if (a.couldDo === "no") trainingKind = a.usedTo === "yes" ? (a.oftenUsed === "yes" ? "feedback" : "practice") : "formal";
  const skill = causes.some((c) => c.cause === "skill");
  const others = causes.filter((c) => c.cause !== "skill");
  const skillUnknown = a.couldDo === "unsure";
  const verdict: Verdict = skill ? (others.length ? "training-plus" : "training") : others.length ? (skillUnknown ? "likely-not-training" : "not-training") : "unclear";
  // Provisional whenever any answer was "not sure": the verdict can change once those are checked.
  return { provisional: check.length > 0, verdict, causes, check, trainingKind, missing };
}

const T = {
  verdict: { incomplete: ["أكمل الإجابات لتظهر النتيجة", "Answer every question to see the result"], monitor: ["لا تتدخل الآن: راقب المشكلة", "Do not act yet: monitor the problem"], training: ["مشكلة تدريب: السبب فجوة مهارة أو معرفة", "A training problem: the cause is a skill or knowledge gap"], "training-plus": ["التدريب جزء من الحل فقط", "Training is only part of the fix"], "not-training": ["ليست مشكلة تدريب", "Not a training problem"], "likely-not-training": ["على الأرجح ليست مشكلة تدريب، لكن المهارة غير مؤكدة", "Probably not a training problem, but the skill gap is unconfirmed"], unclear: ["لا يمكن الجزم بعد", "Not clear yet"] } as Record<Verdict, [string, string]>,
  kind: { formal: ["تدريب رسمي على المهمة (لم يؤدوها جيدًا من قبل)", "Formal training on the task (they have not done it well before)"], practice: ["تدريب منشّط أو ممارسة (أدّوها جيدًا لكن نادرًا ما يمارسونها)", "Refresher or practice (they did it well but rarely do it)"], feedback: ["رأي ومتابعة بدل تدريب جديد (يعرفونها ويمارسونها لكن الأداء تراجع)", "Feedback and follow-up instead of new training (they know it and do it often, yet performance slipped)"] } as Record<Exclude<TrainingKind, null>, [string, string]>,
};
export const verdictText = (v: Verdict, lang: "ar" | "en") => T.verdict[v][lang === "ar" ? 0 : 1];

/** One-page brief the user can paste into an email or a request document. Uses only what was entered. */
export function briefText(f: DiagForm, r: DiagResult, lang: "ar" | "en"): string {
  const ar = lang === "ar", i = ar ? 0 : 1;
  if (r.verdict === "incomplete") return "";
  const L = (a: string, e: string) => (ar ? a : e);
  const lines = [L("ملخص تشخيص الأداء", "Performance diagnosis summary"), "", `${L("فجوة الأداء", "Performance gap")}: ${f.gap.trim()}`];
  if (f.expected.trim()) lines.push(`${L("الأداء المطلوب", "Expected performance")}: ${f.expected.trim()}`);
  lines.push(`${L("النتيجة", "Result")}: ${T.verdict[r.verdict][i]}${r.provisional ? L(" (مبدئية: توجد إجابات «لا أعرف»)", " (provisional: some answers were \"not sure\")") : ""}`, "");
  if (r.causes.length) { lines.push(L("الأسباب المرجحة والإجراء المقابل:", "Likely causes and matching action:")); r.causes.forEach((c, n) => lines.push(`${n + 1}. ${ar ? c.ar : c.en}: ${ar ? c.actionAr : c.actionEn}`)); }
  if (r.trainingKind) lines.push(`${L("نوع التدريب المناسب", "Fitting kind of training")}: ${T.kind[r.trainingKind][i]}`);
  if (r.check.length) { lines.push("", L("يلزم التحقق منها قبل القرار (أجبت «لا أعرف»):", "Check before deciding (answered \"not sure\"):")); r.check.forEach((c, n) => lines.push(`${n + 1}. ${ar ? c.ar : c.en}`)); }
  if (r.verdict === "monitor") lines.push(L("المشكلة غير مهمة الآن، لذلك يُوصى بالمراقبة وإعادة التقييم لاحقًا.", "The problem is not important enough now, so monitor it and review later."));
  lines.push("", L("المنهج: مقتبس من فكرة مخطط تحليل مشكلات الأداء لماجر وبايب (١٩٩٧) كما تصفه مصادر ثانوية، وليس نسخة منه. أداة مساعدة للتفكير وليست حكمًا نهائيًا.", "Method: adapted from the idea of the Mager & Pipe performance analysis flowchart (1997) as described in secondary sources, not a copy. A thinking aid, not a final judgment."));
  return lines.join("\n");
}
export const trainingKindText = (k: Exclude<TrainingKind, null>, lang: "ar" | "en") => T.kind[k][lang === "ar" ? 0 : 1];

export type NextStep = { tool: "t2" | "t3" | "t4" | "t26"; ar: string; en: string };
/** Which other tool to open next. The mapping and wording are this site's own suggestions, not part of the Mager and Pipe flow. */
export function nextSteps(r: DiagResult): NextStep[] {
  if (r.verdict === "incomplete" || r.verdict === "monitor") return [];
  const out: NextStep[] = []; const causes = new Set(r.causes.map((c) => c.cause));
  if (r.verdict === "training" || r.verdict === "training-plus") {
    out.push({ tool: "t3", ar: "اعرف من يحتاج التدريب وفي أي مهارة بمقارنة المستوى المطلوب بالحالي.", en: "See who needs the training and in which skill by comparing required and current levels." });
    out.push({ tool: "t26", ar: "حوّل الفجوة إلى خطة تطوير بإجراءات ومقاييس وتواريخ.", en: "Turn the gap into a development plan with actions, measures and dates." });
  }
  if (causes.has("expectations")) out.push({ tool: "t4", ar: "اكتب مؤشرات سلوكية يمكن ملاحظتها لكل مستوى حتى يتضح المطلوب.", en: "Write observable behaviour indicators per level so the expectation is clear." });
  if (r.verdict !== "training" || causes.size > 1 || r.check.length > 0) out.push({ tool: "t2", ar: "قيّم العوامل الستة عند جيلبرت للحصول على قائمة أسباب أوسع قبل أي قرار.", en: "Rate the six Gilbert factors for a wider list of causes before deciding." });
  return out;
}
