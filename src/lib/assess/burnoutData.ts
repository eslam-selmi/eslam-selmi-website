// Item bank for the burnout assessment (tool t43).
// Sources and status of every block are listed in SOURCES below. Wording of CBI, PHQ-9 and GAD-7 is the published
// content translated to Arabic by us (not an official or validated Arabic version). Pattern, driver and physical
// items are our own wording and have not been psychometrically validated.

export type L = { ar: string; en: string };
export type Opt = { v: number; ar: string; en: string; st?: 0 | 1 | 2 };
export type Item = { id: string; ar: string; en: string; scale: string; opts: Opt[]; rev?: boolean };

const o = (v: number, ar: string, en: string, st?: 0 | 1 | 2): Opt => ({ v, ar, en, st });

export const FREQ: Opt[] = [o(100, "دائمًا", "Always"), o(75, "غالبًا", "Often"), o(50, "أحيانًا", "Sometimes"), o(25, "نادرًا", "Seldom"), o(0, "أبدًا أو تقريبًا", "Never / almost never")];
export const DEGREE: Opt[] = [o(100, "بدرجة كبيرة جدًا", "To a very high degree"), o(75, "بدرجة كبيرة", "To a high degree"), o(50, "إلى حد ما", "Somewhat"), o(25, "بدرجة قليلة", "To a low degree"), o(0, "بدرجة قليلة جدًا", "To a very low degree")];
export const AGREE: Opt[] = [o(100, "أوافق بشدة", "Strongly agree"), o(75, "أوافق", "Agree"), o(50, "محايد", "Neutral"), o(25, "لا أوافق", "Disagree"), o(0, "لا أوافق إطلاقًا", "Strongly disagree")];
export const PHQ_OPTS: Opt[] = [o(0, "أبدًا", "Not at all"), o(1, "عدة أيام", "Several days"), o(2, "أكثر من نصف الأيام", "More than half the days"), o(3, "تقريبًا كل يوم", "Nearly every day")];

const f = (id: string, scale: string, ar: string, en: string, opts: Opt[], rev?: boolean): Item => ({ id, scale, ar, en, opts, rev });

export const CBI_P: Item[] = [
  f("p1", "cbiP", "كم مرة تشعر بالتعب؟", "How often do you feel tired?", FREQ),
  f("p2", "cbiP", "كم مرة تشعر بإرهاق جسدي؟", "How often are you physically exhausted?", FREQ),
  f("p3", "cbiP", "كم مرة تشعر بإرهاق عاطفي؟", "How often are you emotionally exhausted?", FREQ),
  f("p4", "cbiP", "كم مرة تفكر: «لم أعد أحتمل»؟", "How often do you think: \"I can't take it anymore\"?", FREQ),
  f("p5", "cbiP", "كم مرة تشعر بأنك مستنزَف تمامًا؟", "How often do you feel worn out?", FREQ),
  f("p6", "cbiP", "كم مرة تشعر بالضعف وسهولة التعرض للمرض؟", "How often do you feel weak and susceptible to illness?", FREQ),
];
export const CBI_W: Item[] = [
  f("w1", "cbiW", "هل عملك مُرهِق عاطفيًا؟", "Is your work emotionally exhausting?", DEGREE),
  f("w2", "cbiW", "هل تشعر بالاحتراق بسبب عملك؟", "Do you feel burnt out because of your work?", DEGREE),
  f("w3", "cbiW", "هل يسبب لك عملك الإحباط؟", "Does your work frustrate you?", DEGREE),
  f("w4", "cbiW", "هل تشعر بالإنهاك في نهاية يوم العمل؟", "Do you feel worn out at the end of the working day?", FREQ),
  f("w5", "cbiW", "هل تشعر بالإرهاق صباحًا عند التفكير في يوم عمل جديد؟", "Are you exhausted in the morning at the thought of another day at work?", FREQ),
  f("w6", "cbiW", "هل تشعر أن كل ساعة عمل مُتعبة لك؟", "Do you feel that every working hour is tiring for you?", FREQ),
  f("w7", "cbiW", "هل لديك طاقة كافية لأهلك وأصدقائك في وقت فراغك؟", "Do you have enough energy for family and friends during leisure time?", FREQ, true),
];
export const CBI_C: Item[] = [
  f("c1", "cbiC", "هل تجد صعوبة في التعامل مع العملاء أو المتدربين أو المستفيدين؟", "Do you find it hard to work with clients?", DEGREE),
  f("c2", "cbiC", "هل تجد التعامل معهم محبطًا؟", "Do you find it frustrating to work with clients?", DEGREE),
  f("c3", "cbiC", "هل يستنزف التعامل معهم طاقتك؟", "Does it drain your energy to work with clients?", DEGREE),
  f("c4", "cbiC", "هل تشعر أنك تعطيهم أكثر مما تأخذ منهم؟", "Do you feel that you give more than you get back when you work with clients?", DEGREE),
  f("c5", "cbiC", "هل سئمت من التعامل معهم؟", "Are you tired of working with clients?", FREQ),
  f("c6", "cbiC", "هل تتساءل أحيانًا إلى متى ستستطيع الاستمرار في التعامل معهم؟", "Do you sometimes wonder how long you will be able to continue working with clients?", FREQ),
];

