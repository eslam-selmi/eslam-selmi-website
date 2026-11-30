/** Tool 33: a five-question engagement pulse, composed and tallied on this device.
 * The five themes (clarity of expectations, recognition, growth, progress
 * conversations, having a voice) are our pick from Gallup's published
 * "12 elements of engagement" brief guide (Gallup, 2023 edition; we read the
 * guide's text). Gallup and Q12 are trademarks of Gallup, Inc.; we do not reuse
 * their survey items. The five questions, their Arabic and English wording, the
 * scale anchors, the reading bands and all checks are ours, and a short pulse
 * like this is a conversation starter, not a validated diagnostic.
 * Everything runs in the browser on this device; sending the questions and
 * collecting answers happens outside the tool today. */

export interface PulseDim { key: string; ar: string; en: string; qAr: string; qEn: string }

export const PULSE_DIMS: PulseDim[] = [
  { key: "expect", ar: "وضوح التوقعات", en: "Clarity of expectations", qAr: "أعرف بوضوح ما هو متوقع مني في عملي.", qEn: "I know clearly what is expected of me at work." },
  { key: "recogn", ar: "التقدير", en: "Recognition", qAr: "تلقيت تقديرًا أو شكرًا على عمل جيد خلال الأسبوعين الماضيين.", qEn: "I received recognition or thanks for good work in the past two weeks." },
  { key: "growth", ar: "النمو", en: "Growth", qAr: "أشعر أنني أتعلم وأنمو في عملي الحالي.", qEn: "I feel I am learning and growing in my current job." },
  { key: "progress", ar: "الحديث عن التقدم", en: "Progress conversations", qAr: "تحدث معي مديري عن تقدمي في العمل خلال الأشهر الثلاثة الماضية.", qEn: "My manager talked with me about my progress in the past three months." },
  { key: "voice", ar: "الصوت المسموع", en: "Having a voice", qAr: "رأيي يُسمع ويُؤخذ به في القرارات التي تخص عملي.", qEn: "My opinion is heard and counted in decisions that affect my work." },
];

/** counts[q][s]: how many respondents gave score s+1 to question q. */
export interface PulseForm {
  team: string;
  questions: [string, string, string, string, string];
  counts: [string[], string[], string[], string[], string[]];
}

export const defaultQuestions = (): PulseForm["questions"] => PULSE_DIMS.map((d) => d.qAr) as PulseForm["questions"];

const fiveZeros = () => ["0", "0", "0", "0", "0"];

export const EMPTY_PULSE: PulseForm = { team: "", questions: defaultQuestions(), counts: [fiveZeros(), fiveZeros(), fiveZeros(), fiveZeros(), fiveZeros()] };

export const examplePulse = (ar: boolean): PulseForm => ar ? EXAMPLE_PULSE : { ...EXAMPLE_PULSE, team: "Customer service team (sample)", questions: PULSE_DIMS.map((d) => d.qEn) as PulseForm["questions"] };

export const EXAMPLE_PULSE: PulseForm = {
  team: "فريق خدمة العملاء (مثال)",
  questions: defaultQuestions(),
  counts: [
    ["0", "1", "3", "5", "3"],
    ["2", "3", "4", "2", "1"],
    ["0", "2", "4", "4", "2"],
    ["1", "3", "5", "2", "1"],
    ["1", "2", "3", "4", "2"],
  ],
};

export interface Issue { field: string; ar: string; en: string; level: "error" | "warn" }

const num = (s: string) => (s.trim() === "" ? 0 : Number(s));

export function validatePulse(f: PulseForm): Issue[] {
  const out: Issue[] = [];
  if (!f.team.trim()) out.push({ field: "team", ar: "اكتب اسم الفريق", en: "Enter the team name", level: "error" });
  if (f.questions.some((q) => !q.trim())) out.push({ field: "questions", ar: "النبض خمسة أسئلة؛ املأها كلها بصياغتك", en: "The pulse is five questions; fill them all in your own wording", level: "error" });
  let bad = false;
  const ns: number[] = [];
  f.counts.forEach((row) => {
    row.forEach((c) => {
      if (c.trim() !== "" && (!Number.isFinite(Number(c)) || Number(c) < 0 || !Number.isInteger(Number(c)))) bad = true;
    });
    ns.push(row.reduce((a, c) => a + num(c), 0));
  });
  if (bad) out.push({ field: "counts", ar: "التجميع أعداد صحيحة موجبة فقط", en: "Tallies are non-negative whole numbers only", level: "error" });
  const filled = ns.filter((n) => n > 0);
  if (filled.length > 0 && filled.length < 5) out.push({ field: "counts", ar: "أدخلت تجميع بعض الأسئلة فقط؛ أكمل الخمسة أو اتركها كلها فارغة", en: "You tallied only some questions; complete all five or leave them all empty", level: "error" });
  if (filled.length === 5) {
    const distinct = new Set(filled);
    if (distinct.size > 1) out.push({ field: "counts", ar: "عدد المجيبين يختلف بين الأسئلة؛ تأكد من التجميع", en: "Respondent counts differ between questions; check the tally", level: "warn" });
    if (Math.min(...filled) < 5) out.push({ field: "counts", ar: "عدد المجيبين صغير جدًا؛ النتائج مؤشر حديث لا حكم، ولا تحسب متوسطات لأقل من خمسة مجيبين حفاظًا على الخصوصية", en: "Very few respondents; treat results as a conversation starter, and avoid averages under five respondents to protect privacy", level: "warn" });
  }
  return out;
}

