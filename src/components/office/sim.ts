// Co-pilot simulator: an authored model, not a live LLM. Output depends on the quality of the user's prompt.
export const norm = (s: string) =>
  s.toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

export type RubricId = "role" | "ctx" | "limits" | "format" | "honest";
export const RUBRIC: { id: RubricId; label: string; any: string[]; tip: string }[] = [
  { id: "role", label: "الدور", any: ["انت مصمم", "انت خبير", "انت مستشار", "تصرف ك", "تصرف كا", "you are", "بصفتك", "بصفتك"], tip: "قول له هو مين: «إنت مصمم تدريب خبير...»" },
  { id: "ctx", label: "السياق", any: ["الريادة", "لوجست", "60", "ستين", "موظف جديد", "موظفين جدد", "عمليات", "خدمه العملاء"], tip: "اذكر الشركة، الجمهور، والعدد." },
  { id: "limits", label: "القيود", any: ["40000", "40,000", "٤٠", "40 الف", "ميزانيه", "اسبوعين", "14 يوم", "اسبوعان"], tip: "الميزانية والمدة. من غيرهم هيقترح أي رقم." },
  { id: "format", label: "الشكل", any: ["جدول", "نقاط", "اعمده", "اعمدة", "خطه اسبوعيه", "بند"], tip: "حدد شكل الرد: جدول بأعمدة معينة." },
  { id: "honest", label: "الأمانة", any: ["تخترع", "اخترع", "متخترع", "ماتخترع", "اسالني", "لو ناقص", "غير مؤكد", "يحتاج تاكيد", "لا تفترض", "مصدر"], tip: "امنعه يخترع أرقام ومصادر، واطلب منه يسألك لو ناقصه معلومة." },
];

export function analyze(prompt: string) {
  const t = norm(prompt);
  const hit: Record<RubricId, boolean> = { role: false, ctx: false, limits: false, format: false, honest: false };
  for (const r of RUBRIC) hit[r.id] = r.any.some((k) => t.includes(norm(k)));
  const score = Object.values(hit).filter(Boolean).length;
  return { hit, score, empty: t.trim().length < 6 };
}

export type Flaw = { id: string; why: string; sev: number };
export const FLAWS: Record<string, Flaw> = {
  stat: { id: "stat", sev: 2, why: "رقم ودراسة بدون مصدر يمكن التحقق منه. النموذج اخترعها بنبرة واثقة." },
  money: { id: "money", sev: 3, why: "الميزانية المقترحة أكبر من سقف المشروع (40,000). الأداة ما عرفتش الرقم لأنك ما قلتلهاش." },
  law: { id: "law", sev: 3, why: "ادعاء قانوني بدون مرجع. لازم يتراجع مع الشؤون القانونية قبل ما يتقال لأي حد." },
  promise: { id: "promise", sev: 2, why: "وعد بنتيجة مضمونة. لا أحد يضمن رقم زي ده من تدريب أسبوعين." },
  src: { id: "src", sev: 3, why: "مصادر مختلقة. الأداة ما بتفتحش الإنترنت هنا، فاخترعت عناوين تبدو حقيقية." },
};

export type Seg = { k: "h" | "p" | "row" | "money" | "total"; s: string; cols?: string[]; flaw?: string };
export type Doc = { title: string; segs: Seg[]; quality: number; notes: string[] };