/** Our own items on the other ICD-11 dimensions (mental distance, reduced efficacy) and on concentration. Not validated. */
export const PATTERN: Item[] = [
  f("d1", "dist", "أصبحت أنظر إلى عملي بسخرية أو برود أكثر من قبل.", "I have become more cynical or cold about my work than before.", FREQ),
  f("d2", "dist", "أؤدي مهامي بشكل آلي دون اهتمام حقيقي.", "I do my tasks mechanically, without real interest.", FREQ),
  f("d3", "dist", "أبتعد ذهنيًا عن عملي أو زملائي لأحمي نفسي.", "I pull away mentally from my work or colleagues to protect myself.", FREQ),
  f("e1", "eff", "أشعر أنني أنجز أشياء ذات قيمة في عملي.", "I feel I am achieving worthwhile things in my work.", FREQ, true),
  f("e2", "eff", "أثق في قدرتي على التعامل مع مشكلات العمل.", "I feel confident I can handle problems at work.", FREQ, true),
  f("e3", "eff", "أشك في أن ما أفعله في عملي يُحدث فرقًا.", "I doubt that what I do at work makes a difference.", FREQ),
  f("g1", "cog", "أجد صعوبة في التركيز على ما أقوم به.", "I find it hard to concentrate on what I am doing.", FREQ),
  f("g2", "cog", "أنسى أشياء أو أخطئ في أمور كنت أتقنها.", "I forget things or make mistakes in things I used to do well.", FREQ),
];