export const pulseHasErrors = (issues: Issue[]) => issues.some((i) => i.level === "error");

export interface QStat { n: number; mean: number | null }

export function pulseStats(f: PulseForm): { per: QStat[]; total: number; overall: number | null } {
  const per = f.counts.map((row) => {
    const n = row.reduce((a, c) => a + num(c), 0);
    if (n === 0) return { n: 0, mean: null };
    const sum = row.reduce((a, c, i) => a + num(c) * (i + 1), 0);
    return { n, mean: sum / n };
  });
  const scored = per.filter((p) => p.mean !== null) as { n: number; mean: number }[];
  const total = scored.reduce((a, p) => a + p.n, 0) / (scored.length || 1);
  const overall = scored.length ? scored.reduce((a, p) => a + p.mean, 0) / scored.length : null;
  return { per, total, overall };
}

/** Reading band for a mean, our thresholds. */
export function band(mean: number, ar: boolean): string {
  if (mean >= 4) return ar ? "مريح" : "comfortable";
  if (mean >= 3) return ar ? "يحتاج متابعة" : "needs watching";
  return ar ? "أولوية عمل" : "action priority";
}

const fmt = (x: number) => (Math.round(x * 100) / 100).toString();
export const SCALE_AR = "(١ = لا تنطبق علي إطلاقًا … ٥ = تنطبق علي تمامًا)";
export const SCALE_EN = "(1 = does not apply to me at all … 5 = fully applies to me)";

/** The pulse to send: intro line, five numbered questions, the scale. */
export function pulseSurveyText(f: PulseForm, ar: boolean): string {
  const t = (a: string, e: string) => (ar ? a : e);
  const lines = [
    `${t("نبض ارتباط سريع", "Quick engagement pulse")}: ${f.team}`,
    t("خمسة أسئلة، أقل من دقيقة. أجب بدرجة من ١ إلى ٥", "Five questions, under a minute. Answer on a 1 to 5 scale") + " " + t(SCALE_AR, SCALE_EN) + ":",
  ];
  f.questions.forEach((q, i) => lines.push(`${i + 1}. ${q}`));
  lines.push(t("إجاباتك تصل مجمّعة بلا أسماء.", "Answers reach us grouped, without names."));
  return lines.join("\n");
}

/** The results read after tallying. */
export function pulseResultsText(f: PulseForm, ar: boolean): string {
  const t = (a: string, e: string) => (ar ? a : e);
  const s = pulseStats(f);
  const lines = [`${t("نتائج نبض الارتباط", "Engagement pulse results")}: ${f.team}`];
  if (s.overall === null) {
    lines.push(t("لم يُدخل تجميع إجابات بعد؛ تجمع الإجابات خارج الأداة ثم تُدخل الأعداد هنا.", "No tally entered yet; answers are gathered outside the tool, then the counts are entered here."));
    return lines.join("\n");
  }
  lines.push(`${t("عدد المجيبين", "Respondents")}: ${fmt(s.total)} — ${t("المتوسط العام", "Overall mean")}: ${fmt(s.overall)} / 5 (${band(s.overall, ar)})`);
  f.questions.forEach((q, i) => {
    const p = s.per[i];
    if (p.mean === null) return;
    lines.push(`• ${PULSE_DIMS[i][ar ? "ar" : "en"]}: ${fmt(p.mean)} / 5 (${band(p.mean, ar)}) — ${q}`);
  });
  const lows = s.per.map((p, i) => ({ p, i })).filter(({ p }) => p.mean !== null).sort((a, b) => a.p.mean! - b.p.mean!);
  if (lows.length && lows[0].p.mean! < 4) {
    lines.push(`${t("أدنى بُعد يبدأ منه الحديث مع الفريق", "Lowest dimension to start the team conversation with")}: ${PULSE_DIMS[lows[0].i][ar ? "ar" : "en"]} (${fmt(lows[0].p.mean!)})`);
  }
  lines.push(t("قراءتنا: متوسط ٤ فأعلى مريح، ٣ إلى أقل من ٤ يحتاج متابعة، أقل من ٣ أولوية عمل. هذه عتباتنا المقترحة وليست معيارًا علميًا.", "Our reading: a mean of 4 or above is comfortable, 3 to under 4 needs watching, under 3 is an action priority. These are our suggested thresholds, not a scientific standard."));
  return lines.join("\n");
}

/** Export rows: the questions, then per-question tally and means. */
export function pulseRows(f: PulseForm, ar: boolean): string[][] {
  const t = (a: string, e: string) => (ar ? a : e);
  const s = pulseStats(f);
  const rows: string[][] = [];
  f.questions.forEach((q, i) => {
    rows.push([PULSE_DIMS[i][ar ? "ar" : "en"], q, t("مقياس ١-٥", "1-5 scale"), ""]);
  });
  if (s.overall !== null) {
    rows.push(["", "", "", ""]);
    rows.push([t("التجميع", "Tally"), t("عدد المجيبين", "Respondents"), t("المتوسط", "Mean"), t("القراءة", "Reading")]);
    f.questions.forEach((q, i) => {
      const p = s.per[i];
      if (p.mean === null) return;
      rows.push([PULSE_DIMS[i][ar ? "ar" : "en"], String(p.n), fmt(p.mean), band(p.mean, ar)]);
    });
    rows.push([t("المتوسط العام", "Overall"), fmt(s.total), fmt(s.overall), band(s.overall, ar)]);
  }
  return rows;
}
