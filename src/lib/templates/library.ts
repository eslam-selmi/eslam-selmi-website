import type { SheetSpec, SlideSpec } from "@/lib/toolkit/export/office";
export type Row = string[];
export type TemplateId = "plan" | "scorecard" | "attendance" | "evaluation" | "levels" | "budget" | "intake";
export type Meta = { preparedBy: string; date: string; notes: string };
export type Tpl = {
  id: TemplateId; ar: string; en: string; dAr: string; dEn: string;
  /** How and when to use the template. */
  gAr: string; gEn: string;
  /** Honest source note: what comes from a read source and what is our wording. */
  sAr: string; sEn: string;
  cols: { ar: string; en: string; num?: boolean }[];
  /** Column index that carries the total value in the Excel total row. */
  totCol: number;
  widths?: number[];
  sample: { ar: Row[]; en: Row[] };
};
export const TEMPLATES: Tpl[] = [
  { id: "plan", ar: "خطة تدريب", en: "Training plan", dAr: "جدول جلسات التدريب مع المدرب والتاريخ والساعات، ويحسب مجموع الساعات.", dEn: "Training sessions with trainer, date and hours. Totals the hours.",
    gAr: "استخدمه لجدولة جلسات برنامج تدريبي: جلسة في كل صف مع المدرب والتاريخ وعدد الساعات، ويظهر مجموع الساعات تلقائيًا في الأسفل وفي ملف Excel.",
    gEn: "Use it to schedule the sessions of a training program: one session per row with trainer, date and hours. The hour total appears below and in the Excel file.",
    sAr: "نموذج جدولة شائع من صياغتنا، ومعادلة الجمع قياسية.",
    sEn: "A common scheduling form in our wording; the sum formula is standard.",
    totCol: 3,
    cols: [{ ar: "الجلسة", en: "Session" }, { ar: "المدرب", en: "Trainer" }, { ar: "التاريخ", en: "Date" }, { ar: "الساعات", en: "Hours", num: true }],
    sample: { ar: [["مقدمة عن الدور", "اسم المدرب", "2026-01-10", "2"], ["مهارات الحوار", "اسم المدرب", "2026-01-11", "3"]], en: [["Role introduction", "Trainer name", "2026-01-10", "2"], ["Conversation skills", "Trainer name", "2026-01-11", "3"]] } },
  { id: "scorecard", ar: "بطاقة تقييم أداء", en: "Performance scorecard", dAr: "الأهداف وأوزانها ونسبة التحقق، وتحسب الدرجة النهائية الموزونة.", dEn: "Goals, weights and achievement. Computes the weighted final score.",
    gAr: "اكتب الأهداف وأوزانها بحيث يكون مجموع الأوزان 100، ثم نسبة التحقق لكل هدف. الدرجة النهائية موزونة: كل هدف يؤثر بقدر وزنه.",
    gEn: "Write the goals with weights that add up to 100, then the achievement of each goal. The final score is weighted: each goal counts as much as its weight.",
    sAr: "التقييم الموزون أسلوب شائع في إدارة الأداء؛ الحقول والصياغة من تصميمنا.",
    sEn: "Weighted scoring is a common performance-management practice; the fields and wording are our design.",
    totCol: 2,
    cols: [{ ar: "الهدف", en: "Goal" }, { ar: "الوزن", en: "Weight", num: true }, { ar: "التحقق %", en: "Achieved %", num: true }],
    sample: { ar: [["جودة التنفيذ", "50", "90"], ["التسليم في الموعد", "30", "100"], ["المتابعة", "20", "60"]], en: [["Delivery quality", "50", "90"], ["On-time delivery", "30", "100"], ["Follow-up", "20", "60"]] } },
  { id: "attendance", ar: "كشف حضور", en: "Attendance sheet", dAr: "أسماء المتدربين والرقم الوظيفي وحضور كل يوم، ويحسب عدد المسجلين ونسبة الحضور.", dEn: "Trainee names, employee number and attendance per day. Counts trainees and the attendance rate.",
    gAr: "سجّل 1 للحاضر و0 للغائب في كل يوم. نسبة الحضور في الأسفل تحسب من كل خانات الأيام، وتظهر المعادلة نفسها في ملف Excel.",
    gEn: "Enter 1 for present and 0 for absent each day. The rate below is computed over all day cells, and the same formula is in the Excel file.",
    sAr: "كشف حضور تقليدي؛ الصياغة والحقول من تصميمنا.",
    sEn: "A traditional attendance sheet; the wording and fields are our design.",
    totCol: 2,
    cols: [{ ar: "الاسم", en: "Name" }, { ar: "الرقم الوظيفي", en: "Employee no." }, { ar: "اليوم 1 (1=حضر)", en: "Day 1 (1=present)", num: true }, { ar: "اليوم 2 (1=حضر)", en: "Day 2 (1=present)", num: true }],
    sample: { ar: [["متدرب 1", "1001", "1", "1"], ["متدرب 2", "1002", "1", "0"], ["متدرب 3", "1003", "0", "1"]], en: [["Trainee 1", "1001", "1", "1"], ["Trainee 2", "1002", "1", "0"], ["Trainee 3", "1003", "0", "1"]] } },
  { id: "evaluation", ar: "تقييم المتدرب للدورة", en: "Course feedback form", dAr: "بنود يقيمها المتدرب من 1 إلى 5، ويحسب متوسط كل بند والمتوسط العام.", dEn: "Items rated 1 to 5. Computes the overall average.",
    gAr: "وزّعه على المتدربين في نهاية الدورة: كل بند يقيم من 1 إلى 5، والمتوسط العام يظهر تلقائيًا. أضف بنود تناسب دورتك أو احذف من هذه.",
    gEn: "Hand it to trainees at the end of the course: each item is rated 1 to 5 and the overall average appears automatically. Add or remove items to fit your course.",
    sAr: "يقيس مستوى «التفاعل»، وهو المستوى الأول في نموذج كيركباتريك (تعريف المستويات من صفحة Kirkpatrick Partners التي قرأناها كاملة). البنود والصياغة من وضعنا.",
    sEn: "It measures the Reaction level, the first level of the Kirkpatrick model (level definitions from the Kirkpatrick Partners page we read in full). The items and wording are ours.",
    totCol: 1,
    cols: [{ ar: "البند", en: "Item" }, { ar: "التقييم (1 إلى 5)", en: "Rating (1 to 5)", num: true }, { ar: "ملاحظة", en: "Comment" }],
    sample: { ar: [["وضوح الأهداف", "5", ""], ["فائدة المحتوى", "4", "أمثلة أكثر"], ["أداء المدرب", "5", ""]], en: [["Clear objectives", "5", ""], ["Useful content", "4", "More examples"], ["Trainer delivery", "5", ""]] } },
  { id: "levels", ar: "خطة تقييم بأربعة مستويات", en: "Four-level evaluation plan", dAr: "ما الذي سنقيسه في كل مستوى من مستويات كيركباتريك الأربعة، وبأي أداة ومتى ومن المسؤول، ويعد المستويات التي لها أداة محددة.", dEn: "What to measure at each of the four Kirkpatrick levels, with which instrument, when and who owns it. Counts the levels that have a set instrument.",
    gAr: "صفًا لكل مستوى: ما الذي تقيسه، وبأي أداة، ومتى، ومن المسؤول. العدد في الأسفل يخبرك كم مستوى حددت له أداة فعلًا؛ اكتمال الأربعة يعني خطة قابلة للتنفيذ.",
    gEn: "One row per level: what you measure, with which instrument, when, and who owns it. The count below tells you how many levels actually have an instrument; all four means an actionable plan.",
    sAr: "أسماء المستويات الأربعة وتعريفاتها من نموذج كيركباتريك (صفحة Kirkpatrick Partners التي قرأناها كاملة). الأسئلة والأدوات والتوقيتات في العينة من تصميمنا وليست من تلك الصفحة.",
    sEn: "The four level names and definitions follow the Kirkpatrick model (the Kirkpatrick Partners page we read in full). The questions, instruments and timings in the sample are our design, not from that page.",
    totCol: 2, widths: [16, 32, 26, 16, 16],
    cols: [{ ar: "المستوى", en: "Level" }, { ar: "ما الذي سنقيسه؟", en: "What we measure" }, { ar: "الأداة", en: "Instrument" }, { ar: "التوقيت", en: "Timing" }, { ar: "المسؤول", en: "Owner" }],
    sample: {
      ar: [["1 التفاعل", "رضا المتدربين عن الدورة وشعورهم بفائدتها", "استبانة قصيرة من خمسة بنود", "نهاية اليوم الأخير", "المدرب"], ["2 التعلم", "قدرة المتدرب على أداء الخطوات الأساسية", "تطبيق عملي يقيمه المدرب", "اليوم الأخير", "المدرب"], ["3 السلوك", "استخدام المهارة في العمل بعد الدورة", "ملاحظة المشرف المباشر", "بعد ثمانية أسابيع", "المشرف المباشر"], ["4 النتائج", "تحسن مؤشر العمل المرتبط بالتدريب", "تقرير المؤشر الشهري", "بعد ثلاثة أشهر", "مسؤول التدريب"]],
      en: [["1 Reaction", "How satisfied trainees are and how useful the course feels", "A short five-item survey", "End of the last day", "Trainer"], ["2 Learning", "The trainee can perform the core steps", "A hands-on task scored by the trainer", "Last day", "Trainer"], ["3 Behavior", "The skill is used on the job after the course", "Direct supervisor observation", "Eight weeks later", "Direct supervisor"], ["4 Results", "The work metric tied to the training improves", "Monthly metric report", "Three months later", "Training lead"]],
    } },
  { id: "budget", ar: "ميزانية برنامج تدريبي", en: "Training program budget", dAr: "بنود كلفة البرنامج بمبلغ مخطط ومبلغ فعلي، ويحسب الفرق بينهما.", dEn: "Program cost lines with a planned and an actual amount. Computes the variance.",
    gAr: "قبل البرنامج خطط مبلغ كل بند، وبعده سجّل الفعلي من الإيصالات والفواتير. الفرق الموجب يعني تجاوز المخطط، والسالب يعني توفيرًا. راجع الفئات المتجاوزة وحدد السبب قبل البرنامج التالي.",
    gEn: "Before the program, plan the amount of each line; afterwards record the actual from receipts and invoices. A positive variance means overspend, a negative one means savings. Review overspent categories and name the cause before the next program.",
    sAr: "خطوات التخطيط ثم التسجيل ثم مقارنة الفعلي بالمخطط من دليل «إعداد ميزانية التدريب ومتابعتها» (سلسلة مقدمي التدريب، EOSDP 2006، قرأناه). الفئات والصياغة والعينة من وضعنا، واكتب المبالغ بعملتك.",
    sEn: "The plan, record, then compare-actual-to-planned steps come from the guide Prepare and monitor a training budget (training provider series, EOSDP 2006, read by us). Categories, wording and the sample are ours. Write amounts in your own currency.",
    totCol: 3, widths: [26, 16, 14, 14],
    cols: [{ ar: "البند", en: "Item" }, { ar: "الفئة", en: "Category" }, { ar: "مخطط", en: "Planned", num: true }, { ar: "فعلي", en: "Actual", num: true }],
    sample: {
      ar: [["أتعاب المدرب", "تنفيذ", "4000", "4200"], ["استئجار القاعة", "مرافق", "1500", "1500"], ["المواد المطبوعة", "مواد", "600", "450"], ["تسويق الدورة", "تسويق", "800", "800"]],
      en: [["Trainer fee", "Delivery", "4000", "4200"], ["Venue hire", "Facilities", "1500", "1500"], ["Printed materials", "Materials", "600", "450"], ["Course marketing", "Marketing", "800", "800"]],
    } },
  { id: "intake", ar: "سجل طلبات التدريب", en: "Training request log", dAr: "كل طلب تدريب في صف: مقدمه وقسمه والفرق المطلوب والأثر العملي والأولوية والحالة، ويعد الطلبات المسجلة.", dEn: "One row per training request: requester, department, the needed gap, the wanted business impact, priority and status. Counts logged requests.",
    gAr: "سجّل كل طلب يصلك بصيغة موحدة: من طلبه، وما المهارة أو الفرق المطلوب، وما الأثر الذي يريده الطالب على العمل، ثم الأولوية والحالة. السجل الموحد يجعل مقارنة الطلبات واختيار الأهم أسهل من مراجعة رسائل متفرقة.",
    gEn: "Log every request in one format: who asked, the needed skill or gap, the business impact the requester wants, then priority and status. A single log makes comparing requests and picking the most important easier than scattered messages.",
    sAr: "فكرة الطلب الموحد الذي يربط التدريب بالأثر العملي من دليل «إدارة استقبال طلبات التدريب» (Synapse/Metrix، قرأناه). الحقول والأولويات والحالات والصياغة من وضعنا.",
    sEn: "The idea of a standardized request that ties training to business impact comes from the Managing Training Intake guide (Synapse/Metrix, read by us). The fields, priorities, statuses and wording are ours.",
    totCol: 5, widths: [16, 14, 26, 26, 12, 12],
    cols: [{ ar: "مقدم الطلب", en: "Requester" }, { ar: "القسم", en: "Department" }, { ar: "المهارة أو الفرق المطلوب", en: "Needed skill or gap" }, { ar: "الأثر العملي المطلوب", en: "Wanted business impact" }, { ar: "الأولوية", en: "Priority" }, { ar: "الحالة", en: "Status" }],
    sample: {
      ar: [["سارة", "المبيعات", "التفاوض على الصفقات الكبيرة", "رفع نسبة إغلاق الصفقات", "عالية", "قيد المراجعة"], ["خالد", "العمليات", "قراءة تقارير الجودة", "خفض الأخطاء المتكررة", "متوسطة", "مقبول"], ["منى", "الموارد البشرية", "مقابلات التوظيف", "تسريع شغل الشواغر", "عالية", "مجدول"]],
      en: [["Sara", "Sales", "Negotiating large deals", "Higher deal-closing rate", "High", "Under review"], ["Khaled", "Operations", "Reading quality reports", "Fewer repeated errors", "Medium", "Accepted"], ["Mona", "HR", "Hiring interviews", "Faster vacancy filling", "High", "Scheduled"]],
    } },
];
const n = (s: string) => { const v = Number(String(s).replace(",", ".")); return Number.isFinite(v) ? v : 0; };
export function totals(id: TemplateId, rows: Row[]) {
  if (id === "plan") return { label: ["مجموع الساعات", "Total hours"], value: rows.reduce((a, r) => a + n(r[3]), 0) };
  if (id === "attendance") { const cells = rows.length * 2; const p = rows.reduce((a, r) => a + (n(r[2]) > 0 ? 1 : 0) + (n(r[3]) > 0 ? 1 : 0), 0); return { label: ["نسبة الحضور %", "Attendance rate %"], value: cells ? Math.round((p / cells) * 1000) / 10 : 0 }; }
  if (id === "evaluation") return { label: ["المتوسط العام", "Overall average"], value: rows.length ? Math.round((rows.reduce((a, r) => a + n(r[1]), 0) / rows.length) * 100) / 100 : 0 };
  if (id === "levels") return { label: ["مستويات لها أداة محددة", "Levels with a set instrument"], value: rows.filter((r) => (r[2] || "").trim()).length };
  if (id === "budget") return { label: ["الفرق: فعلي ناقص مخطط", "Variance: actual minus planned"], value: Math.round((rows.reduce((a, r) => a + n(r[3]), 0) - rows.reduce((a, r) => a + n(r[2]), 0)) * 100) / 100 };
  if (id === "intake") return { label: ["عدد الطلبات", "Requests"], value: rows.length };
  const w = rows.reduce((a, r) => a + n(r[1]), 0);
  return { label: ["الدرجة النهائية %", "Final score %"], value: w ? Math.round((rows.reduce((a, r) => a + n(r[1]) * n(r[2]), 0) / w) * 100) / 100 : 0 };
}
export function sheetFor(t: Tpl, ar: boolean, rows: Row[], meta?: Meta): SheetSpec {
  const L = ar ? 0 : 1; const clean = rows.filter((r) => r.some((c) => c.trim()));
  const body = clean.map((r) => r.map((c, i) => (t.cols[i].num ? n(c) : c)));
  const first = 4, last = 3 + clean.length; const tot = totals(t.id, clean);
  const totalRow: (string | number | { formula: string })[] = t.cols.map(() => "");
  totalRow[0] = tot.label[L] as string;
  const F: Record<string, string> = { plan: `SUM(D${first}:D${last})`, scorecard: `IFERROR(ROUND(SUMPRODUCT(B${first}:B${last},C${first}:C${last})/SUM(B${first}:B${last}),2),0)`, attendance: `IFERROR(ROUND(COUNTIF(C${first}:D${last},">0")/(ROWS(C${first}:D${last})*2)*100,1),0)`, evaluation: `IFERROR(ROUND(AVERAGE(B${first}:B${last}),2),0)`, levels: `COUNTIF(C${first}:C${last},"<>")`, budget: `SUM(D${first}:D${last})-SUM(C${first}:C${last})`, intake: `COUNTA(A${first}:A${last})` };
  totalRow[t.totCol] = clean.length ? { formula: F[t.id] } : 0; // no rows: a range ending above its own row would be a circular reference
  return { name: t[ar ? "ar" : "en"], rtl: ar, title: [t[ar ? "ar" : "en"], meta?.preparedBy && `${ar ? "إعداد" : "Prepared by"}: ${meta.preparedBy}`, meta?.date].filter(Boolean).join(" | "), header: t.cols.map((c) => c[ar ? "ar" : "en"]), rows: [...body, totalRow], widths: t.widths || [34, 20, 18, 18] };
}
export function slidesFor(t: Tpl, ar: boolean, rows: Row[], meta?: Meta): SlideSpec[] {
  const L = ar ? 0 : 1; const clean = rows.filter((r) => r.some((c) => c.trim())); const tot = totals(t.id, clean);
  const cover: SlideSpec = { title: t[ar ? "ar" : "en"], bullets: [meta?.preparedBy && `${ar ? "إعداد" : "Prepared by"}: ${meta.preparedBy}`, meta?.date && `${ar ? "التاريخ" : "Date"}: ${meta.date}`, `${tot.label[L]}: ${tot.value}`, meta?.notes].filter(Boolean) as string[] };
  return [cover, { title: t[ar ? "ar" : "en"], table: { header: t.cols.map((c) => c[ar ? "ar" : "en"]), rows: [...clean, [tot.label[L], ...Array(t.cols.length - 2).fill(""), String(tot.value)]] } }];
}