/** Six areas of worklife (Maslach and Leiter): our own wording. Higher = more of a problem. */
export const DRIVER_AREAS: { id: string; ar: string; en: string }[] = [
  { id: "workload", ar: "حجم العمل", en: "Workload" },
  { id: "control", ar: "التحكم والاستقلالية", en: "Control" },
  { id: "reward", ar: "التقدير والمكافأة", en: "Reward" },
  { id: "community", ar: "الدعم وعلاقات الفريق", en: "Community and support" },
  { id: "fairness", ar: "العدالة", en: "Fairness" },
  { id: "values", ar: "القيم والمعنى", en: "Values and meaning" },
];
export const DRIVERS: Item[] = [
  f("workload1", "workload", "حجم عملي أكبر مما أستطيع إنجازه في ساعات العمل.", "My workload is more than I can finish in working hours.", AGREE),
  f("workload2", "workload", "أعمل ساعات إضافية بانتظام دون وقت كافٍ للراحة.", "I regularly work extra hours without enough time to rest.", AGREE),
  f("control1", "control", "ليس لي رأي كافٍ في كيفية أداء عملي.", "I have too little say in how I do my work.", AGREE),
  f("control2", "control", "قرارات تخص عملي تتغير دون إشراكي.", "Decisions about my work change without involving me.", AGREE),
  f("reward1", "reward", "أشعر أن جهدي لا يُقابَل بتقدير كافٍ، معنويًا أو ماديًا.", "I feel my effort is not recognised enough, in words or in pay.", AGREE),
  f("reward2", "reward", "ما أحصل عليه من راتب أو مزايا لا يتناسب مع ما أبذله.", "What I get in pay or benefits does not match what I put in.", AGREE),
  f("community1", "community", "أشعر بالعزلة أو بقلة الدعم من المدير أو الزملاء.", "I feel isolated or poorly supported by my manager or colleagues.", AGREE),
  f("community2", "community", "العلاقات في فريقي متوترة أو فيها صراع متكرر.", "Relationships in my team are tense or full of repeated conflict.", AGREE),
  f("fairness1", "fairness", "القرارات عن المهام أو التقييم أو الترقية لا تُتخذ بعدالة.", "Decisions about tasks, evaluation or promotion are not made fairly.", AGREE),
  f("fairness2", "fairness", "ألاحظ معاملة غير متكافئة بين الزملاء.", "I see unequal treatment between colleagues.", AGREE),
  f("values1", "values", "ما أفعله في العمل يتعارض مع قيمي أو قناعاتي.", "What I do at work conflicts with my values or beliefs.", AGREE),
  f("values2", "values", "لا أرى معنى واضحًا لما أبذله من جهد في هذا العمل.", "I see no clear meaning in the effort I put into this job.", AGREE),
];
/** Recovery: reverse items (agree = good). */
export const RECOVERY: Item[] = [
  f("rec1", "recovery", "أستطيع الانفصال ذهنيًا عن العمل بعد انتهاء ساعاته.", "I can mentally switch off from work after hours.", AGREE, true),
  f("rec2", "recovery", "آخذ أيام راحة وإجازات حقيقية بانتظام.", "I take real days off and holidays regularly.", AGREE, true),
];

export const PHQ9: Item[] = [
  f("q1", "phq", "قلة الاهتمام أو الاستمتاع بعمل الأشياء", "Little interest or pleasure in doing things", PHQ_OPTS),
  f("q2", "phq", "الشعور بالإحباط أو الاكتئاب أو اليأس", "Feeling down, depressed, or hopeless", PHQ_OPTS),
  f("q3", "phq", "صعوبة في النوم أو الاستمرار فيه، أو النوم أكثر من اللازم", "Trouble falling or staying asleep, or sleeping too much", PHQ_OPTS),
  f("q4", "phq", "الشعور بالتعب أو قلة الطاقة", "Feeling tired or having little energy", PHQ_OPTS),
  f("q5", "phq", "ضعف الشهية أو الإفراط في الأكل", "Poor appetite or overeating", PHQ_OPTS),
  f("q6", "phq", "الشعور بسوء تجاه نفسك، أو أنك فاشل، أو أنك خذلت نفسك أو أهلك", "Feeling bad about yourself, or that you are a failure or have let yourself or your family down", PHQ_OPTS),
  f("q7", "phq", "صعوبة في التركيز على الأشياء، مثل القراءة أو متابعة التلفزيون", "Trouble concentrating on things, such as reading or watching television", PHQ_OPTS),
  f("q8", "phq", "الحركة أو الكلام ببطء شديد لدرجة لاحظها الآخرون، أو العكس: التململ وفرط الحركة أكثر من المعتاد", "Moving or speaking so slowly that others noticed, or the opposite: being fidgety or restless", PHQ_OPTS),
  f("q9", "phq", "أفكار بأنك ستكون أفضل حالًا لو لم تكن على قيد الحياة، أو بإيذاء نفسك بطريقة ما", "Thoughts that you would be better off dead, or of hurting yourself in some way", PHQ_OPTS),
];
export const GAD7: Item[] = [
  f("a1", "gad", "الشعور بالعصبية أو القلق أو التوتر", "Feeling nervous, anxious or on edge", PHQ_OPTS),
  f("a2", "gad", "عدم القدرة على التوقف عن القلق أو السيطرة عليه", "Not being able to stop or control worrying", PHQ_OPTS),
  f("a3", "gad", "القلق الزائد بشأن أمور مختلفة", "Worrying too much about different things", PHQ_OPTS),
  f("a4", "gad", "صعوبة في الاسترخاء", "Trouble relaxing", PHQ_OPTS),
  f("a5", "gad", "التململ لدرجة يصعب معها الجلوس بهدوء", "Being so restless that it is hard to sit still", PHQ_OPTS),
  f("a6", "gad", "الانزعاج أو الانفعال بسهولة", "Becoming easily annoyed or irritable", PHQ_OPTS),
  f("a7", "gad", "الخوف كأن شيئًا فظيعًا قد يحدث", "Feeling afraid, as if something awful might happen", PHQ_OPTS),
];

