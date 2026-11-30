/** Tool 16: 30/60/90-day follow-up survey composer.
 * Question bank paraphrased and translated by us from the Kirkpatrick Partners
 * "Job Aid: Learner-Centered Question Bank", section "Questions For Delayed Use
 * After Training" (kirkpatrickpartners.com, June 2024). The Arabic wording is
 * our adaptation, not the source's text. Survey design guidance (few questions
 * per dimension, 0-10 agreement scale, comment fields, timing varies by skill)
 * also comes from that job aid. The composer, checks and day defaults are ours.
 * Everything runs in the browser; sending a link and collecting responses is
 * not part of this tool today. */

export type Dim = "relevance" | "satisfaction" | "learning" | "application" | "drivers" | "barriers" | "leading";
export type QKind = "scale10" | "scale5" | "open" | "check";

export interface BankQ { id: string; dim: Dim; kind: QKind; ar: string; en: string }

export const DIMS: Record<Dim, { ar: string; en: string; srcAr: string; srcEn: string }> = {
  relevance: { ar: "الملاءمة بعد فترة", en: "Delayed relevance", srcAr: "المستوى ١ المؤجل", srcEn: "Delayed Level 1" },
  satisfaction: { ar: "الرضا بعد فترة", en: "Delayed satisfaction", srcAr: "المستوى ١ المؤجل", srcEn: "Delayed Level 1" },
  learning: { ar: "بقاء التعلم", en: "Retained learning", srcAr: "المستوى ٢ المؤجل", srcEn: "Delayed Level 2" },
  application: { ar: "التطبيق في العمل", en: "On-the-job application", srcAr: "المستوى ٣", srcEn: "Level 3" },
  drivers: { ar: "الدعم والمساءلة", en: "Support and accountability", srcAr: "المستوى ٣، العوامل المساعدة", srcEn: "Level 3, required drivers" },
  barriers: { ar: "معوقات التطبيق", en: "Application barriers", srcAr: "المستوى ٣", srcEn: "Level 3" },
  leading: { ar: "المؤشرات المبكرة للنتائج", en: "Leading indicators of results", srcAr: "المستوى ٤", srcEn: "Level 4" },
};

export const QBANK: BankQ[] = [
  { id: "rel1", dim: "relevance", kind: "scale10", ar: "زوّدني هذا البرنامج بكل ما أحتاجه لأداء ما تعلمته بنجاح.", en: "This program gave me everything I need to perform what I learned." },
  { id: "rel2", dim: "relevance", kind: "scale10", ar: "المعلومات التي قدّمها البرنامج تنطبق تمامًا على عملي.", en: "The information in this program fully applies to my job." },
  { id: "rel3", dim: "relevance", kind: "open", ar: "ما المعلومات التي كان يجب أن يضيفها البرنامج ليكون أكثر ملاءمة لعملك؟", en: "What should the program have covered to be more relevant to your work?" },
  { id: "sat1", dim: "satisfaction", kind: "scale10", ar: "أرشّح هذا البرنامج لزملاء في أعمال مشابهة لعملي.", en: "I would recommend this program to colleagues in similar jobs." },
  { id: "sat2", dim: "satisfaction", kind: "scale10", ar: "بالنظر للوراء، كان حضور هذا البرنامج استثمارًا جيدًا لوقتي.", en: "Looking back, attending this program was a good use of my time." },
  { id: "sat3", dim: "satisfaction", kind: "open", ar: "بالنظر للوراء، ما الذي كنت ستغيّره في هذا البرنامج؟", en: "Looking back, what would you change about this program?" },
  { id: "lrn1", dim: "learning", kind: "open", ar: "عند استرجاعك للتدريب، ما المحتوى الذي ما زلت تتذكره أكثر من غيره؟", en: "Looking back at the training, what content do you remember most?" },
  { id: "lrn2", dim: "learning", kind: "open", ar: "ما المحتوى الذي تمنيت أن يُغطى ولم يُغطَّ؟", en: "What content do you wish had been covered but was not?" },
  { id: "app1", dim: "application", kind: "scale10", ar: "طبّقت في عملي ما تعلمته في التدريب.", en: "I have applied what I learned in training to my job." },
  { id: "app2", dim: "application", kind: "open", ar: "صف تجربتك في محاولة تطبيق ما تعلمته في عملك.", en: "Describe your experience trying to apply what you learned on the job." },
  { id: "app3", dim: "application", kind: "open", ar: "ما الخطوات التي تنوي اتخاذها لمواصلة تقدمك في التطبيق؟", en: "What steps do you plan to take to keep progressing with application?" },
  { id: "drv1", dim: "drivers", kind: "scale10", ar: "اتفقت أنا ومديري المباشر قبل التدريب على كيفية تطبيق ما سأتعلمه.", en: "My supervisor and I agreed before training how I would apply what I learned." },
  { id: "drv2", dim: "drivers", kind: "scale10", ar: "أتلقى دعمًا وتشجيعًا لتطبيق ما تعلمته في عملي.", en: "I receive support and encouragement to apply what I learned on my job." },
  { id: "drv3", dim: "drivers", kind: "scale10", ar: "تتوفّر لي الموارد اللازمة لتطبيق ما تعلمته بنجاح.", en: "I have the resources I need to apply what I learned." },
  { id: "drv4", dim: "drivers", kind: "scale10", ar: "يوجد نظام متابعة يساعدني على تطبيق ما تعلمته.", en: "A system of accountability helps me apply what I learned." },
  { id: "bar1", dim: "barriers", kind: "check", ar: "ما الذي أعاق تطبيقك حتى الآن؟ (اختر كل ما ينطبق)", en: "What has held back your application so far? (check all that apply)" },
  { id: "led1", dim: "leading", kind: "scale10", ar: "بدأت أرى نتائج إيجابية من تطبيق ما تعلمته.", en: "I am already seeing positive results from applying what I learned." },
  { id: "led2", dim: "leading", kind: "open", ar: "اذكر مثالًا على نجاح حققته منذ حضورك التدريب.", en: "Give one example of a success you have achieved since the training." },
];

