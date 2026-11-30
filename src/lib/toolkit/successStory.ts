/** Tool 17: success story collector (Success Case Method).
 * Method: Robert Brinkerhoff's Success Case Method (2003), as summarized on the
 * BetterEvaluation approach page (read by us): identify the MOST and LEAST
 * successful cases, examine them in detail; five steps (focus, impact model,
 * screening survey, interview and document, communicate findings); the study
 * asks four questions (what is really happening, what results, what value,
 * how to improve). The interview prompts below are our own wording built on
 * those four questions; the Arabic is ours. Runs in the browser; there is no
 * respondent link or response collection today. */

export interface StoryCase { name: string; degree: string; notes: string }

export interface StoryForm {
  program: string;
  impact: string;
  cases: [StoryCase, StoryCase, StoryCase];
  best: string; // case index as string, "" = none
  worst: string;
  answers: [string, string, string, string]; // the four documentation questions, for the best case
}

export const EMPTY_STORY: StoryForm = {
  program: "", impact: "",
  cases: [{ name: "", degree: "", notes: "" }, { name: "", degree: "", notes: "" }, { name: "", degree: "", notes: "" }],
  best: "", worst: "",
  answers: ["", "", "", ""],
};

export const EXAMPLE_STORY: StoryForm = {
  program: "مهارات التوجيه للمديرين",
  impact: "يعقد كل مدير جلسة توجيه كل أسبوعين وتنخفض الشكاوى المتكررة",
  cases: [
    { name: "مدير المبيعات (مثال)", degree: "5", notes: "جلسات أسبوعية منتظمة منذ شهر، وانخفضت الشكاوى في فريقه" },
    { name: "مدير المستودع (مثال)", degree: "2", notes: "حضر التدريب ولم يعقد أي جلسة؛ يقول إن الجدول لا يسمح" },
    { name: "", degree: "", notes: "" },
  ],
  best: "0", worst: "1",
  answers: [
    "منذ انتهاء التدريب يعقد جلسة توجيه كل أسبوعين مع كل عضو، ويوثقها في دفتر الفريق.",
    "انخفضت الشكاوى المتكررة في فريقه من ست إلى اثنتين في الشهر، حسب سجل خدمة العملاء (مثال).",
    "وفّر وقت المتابعة اليومية، ورفع وضوح المهام لأعضاء الفريق.",
    "جدولة الجلسات مسبقًا في التقويم، ومتابعة المدير الإقليمي كل شهر.",
  ],
};

/** The four documentation questions, our wording built on Brinkerhoff's four study questions. */
export const STORY_QUESTIONS: { ar: string; en: string }[] = [
  { ar: "ماذا يحدث فعلًا؟ صِف ما يفعله المتدرب في عمله بعد التدريب.", en: "What is really happening? Describe what the trainee does at work after the training." },
  { ar: "ما النتائج التي ساعد البرنامج على إنتاجها؟ اذكر أرقامًا أو شواهد.", en: "What results is the program helping to produce? Give numbers or evidence." },
  { ar: "ما قيمة هذه النتائج للعمل؟", en: "What is the value of these results to the business?" },
  { ar: "ما الذي ساعد على النجاح أو أعاقه، وكيف يتحسن البرنامج؟", en: "What helped or hindered, and how could the program improve?" },
];

export interface StoryIssue { field: string; ar: string; en: string; level: "error" | "warn" }

export function validateStory(f: StoryForm): StoryIssue[] {
  const out: StoryIssue[] = [];
  if (!f.program.trim()) out.push({ field: "program", ar: "اكتب اسم البرنامج", en: "Enter the program name", level: "error" });
  if (!f.impact.trim()) out.push({ field: "impact", ar: "عرّف شكل النجاح: ما الذي يجب أن يتغير في العمل؟", en: "Define what success looks like: what should change at work?", level: "error" });
  const used = f.cases.filter((c) => c.name.trim());
  if (used.length < 2) out.push({ field: "cases", ar: "أدخل حالتين على الأقل (أنجح وأضعف)", en: "Enter at least two cases (strongest and weakest)", level: "error" });
  if (f.best === "") out.push({ field: "best", ar: "اختر أنجح حالة", en: "Pick the strongest case", level: "error" });
  if (f.worst === "") out.push({ field: "worst", ar: "اختر أضعف حالة", en: "Pick the weakest case", level: "error" });
  if (f.best !== "" && f.best === f.worst) out.push({ field: "best", ar: "أنجح حالة وأضعف حالة لا يمكن أن تكونا نفس الحالة", en: "Strongest and weakest cannot be the same case", level: "error" });
  if (f.best !== "" && f.worst !== "" && f.best !== f.worst && !f.answers.some((a) => a.trim())) out.push({ field: "answers", ar: "وثّق الحالة الأنجح بإجابة واحدة على الأقل عن أسئلة التوثيق", en: "Document the strongest case with at least one answer to the documentation questions", level: "warn" });
  return out;
}

export const storyHasErrors = (issues: StoryIssue[]) => issues.some((i) => i.level === "error");

export function storyRows(f: StoryForm, ar: boolean): string[][] {
  const t = (a: string, e: string) => (ar ? a : e);
  const rows: string[][] = [
    [t("البرنامج", "Program"), f.program],
    [t("شكل النجاح (نموذج الأثر)", "What success looks like (impact model)"), f.impact],
  ];
  f.cases.forEach((c, i) => {
    if (!c.name.trim()) return;
    const tag = String(i) === f.best ? t("أنجح حالة", "strongest") : String(i) === f.worst ? t("أضعف حالة", "weakest") : t("حالة", "case");
    rows.push([`${t("حالة", "Case")} ${i + 1} (${tag})`, c.name, c.degree.trim() ? `${t("درجة التطبيق", "application")}: ${c.degree}/5` : "", c.notes]);
  });
  const bi = f.best === "" ? -1 : Number(f.best);
  if (bi >= 0 && f.cases[bi]?.name.trim()) {
    STORY_QUESTIONS.forEach((q, i) => rows.push([`${t("توثيق الحالة الأنجح", "Strongest case")}: ${ar ? q.ar : q.en}`, f.answers[i]]));
  }
  return rows;
}

export function storyText(f: StoryForm, ar: boolean): string {
  return storyRows(f, ar).map((r) => r.filter(Boolean).join(" — ")).join("\n");
}