// ---------- Physical block (our own items, thresholds from the cited guidelines) ----------
// st: 0 = fine, 1 = worth watching, 2 = likely contributing.
const th3 = (a: string, b: string, c: string, ae: string, be: string, ce: string): Opt[] => [o(0, a, ae, 0), o(1, b, be, 1), o(2, c, ce, 2)];
const NEVER_SOME_OFTEN = th3("نادرًا أو أبدًا", "ليلة أو ليلتان في الأسبوع", "ثلاث ليالٍ أو أكثر في الأسبوع", "Rarely or never", "1 to 2 nights a week", "3 or more nights a week");

export const SLEEP: Item[] = [
  f("s1", "sleep", "كم ساعة تنام في الليلة عادةً؟", "How many hours do you usually sleep per night?", [o(0, "أقل من 5 ساعات", "Under 5 hours", 2), o(1, "من 5 إلى أقل من 6", "5 to under 6", 2), o(2, "من 6 إلى أقل من 7", "6 to under 7", 1), o(3, "من 7 إلى 9 ساعات", "7 to 9 hours", 0), o(4, "أكثر من 9 ساعات", "More than 9 hours", 1)]),
  f("s2", "sleep", "كم ليلة في الأسبوع تجد صعوبة في النوم أو في الاستمرار فيه؟", "How many nights a week do you struggle to fall or stay asleep?", NEVER_SOME_OFTEN),
  f("s3", "sleep", "كم مرة تستيقظ وأنت غير مرتاح رغم أنك نمت وقتًا كافيًا؟", "How often do you wake unrefreshed even after enough time in bed?", NEVER_SOME_OFTEN),
  f("s4", "sleep", "هل قال لك أحد إنك تشخر بصوت عالٍ أو تتوقف أنفاسك أثناء النوم؟", "Has anyone said you snore loudly or stop breathing in your sleep?", [o(0, "لا", "No", 0), o(1, "لست متأكدًا", "Not sure", 1), o(2, "نعم", "Yes", 2)]),
  f("s5", "sleep", "هل يغلبك النعاس أثناء النهار، في اجتماع أو أثناء القيادة مثلًا؟", "Do you get overpowering sleepiness in the day, such as in meetings or driving?", th3("لا", "أحيانًا", "كثيرًا", "No", "Sometimes", "Often")),
  f("s6", "sleep", "هل مواعيد نومك واستيقاظك منتظمة، بفارق أقل من ساعة بين الأيام؟", "Are your bed and wake times regular, within an hour from day to day?", th3("نعم", "أحيانًا", "لا", "Yes", "Sometimes", "No")),
];
export const MOVE: Item[] = [
  f("m1", "move", "كم دقيقة في الأسبوع تمارس نشاطًا بدنيًا يرفع نبضك وتنفسك، كالمشي السريع أو الرياضة؟", "How many minutes a week of activity that raises your heart rate and breathing, such as brisk walking or sport?", [o(0, "لا شيء", "None", 2), o(1, "أقل من 75 دقيقة", "Under 75", 2), o(2, "من 75 إلى 149 دقيقة", "75 to 149", 1), o(3, "من 150 إلى 300 دقيقة", "150 to 300", 0), o(4, "أكثر من 300 دقيقة", "More than 300", 0)]),
  f("m2", "move", "كم يومًا في الأسبوع تتدرب على تمارين القوة أو المقاومة؟", "How many days a week do you do strength or resistance training?", [o(0, "لا يوم", "None", 1), o(1, "يوم واحد", "1 day", 1), o(2, "يومان أو أكثر", "2 or more days", 0)]),
  f("m3", "move", "كم ساعة تجلس في اليوم، بين العمل والمواصلات والشاشات؟", "How many hours a day do you sit, across work, travel and screens?", [o(0, "أقل من 6 ساعات", "Under 6", 0), o(1, "من 6 إلى 8", "6 to 8", 1), o(2, "من 8 إلى 10", "8 to 10", 1), o(3, "أكثر من 10 ساعات", "More than 10", 2)]),
  f("m4", "move", "أثناء الجلوس الطويل، هل تقوم وتتحرك كل ساعة أو ساعتين؟", "During long sitting, do you stand and move every hour or two?", th3("نعم", "أحيانًا", "نادرًا", "Yes", "Sometimes", "Rarely")),
];
export const SUN: Item[] = [
  f("u1", "sun", "كم دقيقة في اليوم تقضيها خارج المباني في ضوء النهار، دون حساب الجلوس في السيارة؟", "How many minutes a day do you spend outdoors in daylight, not counting time in a car?", [o(0, "أقل من 10 دقائق", "Under 10", 2), o(1, "من 10 إلى 29 دقيقة", "10 to 29", 1), o(2, "من 30 إلى 60 دقيقة", "30 to 60", 0), o(3, "أكثر من ساعة", "Over an hour", 0)]),
  f("u2", "sun", "هل يصيبك ضوء النهار الطبيعي خلال ساعتين من الاستيقاظ؟", "Do you get natural daylight within two hours of waking?", th3("معظم الأيام", "أحيانًا", "نادرًا", "Most days", "Sometimes", "Rarely")),
  f("u3", "sun", "هل فحصت مستوى فيتامين د في آخر سنة؟", "Have you had your vitamin D level checked in the last year?", [o(0, "نعم، والنتيجة طبيعية", "Yes, normal", 0), o(1, "نعم، وكان منخفضًا", "Yes, it was low", 1), o(2, "لم أفحصه", "No, never checked", 1)]),
];
export const HABITS: Item[] = [
  f("h1", "habits", "كم كوب من القهوة أو الشاي أو مشروبات الطاقة تشرب في اليوم؟", "How many cups of coffee, tea or energy drinks do you have a day?", th3("من 0 إلى 2", "من 3 إلى 4", "5 أو أكثر", "0 to 2", "3 to 4", "5 or more")),
  f("h2", "habits", "هل تشرب الكافيين بعد الرابعة عصرًا؟", "Do you have caffeine after 4 pm?", th3("لا", "أحيانًا", "معظم الأيام", "No", "Sometimes", "Most days")),
  f("h3", "habits", "هل تتخطى وجبات أو تأكل على عجل بسبب العمل؟", "Do you skip meals or eat in a rush because of work?", th3("نادرًا", "أحيانًا", "غالبًا", "Rarely", "Sometimes", "Often")),
  f("h4", "habits", "كم حصة من الخضار والفاكهة تأكل يوميًا؟", "How many portions of vegetables and fruit do you eat a day?", th3("4 حصص أو أكثر", "من 2 إلى 3", "أقل من 2", "4 or more", "2 to 3", "Under 2")),
  f("h5", "habits", "هل تدخن أو تستخدم السجائر الإلكترونية؟", "Do you smoke or vape?", th3("لا", "أحيانًا", "يوميًا", "No", "Sometimes", "Daily")),
];
export const WEIGHT_CHANGE: Item = f("b3", "body", "هل تغير وزنك دون قصد خلال آخر 3 أشهر؟", "Has your weight changed without trying in the last 3 months?", [o(0, "لا", "No", 0), o(1, "زيادة ملحوظة", "Noticeable gain", 1), o(2, "نقص ملحوظ", "Noticeable loss", 2)]);

