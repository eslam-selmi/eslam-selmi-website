/** Tool 37: a guided corporate needs request brief.
 * Structure follows the "Managing Training Intake" guide (Synapse/Metrix, read by
 * us): a standardized request form in three parts, requester details (name,
 * title, department, email), training details (the prompting situation, topics,
 * format, audience, whether the training exists, other actions, existing
 * materials) and business impact (learner count, skills, desired outcome,
 * after-training behavior, measurement, budget). The classification into
 * training, measurement or design, the required-field checks and the Arabic and
 * English wording are ours.
 * Everything runs in the browser on this device; the request reaches no one
 * automatically: the company fills the brief, then copies or exports it and
 * sends it through its own channels. */

export type RequestType = "training" | "measurement" | "design";

export const TYPE_LABEL: Record<RequestType, { ar: string; en: string }> = {
  training: { ar: "تدريب", en: "Training" },
  measurement: { ar: "قياس", en: "Measurement" },
  design: { ar: "تصميم برنامج", en: "Program design" },
};

export const FORMATS: { key: string; ar: string; en: string }[] = [
  { key: "inperson", ar: "حضوري بقيادة مدرب", en: "Instructor-led, in person" },
  { key: "online", ar: "عن بعد (متزامن)", en: "Live online" },
  { key: "selfpaced", ar: "إلكتروني ذاتي", en: "Self-paced e-learning" },
  { key: "coaching", ar: "توجيه فردي", en: "One-to-one coaching" },
  { key: "blended", ar: "مزيج", en: "Blended" },
];

/** f.format stores a FORMATS key; map it to the label in the active language. */
export const formatLabel = (key: string, ar: boolean) => FORMATS.find((o) => o.key === key)?.[ar ? "ar" : "en"] ?? key;

export interface RequestForm {
  name: string; title: string; dept: string; email: string;
  type: RequestType;
  situation: string; topics: string; format: string; audience: string; exists: string; actions: string; materials: string;
  learners: string; skills: string; outcome: string; after: string; measure: string; budget: string;
}

export const EMPTY_REQ: RequestForm = {
  name: "", title: "", dept: "", email: "",
  type: "training",
  situation: "", topics: "", format: "", audience: "", exists: "", actions: "", materials: "",
  learners: "", skills: "", outcome: "", after: "", measure: "", budget: "",
};

export const EXAMPLE_REQ: RequestForm = {
  name: "سارة العتيبي (مثال)", title: "مديرة الموارد البشرية", dept: "الموارد البشرية", email: "hr@example.com",
  type: "training",
  situation: "شكاوى متكررة من العملاء بسبب بطء الرد، والفريق جديد ولا يملك منهجًا موحدًا للتعامل مع الطلبات.",
  topics: "مهارات خدمة العملاء، إدارة المحادثات الصعبة، استخدام نظام التذاكر.",
  format: "inperson", audience: "قسم خدمة العملاء كاملًا", exists: "لا", actions: "ورشة داخلية قصيرة العام الماضي لم تغط المهارات العملية.", materials: "دليل الردود المعتمد لدينا.",
  learners: "18", skills: "الرد خلال المعيار الزمني، تهدئة العميل الغاضب، توثيق التذكرة بشكل صحيح.",
  outcome: "خفض الشكاوى المتكررة ورفع درجة رضا العملاء في القياس الشهري.",
  after: "يستجيب الموظف للتذكرة خلال المعيار الزمني ويوثقها بالكامل دون إحالة لاحقة.",
  measure: "تقرير الشكاوى الشهري ودرجة رضا العملاء.", budget: "",
};

export const EXAMPLE_REQ_EN: RequestForm = {
  name: "Sara Alotaibi (sample)", title: "HR Manager", dept: "Human Resources", email: "hr@example.com",
  type: "training",
  situation: "Repeated customer complaints about slow replies; the team is new and has no shared method for handling requests.",
  topics: "Customer service skills, handling difficult conversations, using the ticket system.",
  format: "inperson", audience: "The whole customer service department", exists: "No", actions: "A short internal workshop last year that did not cover the practical skills.", materials: "Our approved replies guide.",
  learners: "18", skills: "Replying within the time standard, calming an angry customer, documenting the ticket correctly.",
  outcome: "Fewer repeated complaints and a higher customer satisfaction score in the monthly measurement.",
  after: "The employee answers the ticket within the time standard and documents it fully with no later referral.",
  measure: "The monthly complaints report and the satisfaction score.", budget: "",
};

export const exampleReq = (ar: boolean): RequestForm => (ar ? EXAMPLE_REQ : EXAMPLE_REQ_EN);

