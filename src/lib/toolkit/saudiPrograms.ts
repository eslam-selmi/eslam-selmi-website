/** Tool 42. Facts below were read in two official HRDF (Hadaf) sources: the Arabic "Programs guide for establishments" PDF dated June 2025, and the Tamheer establishments page (Arabic and English) whose own footer reads "Latest update 13 Aug 2026". Nothing here is an eligibility decision. Programs, rates and conditions change, so the official body decides. */
export type Program = { id: string; ar: string; en: string; whoAr: string; whoEn: string; ar_f: string[]; en_f: string[] };
export const SOURCE_URL = "https://www.hrdf.org.sa/products-and-services/programs/establishments/training/graduate-development/";
export const HOME_URL = "https://www.hrdf.org.sa/";
export const PROGRAMS: Program[] = [
  { id: "tamheer", ar: "تطوير الخريجين (تمهير)", en: "Graduate Development (Tamheer)", whoAr: "خريجو الدبلوم والبكالوريوس فأعلى", whoEn: "Diploma and bachelor's graduates and above",
    ar_f: ["مكافأة من الصندوق تبلغ 3000 ريال شهريًا للمتدرب، لمدة من 3 إلى 6 أشهر.", "يجب أن يكون للمنشأة حساب على موقع الصندوق.", "ألا يتجاوز عدد المتدربين 10% من إجمالي الموظفين السعوديين وغير السعوديين، وبحد أقصى 100 متدرب للفترة نفسها.", "أن يكون نطاق المنشأة أخضر متوسط فأعلى للقطاع الخاص والقطاع غير الربحي (كما في الصفحة العربية).", "أن تنطبق على المنشأة معايير قبول الفرص التدريبية التي يحددها الصندوق، وأن يناسب نشاطها القطاعات التي يستهدفها، وألا تكون في قائمة المحظورين."],
    en_f: ["A stipend from the Fund of 3000 riyals a month per trainee, for 3 to 6 months.", "The establishment must have an account on the Fund's website.", "Trainees must not exceed 10% of total Saudi and non-Saudi employees, with a maximum of 100 trainees for the same period.", "Nitaqat category: the Arabic page says medium green or above for private and non-profit establishments. The English page says green or above, so confirm with the Fund.", "The establishment must meet the Fund's criteria for accepting training opportunities, fit the targeted sectors, and not be on the blacklist."] },
  { id: "coop", ar: "التدريب التعاوني", en: "Cooperative training", whoAr: "طلاب لديهم تدريب تعاوني شرطًا للتخرج", whoEn: "Students whose graduation requires cooperative training",
    ar_f: ["يهدف إلى إكساب الطلاب خبرة عملية ومهنية لتحسين قابلية توظيفهم.", "مساهمة الصندوق تكون بالتمكين رقميًا عبر منصة يقدمها الصندوق.", "ألا يتجاوز عدد المتدربين 10% من إجمالي الموظفين في المنشأة."],
    en_f: ["It aims to give students practical and professional experience to improve their employability.", "The Fund's contribution is digital enablement through a platform it provides.", "Trainees must not exceed 10% of the establishment's total employees."] },
  { id: "career", ar: "التجربة المهنية", en: "Career experience", whoAr: "طلاب المرحلة الثانوية والدبلوم والبكالوريوس", whoEn: "Secondary, diploma and bachelor's students",
    ar_f: ["تجربة مهنية ميدانية متاحة طوال العام، بما في ذلك الإجازات الصيفية.", "مساهمة الصندوق تكون بالتمكين رقميًا عبر منصة يقدمها الصندوق.", "ألا يتجاوز عدد المتدربين 10% من إجمالي الموظفين في المنشأة."],
    en_f: ["Field work experience available all year, including summer holidays.", "The Fund's contribution is digital enablement through a platform it provides.", "Trainees must not exceed 10% of the establishment's total employees."] },
  { id: "institutes", ar: "معاهد الشراكات الاستراتيجية", en: "Strategic partnership institutes", whoAr: "منشآت القطاع الخاص التي توظف باحثين عن عمل في تخصصات نادرة", whoEn: "Private-sector establishments hiring job seekers in rare specializations",
    ar_f: ["تدريب وتوظيف الباحثين عن عمل في تخصصات نادرة لدى جهات تدريب مرخصة من المؤسسة العامة للتدريب التقني والمهني، بعقود عمل لدى القطاع الخاص.", "في مرحلة التوظيف يساهم الصندوق بنسبة 50% بما لا يتجاوز 2000 ريال شهريًا من راتب الموظف، لمدة سنة.", "تفاصيل دعم مرحلة التدريب وقائمة المعاهد في الدليل الرسمي."],
    en_f: ["Training and hiring job seekers in rare specializations at institutes licensed by the Technical and Vocational Training Corporation, under private-sector employment contracts.", "In the employment phase the Fund contributes 50%, up to 2000 riyals a month of the employee's salary, for one year.", "The training-phase support and the list of institutes are in the official guide."] },
  { id: "maharat", ar: "مهارات", en: "Maharat (Skills)", whoAr: "باحثون عن عمل، وموظفون جدد في القطاع الخاص (لم يكملوا سنة)، وموظفو القطاع الخاص", whoEn: "Job seekers, new private-sector employees (under one year) and private-sector employees",
    ar_f: ["برامج تدريبية في المهارات العامة والمهارات المهنية التخصصية بالشراكة مع جهات تدريب مرخصة.", "يشترط أن تكون الجهة التدريبية مرخصة من الجهات المخولة بالاعتماد، أو أن يكون البرنامج معتمدًا منها."],
    en_f: ["Training programs in general skills and specialized professional skills, in partnership with licensed training providers.", "The training provider must be licensed by an authorized accrediting body, or the program must be accredited by one."] },
  { id: "leadership", ar: "هدف للقيادة", en: "Hadaf Leadership", whoAr: "قيادات المستقبل الوطنية في القطاع الخاص", whoEn: "National future leaders in the private sector",
    ar_f: ["برنامج تعليمي وتدريبي بالتعاون مع جامعات عالمية، ويتحمل الصندوق تكلفة البرنامج التدريبي فقط.", "الشروط: سعودي الجنسية، على رأس العمل في منشأة خاصة، بكالوريوس كحد أدنى، وخبرة عملية لا تقل عن خمس سنوات منها سنتان إشرافية أو إدارية.", "التسجيل عبر التواصل بالبريد الإلكتروني الوارد في الدليل الرسمي."],
    en_f: ["An education and training program with leading universities. The Fund covers the training program cost only.", "Conditions: Saudi national, working in a private-sector establishment, bachelor's degree minimum, and at least five years of experience, two of them supervisory or managerial.", "Registration is by contacting the email address given in the official guide."] },
  { id: "doroob", ar: "التدريب الإلكتروني (دروب) للمنشآت", en: "E-training (Doroob) for establishments", whoAr: "جميع المنشآت", whoEn: "All establishments",
    ar_f: ["تدريب موظفي المنشأة ومتابعة أدائهم التدريبي على منصة دروب.", "يمكن دعوة الموظفين وتصنيفهم في مجموعات، وإسناد محتوى أو مسارات تدريبية، وإصدار تقارير الإنجاز.", "التسجيل عبر منصة دروب بالدخول من خلال النفاذ الوطني."],
    en_f: ["Train the establishment's employees and follow their training performance on the Doroob platform.", "Employees can be invited and grouped, content or learning paths assigned, and completion reports produced.", "Registration is through the Doroob platform using National Single Sign-On (Nafath)."] },
];
export const OTHER_NAMES_AR = ["دعم التوظيف", "ضيافة الأطفال (قرة)", "دعم أجور الغسيل الكلوي", "برنامج تسعة أعشار"];
export const OTHER_NAMES_EN = ["Employment support", "Child hosting (Qurra)", "Dialysis wage support", "Tisaa Ashar program"];
export type Sector = "private" | "gov" | "nonprofit";
export type Nitaqat = "medium-green-up" | "below" | "unknown";
export type Check = { cap: number; raw: number; hit100: boolean; planned: number; over: boolean; nitaqat: "ok" | "fail" | "confirm" | "na"; stipend: number | null };
/** Indicative Tamheer ceiling from the stated rule: 10% of total employees, at most 100. The sources do not say how fractions are rounded, so raw is returned too and the caller shows both. */
export function tamheerCheck(sector: Sector, employees: number, planned: number, nit: Nitaqat, months: number): Check | null {
  if (![employees, planned, months].every((n) => Number.isFinite(n) && n >= 0) || employees < 1) return null;
  const raw = employees * 0.1; const cap = Math.min(Math.floor(raw), 100);
  const nitaqat = sector === "gov" ? "na" : nit === "medium-green-up" ? "ok" : nit === "below" ? "fail" : "confirm";
  const m = months >= 3 && months <= 6 ? months : null;
  return { cap, raw, hit100: raw >= 100, planned, over: planned > Math.min(raw, 100), nitaqat, stipend: m == null ? null : planned * 3000 * m };
}