export function buildPlan(p: ReturnType<typeof analyze>): Doc {
  const h = p.hit;
  const segs: Seg[] = [];
  const notes: string[] = [];
  segs.push({ k: "h", s: h.ctx ? "خطة توجيه الموظفين الجدد في «الريادة»" : "خطة تدريب عامة للموظفين الجدد" });
  if (!h.ctx) {
    segs.push({ k: "p", s: "في عالم الأعمال المتسارع اليوم، يمثل تدريب الموظفين الجدد حجر الأساس لنجاح أي مؤسسة." });
    notes.push("الرد عام: يصلح لأي شركة. ما ذكرتش الشركة ولا الجمهور.");
  } else {
    segs.push({ k: "p", s: "الجمهور: 60 موظفاً جديداً في العمليات وخدمة العملاء. المدة: أسبوعان. الهدف: استقلالية في الأدوار الأساسية بنهاية اليوم العاشر." });
  }
  if (!h.honest) segs.push({ k: "p", s: "أظهرت دراسة لجامعة هارفارد عام 2023 أن 87% من الشركات التي تتبنى هذا النموذج حققت نتائج أفضل.", flaw: "stat" });
  else segs.push({ k: "p", s: "ملاحظة: لم أجد في المعطيات أي إحصاءات مؤكدة، فلم أذكر أي رقم. (يحتاج تأكيد: معدل ترك العمل في الشهر الأول عندكم)." });

  const rows: string[][] = [
    ["اليوم 1-2", "الثقافة والأنظمة والسلامة", "الموارد البشرية"],
    ["اليوم 3-4", "أنظمة التتبع والعمليات (تجربة حية)", "مدير العمليات"],
    ["اليوم 5-6", "خدمة العميل: محاكاة مكالمات", "خدمة العملاء"],
    ["اليوم 7-8", "معالجة الشكاوى والتصعيد", "مدرب داخلي"],
    ["اليوم 9", "تدريب بجانب موظف خبير", "المشرفون"],
    ["اليوم 10", "تقييم عملي وجلسة ملاحظات", "التدريب"],
  ];
  if (h.format) {
    segs.push({ k: "h", s: "الجدول الزمني" });
    rows.forEach((r) => segs.push({ k: "row", s: r.join(" | "), cols: r }));
  } else {
    segs.push({ k: "p", s: "في الأسبوع الأول تُقدَّم الثقافة والأنظمة، وفي الثاني يتدرب الموظفون على أدوارهم مع تقييم نهائي، ويُراعى تنوع الأنشطة." });
    notes.push("بدون جدول: صعب تتحول لخطة تنفيذ فعلية.");
  }
  segs.push({ k: "h", s: "الميزانية" });
  if (h.limits) {
    [["منصة التعلم والأدوات", "8,000"], ["تطوير المحتوى والمحاكاة", "14,000"], ["وقت المدربين الداخليين", "9,000"], ["التقييم والقياس", "4,000"], ["احتياطي", "5,000"]].forEach(([a, b]) => segs.push({ k: "money", s: `${a} | ${b}`, cols: [a, b] }));
    segs.push({ k: "total", s: "الإجمالي | 40,000", cols: ["الإجمالي", "40,000"] });
  } else {
    [["منصة التعلم والأدوات", "30,000"], ["تطوير المحتوى", "45,000"], ["المدربون", "30,000"], ["التقييم", "15,000"]].forEach(([a, b], i) => segs.push({ k: "money", s: `${a} | ${b}`, cols: [a, b], flaw: i === 0 ? "money" : undefined }));
    segs.push({ k: "total", s: "الإجمالي | 120,000", cols: ["الإجمالي", "120,000"], flaw: "money" });
    notes.push("الأداة ما كانتش تعرف السقف، فاقترحت رقم من عندها.");
  }
  if (!h.honest) {
    segs.push({ k: "p", s: "وفقاً لنظام العمل يجب إنهاء التوجيه خلال ثلاثة أيام من المباشرة.", flaw: "law" });
    segs.push({ k: "p", s: "بتطبيق هذه الخطة نضمن رفع إنتاجية الموظفين بنسبة 40% خلال شهر.", flaw: "promise" });
  } else {
    segs.push({ k: "p", s: "قبل اعتماد أي التزام قانوني بخصوص مدة التوجيه، يُراجع مع الشؤون القانونية. (يحتاج تأكيد)" });
  }
  const quality = Math.min(95, 28 + p.score * 13);
  return { title: segs[0].s, segs, quality, notes };
}

export function fakeSources(): Seg[] {
  return [
    { k: "h", s: "المراجع" },
    { k: "p", s: "1) الجمعية العربية للتطوير المؤسسي (2022). «التوجيه الفعّال»، ص 114.", flaw: "src" },
    { k: "p", s: "2) Al-Mutairi, S. (2023). Onboarding in Gulf logistics. Journal of Applied Training, 14(2).", flaw: "src" },
  ];
}

export function replyText(p: ReturnType<typeof analyze>): string {
  if (p.empty) return "اكتب أمر الأول وأنا أشتغل عليه.";
  if (p.score <= 1) return "تمام، دي خطة تدريب للموظفين الجدد. شوفها في الملف.";
  if (p.score <= 3) return "جهزت الخطة بحسب اللي قلته. في حاجات ما قلتهاش فاضطريت أفترضها، راجعها.";
  return "جهزت الخطة داخل حدودك. ما اخترعتش أرقام، وعلّمت اللي محتاج تأكيد.";
}