/** Options of the barriers checklist (bar1), our adaptation of the source's reasons list. */
export const BARRIER_OPTIONS: { ar: string; en: string }[] = [
  { ar: "لا أملك المعرفة أو المهارة الكافية", en: "I lack the knowledge or skills" },
  { ar: "لا أعرف بوضوح ما هو متوقع مني", en: "I do not have a clear picture of what is expected of me" },
  { ar: "لدي أولويات أخرى أعلى", en: "I have other, higher priorities" },
  { ar: "لا تتوفّر لي الموارد اللازمة", en: "I do not have the necessary resources" },
  { ar: "لا أجد دعمًا من الناس حولي", en: "I do not have human support" },
  { ar: "لا أعتقد أن ما تعلمته سينجح", en: "I do not think what I learned will work" },
  { ar: "لا يوجد نظام متابعة للتطبيق", en: "There is no accountability system for application" },
];

export interface FollowUpForm {
  program: string;
  behaviors: [string, string, string];
  d30: boolean; d60: boolean; d90: boolean;
  picked: string[];
  custom: string;
}

export const EMPTY_FUP: FollowUpForm = { program: "", behaviors: ["", "", ""], d30: true, d60: false, d90: true, picked: [], custom: "" };

export const EXAMPLE_FUP: FollowUpForm = {
  program: "مهارات التوجيه للمديرين",
  behaviors: ["يعقد المدير جلسة توجيه مع كل عضو فريق كل أسبوعين", "يستخدم المدير أسئلة مفتوحة قبل تقديم النصيحة", ""],
  d30: true, d60: true, d90: false,
  picked: ["app1", "drv2", "bar1", "led2"],
  custom: "",
};

export const MAX_PICK = 8;

export interface Issue { field: string; ar: string; en: string; level: "error" | "warn" }

export function validateFup(f: FollowUpForm): Issue[] {
  const out: Issue[] = [];
  if (!f.program.trim()) out.push({ field: "program", ar: "اكتب اسم البرنامج", en: "Enter the program name", level: "error" });
  if (!f.behaviors.some((b) => b.trim())) out.push({ field: "behaviors", ar: "اكتب سلوكًا واحدًا على الأقل تريد متابعته", en: "Enter at least one behavior you want to follow up", level: "error" });
  if (!f.d30 && !f.d60 && !f.d90) out.push({ field: "days", ar: "اختر موعدًا واحدًا على الأقل (٣٠ أو ٦٠ أو ٩٠ يومًا)", en: "Pick at least one timing (30, 60 or 90 days)", level: "error" });
  if (f.picked.length === 0 && !f.custom.trim()) out.push({ field: "picked", ar: "اختر سؤالًا واحدًا على الأقل من المكتبة أو اكتب سؤالك", en: "Pick at least one question from the bank or write your own", level: "error" });
  if (f.picked.length > MAX_PICK) out.push({ field: "picked", ar: `المكتبة توصي بأسئلة قليلة؛ اختر حتى ${MAX_PICK} أسئلة`, en: `The source advises few questions; pick up to ${MAX_PICK}`, level: "error" });
  if (f.picked.length > 0 && f.picked.length <= 2) out.push({ field: "picked", ar: "سؤالان أو أقل قد لا يكفيان لفهم التطبيق؛ المصدر يوصي باختيار أسئلة من أكثر من بُعد", en: "Two questions or fewer may not explain application; the source advises picking from more than one dimension", level: "warn" });
  const dims = new Set(f.picked.map((id) => QBANK.find((q) => q.id === id)?.dim).filter(Boolean));
  if (f.picked.length >= 3 && !dims.has("application")) out.push({ field: "picked", ar: "لا يوجد سؤال عن التطبيق الفعلي، وهو جوهر الاستبيان المتأخر", en: "No question about actual application, the core of a delayed survey", level: "warn" });
  return out;
}