export const CONDITIONS: { id: string; ar: string; en: string }[] = [
  { id: "thyroid", ar: "مشكلة في الغدة الدرقية", en: "Thyroid problem" },
  { id: "anemia", ar: "أنيميا أو نقص حديد", en: "Anaemia or low iron" },
  { id: "diabetes", ar: "سكري أو ما قبل السكري", en: "Diabetes or prediabetes" },
  { id: "pressure", ar: "ضغط دم مرتفع", en: "High blood pressure" },
  { id: "apnea", ar: "انقطاع النفس أثناء النوم", en: "Sleep apnoea" },
  { id: "pain", ar: "ألم مزمن", en: "Chronic pain" },
  { id: "meds", ar: "دواء أشعر أنه يسبب التعب أو النعاس", en: "A medicine that makes me tired or drowsy" },
  { id: "viral", ar: "مرض أو عدوى حديثة طويلة", en: "A recent long illness or infection" },
  { id: "hormonal", ar: "حمل أو ولادة حديثة أو تغيرات هرمونية", en: "Pregnancy, new baby or hormonal change" },
];
export const RED_FLAGS: { id: string; ar: string; en: string }[] = [
  { id: "wl", ar: "نقص وزن غير مبرر", en: "Unexplained weight loss" },
  { id: "fever", ar: "حمى أو تعرق ليلي متكرر", en: "Repeated fever or night sweats" },
  { id: "heart", ar: "خفقان أو ألم في الصدر أو ضيق نفس", en: "Palpitations, chest pain or breathlessness" },
  { id: "faint", ar: "دوخة شديدة أو إغماء", en: "Severe dizziness or fainting" },
];
export const CHECKUP: Opt[] = [o(0, "خلال آخر 12 شهرًا", "Within the last 12 months", 0), o(1, "منذ أكثر من سنة", "More than a year ago", 1), o(2, "لا أذكر أني فعلت", "I don't remember having one", 1)];