export interface Issue { field: string; ar: string; en: string; level: "error" | "warn" }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRequest(f: RequestForm): Issue[] {
  const out: Issue[] = [];
  if (!f.name.trim()) out.push({ field: "name", ar: "اكتب اسم مقدم الطلب", en: "Enter the requester's name", level: "error" });
  if (!f.email.trim() || !EMAIL_RE.test(f.email.trim())) out.push({ field: "email", ar: "اكتب بريدًا إلكترونيًا صحيحًا للرد على الطلب", en: "Enter a valid email so the request can be answered", level: "error" });
  if (!f.situation.trim()) out.push({ field: "situation", ar: "صف الموقف أو التحدي الذي دفع للطلب؛ بدونه لا يمكن فهم الاحتياج", en: "Describe the situation or challenge behind the request; without it the need cannot be understood", level: "error" });
  if (!f.outcome.trim()) out.push({ field: "outcome", ar: "اكتب النتيجة العملية المطلوبة؛ هي أساس تقييم الطلب وأولويته", en: "Write the desired business outcome; it is the basis for assessing and prioritizing the request", level: "error" });
  if (f.learners.trim() && (!Number.isFinite(Number(f.learners)) || Number(f.learners) <= 0 || !Number.isInteger(Number(f.learners)))) {
    out.push({ field: "learners", ar: "عدد المتدربين المتوقع عدد صحيح موجب", en: "Expected learners is a positive whole number", level: "error" });
  }
  if (!f.topics.trim()) out.push({ field: "topics", ar: "اذكر الموضوعات أو المهارات المطلوبة ولو بشكل عام", en: "Name the topics or skills, even broadly", level: "warn" });
  if (!f.measure.trim()) out.push({ field: "measure", ar: "لم تذكر كيف ستقيسون فاعلية الحل؛ المصدر يجعل قياس الأثر جزءًا أساسيًا من الطلب", en: "You did not say how the solution's effectiveness will be measured; the source makes impact measurement a core part of the request", level: "warn" });
  if (f.type === "measurement" && !f.measure.trim()) out.push({ field: "measure", ar: "الطلب مصنف قياسًا، وخانة القياس فارغة", en: "The request is classed as measurement, yet the measurement field is empty", level: "error" });
  return out;
}

export const requestHasErrors = (issues: Issue[]) => issues.some((i) => i.level === "error");

const line = (label: string, value: string) => (value.trim() ? `${label}: ${value.trim()}` : null);

/** The structured request brief. */
export function requestText(f: RequestForm, ar: boolean): string {
  const t = (a: string, e: string) => (ar ? a : e);
  const lines: (string | null)[] = [
    `${t("طلب احتياج من شركة", "Corporate needs request")} — ${TYPE_LABEL[f.type][ar ? "ar" : "en"]}`,
    `— ${t("مقدم الطلب", "Requester")} —`,
    line(t("الاسم", "Name"), f.name), line(t("المسمى", "Title"), f.title), line(t("القسم", "Department"), f.dept), line(t("البريد", "Email"), f.email),
    `— ${t("تفاصيل الطلب", "Request details")} —`,
    line(t("الموقف الدافع للطلب", "Situation behind the request"), f.situation),
    line(t("الموضوعات والمهارات", "Topics and skills"), f.topics),
    line(t("الصيغة المفضلة", "Preferred format"), f.format ? formatLabel(f.format, ar) : ""),
    line(t("الفئة المستهدفة", "Audience"), f.audience),
    line(t("هل يوجد حل قائم؟", "Does a solution already exist?"), f.exists),
    line(t("محاولات سابقة", "Earlier actions"), f.actions),
    line(t("مواد قائمة يمكن البناء عليها", "Existing materials to build on"), f.materials),
    `— ${t("الأثر العملي", "Business impact")} —`,
    line(t("عدد المستفيدين المتوقع", "Expected learners"), f.learners),
    line(t("المهارات المكتسبة", "Skills gained"), f.skills),
    line(t("النتيجة العملية المطلوبة", "Desired business outcome"), f.outcome),
    line(t("ما الذي سيفعله المتعلمون بعدها؟", "What will learners do afterwards?"), f.after),
    line(t("كيف تقيسون الفاعلية؟", "How will you measure effectiveness?"), f.measure),
    line(t("الميزانية إن وجدت", "Budget if any"), f.budget),
  ];
  return lines.filter((x): x is string => Boolean(x)).join("\n");
}

/** Export rows: section, field, answer. */
export function requestRows(f: RequestForm, ar: boolean): string[][] {
  const t = (a: string, e: string) => (ar ? a : e);
  const row = (sec: string, label: string, value: string): string[] => [sec, label, value.trim() || "—"];
  const s1 = t("مقدم الطلب", "Requester"), s2 = t("تفاصيل الطلب", "Request details"), s3 = t("الأثر العملي", "Business impact");
  return [
    row(s1, t("الاسم", "Name"), f.name), row(s1, t("المسمى", "Title"), f.title), row(s1, t("القسم", "Department"), f.dept), row(s1, t("البريد", "Email"), f.email),
    row(s2, t("نوع الطلب", "Request type"), TYPE_LABEL[f.type][ar ? "ar" : "en"]),
    row(s2, t("الموقف الدافع", "Situation"), f.situation),
    row(s2, t("الموضوعات والمهارات", "Topics and skills"), f.topics),
    row(s2, t("الصيغة المفضلة", "Preferred format"), f.format ? formatLabel(f.format, ar) : ""),
    row(s2, t("الفئة المستهدفة", "Audience"), f.audience),
    row(s2, t("حل قائم؟", "Existing solution?"), f.exists),
    row(s2, t("محاولات سابقة", "Earlier actions"), f.actions),
    row(s2, t("مواد قائمة", "Existing materials"), f.materials),
    row(s3, t("عدد المستفيدين", "Expected learners"), f.learners),
    row(s3, t("المهارات المكتسبة", "Skills gained"), f.skills),
    row(s3, t("النتيجة المطلوبة", "Desired outcome"), f.outcome),
    row(s3, t("بعد الحل", "Afterwards"), f.after),
    row(s3, t("قياس الفاعلية", "Measuring effectiveness"), f.measure),
    row(s3, t("الميزانية", "Budget"), f.budget),
  ];
}