export const fupHasErrors = (issues: Issue[]) => issues.some((i) => i.level === "error");

const SCALE10_AR = "(٠ = لا أوافق إطلاقًا … ١٠ = أوافق تمامًا)";
const SCALE10_EN = "(0 = strongly disagree … 10 = strongly agree)";
const SCALE5_AR = "(١ = لا تطبيق … ٥ = تطبيق قوي جدًا واستعداد لمساعدة الآخرين)";
const SCALE5_EN = "(1 = little or no application … 5 = very strong application, helping others)";

/** Ordered survey lines: intro, behavior ratings, picked questions grouped by dimension, custom question. */
export function surveyLines(f: FollowUpForm, ar: boolean): string[] {
  const t = (a: string, e: string) => (ar ? a : e);
  const lines: string[] = [];
  const days = [f.d30 && "30", f.d60 && "60", f.d90 && "90"].filter(Boolean).join("، ");
  lines.push(`${t("استبيان متابعة", "Follow-up survey")}: ${f.program} — ${t("بعد", "after")} ${days} ${t("يومًا", "days")}`);
  const beh = f.behaviors.filter((b) => b.trim());
  if (beh.length) {
    lines.push(t("قيّم مستوى تطبيقك الحالي لكل سلوك", "Rate your current level of application for each behavior") + " " + t(SCALE5_AR, SCALE5_EN) + ":");
    beh.forEach((b, i) => lines.push(`${i + 1}. ${b}`));
  }
  const byDim = new Map<Dim, BankQ[]>();
  f.picked.forEach((id) => { const q = QBANK.find((x) => x.id === id); if (q) byDim.set(q.dim, [...(byDim.get(q.dim) ?? []), q]); });
  byDim.forEach((qs, dim) => {
    lines.push(`— ${DIMS[dim][ar ? "ar" : "en"]} —`);
    qs.forEach((q) => {
      const scale = q.kind === "scale10" ? " " + t(SCALE10_AR, SCALE10_EN) : "";
      lines.push(`• ${(ar ? q.ar : q.en)}${scale}`);
      if (q.kind === "check") BARRIER_OPTIONS.forEach((o) => lines.push(`   ◻ ${ar ? o.ar : o.en}`));
    });
  });
  if (f.custom.trim()) lines.push(`• ${f.custom.trim()} ${t("(سؤالك)", "(your question)")}`);
  return lines;
}

export function fupText(f: FollowUpForm, ar: boolean): string { return surveyLines(f, ar).join("\n"); }

/** Export rows for Excel/print: section, question, answer format. */
export function fupRows(f: FollowUpForm, ar: boolean): string[][] {
  const t = (a: string, e: string) => (ar ? a : e);
  const rows: string[][] = [];
  const beh = f.behaviors.filter((b) => b.trim());
  beh.forEach((b) => rows.push([t("السلوكيات المتابعة", "Tracked behaviors"), b, t("مقياس ١-٥", "1-5 scale")]));
  const byDim = new Map<Dim, BankQ[]>();
  f.picked.forEach((id) => { const q = QBANK.find((x) => x.id === id); if (q) byDim.set(q.dim, [...(byDim.get(q.dim) ?? []), q]); });
  byDim.forEach((qs, dim) => qs.forEach((q) => {
    rows.push([DIMS[dim][ar ? "ar" : "en"], ar ? q.ar : q.en, q.kind === "scale10" ? t("مقياس ٠-١٠", "0-10 scale") : q.kind === "check" ? t("اختيارات متعددة", "checklist") : t("إجابة مفتوحة", "open answer")]);
    if (q.kind === "check") BARRIER_OPTIONS.forEach((o) => rows.push(["", `◻ ${ar ? o.ar : o.en}`, ""]));
  }));
  if (f.custom.trim()) rows.push([t("سؤالك", "Your question"), f.custom.trim(), t("إجابة مفتوحة", "open answer")]);
  return rows;
}