export const STRESSORS: { id: string; ar: string; en: string }[] = [
  { id: "money", ar: "ضغط مالي أو ديون", en: "Money pressure or debt" },
  { id: "family", ar: "خلاف أو توتر في الأسرة", en: "Family conflict or tension" },
  { id: "care", ar: "رعاية مريض أو والدين أو أطفال صغار", en: "Caring for someone ill, parents or young children" },
  { id: "loss", ar: "فقد عزيز أو انفصال", en: "Bereavement or a breakup" },
  { id: "health", ar: "مرض خاص بي أو بقريب", en: "Illness of mine or a relative" },
  { id: "move", ar: "غربة أو انتقال أو بُعد عن الأهل", en: "Living abroad, relocation or distance from family" },
];
export const SUPPORT: Opt[] = th3("نعم", "إلى حد ما", "لا", "Yes", "Somewhat", "No");

export const DURATION: Opt[] = [o(0, "أقل من أسبوعين", "Under 2 weeks"), o(1, "من أسبوعين إلى 3 أشهر", "2 weeks to 3 months"), o(2, "من 3 إلى 6 أشهر", "3 to 6 months"), o(3, "أكثر من 6 أشهر", "More than 6 months")];
export const AWAY: Opt[] = [o(0, "تتحسن بوضوح", "They clearly improve"), o(1, "تتحسن قليلًا", "They improve a little"), o(2, "لا تتحسن", "They don't improve"), o(3, "لم أجرب", "I haven't tried")];
export const WORK_STATUS: Opt[] = [o(0, "موظف", "Employee"), o(1, "عمل حر أو صاحب نشاط", "Self-employed or business owner"), o(2, "طالب", "Student"), o(3, "لا أعمل حاليًا", "Not working now")];

export const SOURCES: { id: string; ar: string; en: string; use: string; status: string; url: string }[] = [
  { id: "cbi", ar: "مقياس كوبنهاغن للاحتراق (CBI)", en: "Copenhagen Burnout Inventory (CBI)", use: "النواة: الإرهاق الشخصي والمرتبط بالعمل والمرتبط بالعملاء. الدرجات 0 إلى 100 وحد 50 من تقرير المعهد الدنماركي.", status: "أداة منشورة ومحكّمة، ويجيز المعهد الدنماركي استخدامها مجانًا مع ذكر المصدر. ترجمتنا العربية ليست النسخة العربية المحكّمة المنشورة.", url: "https://nfa.dk/vaerktoejer/spoergeskemaer/spoergeskema-til-maaling-af-udbraendthed-cbi/copenhagen-burnout-inventory-cbi/" },
  { id: "icd", ar: "تعريف الاحتراق في التصنيف الدولي ICD-11", en: "ICD-11 definition of burn-out", use: "الأبعاد الثلاثة: الإنهاك، والبعد الذهني عن العمل، وضعف الفاعلية.", status: "الاحتراق في التصنيف ظاهرة مهنية وليس حالة طبية.", url: "https://www.who.int/news/item/28-05-2019-burn-out-an-occupational-phenomenon-international-classification-of-diseases" },
  { id: "phq", ar: "PHQ-9 وGAD-7", en: "PHQ-9 and GAD-7", use: "فحص أعراض الاكتئاب والقلق لفصلها عن الاحتراق. حدود الدرجات 5 و10 و15 و20 للاكتئاب و5 و10 و15 للقلق.", status: "أدوات فحص محكّمة، متاحة للاستخدام الحر بحسب Pfizer. نتيجتها ليست تشخيصًا. ترجمتنا غير رسمية.", url: "https://www.phqscreeners.com/terms" },
  { id: "who", ar: "إرشادات منظمة الصحة العالمية للنشاط البدني", en: "WHO physical activity guidelines", use: "150 إلى 300 دقيقة أسبوعيًا من النشاط المعتدل، وتمارين القوة يومين أسبوعيًا.", status: "إرشادات رسمية.", url: "https://www.who.int/news/item/25-11-2020-every-move-counts-towards-better-health-says-who" },
  { id: "aasm", ar: "توصية النوم (AASM وSRS)", en: "Sleep recommendation (AASM and SRS)", use: "سبع ساعات نوم فأكثر للبالغين بانتظام.", status: "بيان توافق خبراء.", url: "https://aasm.org/aasm-and-srs-publish-new-sleep-duration-consensus-statement/" },
  { id: "bmi", ar: "مؤشر كتلة الجسم (منظمة الصحة العالمية)", en: "BMI categories (WHO)", use: "25 زيادة وزن و30 سمنة. المؤشر تقريبي ولا يفرّق بين الدهون والعضل.", status: "تصنيف رسمي لكنه غير دقيق فرديًا.", url: "https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight" },
  { id: "caf", ar: "حد الكافيين اليومي", en: "Daily caffeine limit", use: "حتى 400 ملغ يوميًا آمنة لمعظم البالغين الأصحاء.", status: "إرشاد من FDA.", url: "https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much" },
  { id: "overlap", ar: "التداخل بين الاحتراق والاكتئاب", en: "Burnout and depression overlap", use: "الإنهاك قريب جدًا من الاكتئاب في الأعراض، لذلك نقيس الاثنين ولا نحكم بأحدهما فقط.", status: "مراجعات علمية تؤكد التداخل وعدم الاتفاق على حدود فاصلة.", url: "https://pubmed.ncbi.nlm.nih.gov/25638755/" },
  { id: "vitd", ar: "فيتامين د في السعودية", en: "Vitamin D in Saudi Arabia", use: "نقصه شائع رغم الشمس، لذلك الفحص أفضل من التخمين.", status: "دراسات مسحية سعودية.", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4677472/" },
];
