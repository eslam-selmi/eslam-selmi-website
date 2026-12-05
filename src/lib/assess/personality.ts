// Big Five (IPIP-50, public domain) and a DISC-model work style test (original items).

export type L = { ar: string; en: string };

// ---------------------------------------------------------------- Big Five (IPIP 50-item markers, Goldberg 1992)
export type Dom = "E" | "A" | "C" | "S" | "O";
export type BItem = { id: number; dom: Dom; sign: 1 | -1; en: string; ar: string };
const b = (id: number, dom: Dom, sign: 1 | -1, en: string, ar: string): BItem => ({ id, dom, sign, en, ar });
export const BIG5_ITEMS: BItem[] = [
  b(1, "E", 1, "Am the life of the party.", "أكون محور النشاط والحيوية في أي تجمع."),
  b(2, "A", -1, "Feel little concern for others.", "لا أهتم كثيرًا بالآخرين."),
  b(3, "C", 1, "Am always prepared.", "أكون دائمًا مستعدًا."),
  b(4, "S", -1, "Get stressed out easily.", "أتوتر بسهولة."),
  b(5, "O", 1, "Have a rich vocabulary.", "لدي ثروة لغوية واسعة."),
  b(6, "E", -1, "Don't talk a lot.", "لا أتكلم كثيرًا."),
  b(7, "A", 1, "Am interested in people.", "أهتم بالناس."),
  b(8, "C", -1, "Leave my belongings around.", "أترك أغراضي في أماكن متفرقة."),
  b(9, "S", 1, "Am relaxed most of the time.", "أكون مسترخيًا معظم الوقت."),
  b(10, "O", -1, "Have difficulty understanding abstract ideas.", "أجد صعوبة في فهم الأفكار المجردة."),
  b(11, "E", 1, "Feel comfortable around people.", "أرتاح بين الناس."),
  b(12, "A", -1, "Insult people.", "أُسيء إلى الناس بكلامي."),
  b(13, "C", 1, "Pay attention to details.", "أنتبه للتفاصيل."),
  b(14, "S", -1, "Worry about things.", "أقلق بشأن الأمور."),
  b(15, "O", 1, "Have a vivid imagination.", "لدي خيال واسع."),
  b(16, "E", -1, "Keep in the background.", "أفضّل البقاء في الخلفية."),
  b(17, "A", 1, "Sympathize with others' feelings.", "أتعاطف مع مشاعر الآخرين."),
  b(18, "C", -1, "Make a mess of things.", "أُربك الأمور وأفسد ترتيبها."),
  b(19, "S", 1, "Seldom feel blue.", "نادرًا ما أشعر بالحزن أو الكآبة."),
  b(20, "O", -1, "Am not interested in abstract ideas.", "لا تهمني الأفكار المجردة."),
  b(21, "E", 1, "Start conversations.", "أبدأ الحديث مع الآخرين."),
  b(22, "A", -1, "Am not interested in other people's problems.", "لا تهمني مشكلات الآخرين."),
  b(23, "C", 1, "Get chores done right away.", "أنجز مهامي فورًا."),
  b(24, "S", -1, "Am easily disturbed.", "ينزعج مزاجي بسهولة."),
  b(25, "O", 1, "Have excellent ideas.", "لدي أفكار ممتازة."),
  b(26, "E", -1, "Have little to say.", "ليس عندي الكثير لأقوله."),
  b(27, "A", 1, "Have a soft heart.", "قلبي رقيق."),
  b(28, "C", -1, "Often forget to put things back in their proper place.", "كثيرًا ما أنسى إعادة الأشياء إلى مكانها."),
  b(29, "S", -1, "Get upset easily.", "أنزعج بسهولة."),
  b(30, "O", -1, "Do not have a good imagination.", "خيالي ضعيف."),
  b(31, "E", 1, "Talk to a lot of different people at parties.", "أتحدث مع أشخاص كثيرين في المناسبات."),
  b(32, "A", -1, "Am not really interested in others.", "لا أهتم فعلًا بالآخرين."),
  b(33, "C", 1, "Like order.", "أحب النظام."),
  b(34, "S", -1, "Change my mood a lot.", "يتغير مزاجي كثيرًا."),
  b(35, "O", 1, "Am quick to understand things.", "أفهم الأمور بسرعة."),
  b(36, "E", -1, "Don't like to draw attention to myself.", "لا أحب أن ألفت الانتباه إليّ."),
  b(37, "A", 1, "Take time out for others.", "أخصص وقتًا للآخرين."),
  b(38, "C", -1, "Shirk my duties.", "أتهرب من واجباتي."),
  b(39, "S", -1, "Have frequent mood swings.", "تتقلب مشاعري كثيرًا."),
  b(40, "O", 1, "Use difficult words.", "أستخدم كلمات صعبة."),
  b(41, "E", 1, "Don't mind being the center of attention.", "لا يزعجني أن أكون مركز الاهتمام."),
  b(42, "A", 1, "Feel others' emotions.", "أشعر بمشاعر الآخرين."),
  b(43, "C", 1, "Follow a schedule.", "ألتزم بجدول."),
  b(44, "S", -1, "Get irritated easily.", "أغضب بسرعة."),
  b(45, "O", 1, "Spend time reflecting on things.", "أقضي وقتًا في التأمل في الأمور."),
  b(46, "E", -1, "Am quiet around strangers.", "أصمت بين الغرباء."),
  b(47, "A", 1, "Make people feel at ease.", "أجعل الناس يشعرون بالراحة."),
  b(48, "C", 1, "Am exacting in my work.", "أدقق في عملي."),
  b(49, "S", -1, "Often feel blue.", "كثيرًا ما أشعر بالحزن."),
  b(50, "O", 1, "Am full of ideas.", "مليء بالأفكار."),
];
export const BIG5_OPTS = [
  { v: 1, ar: "غير صحيح إطلاقًا", en: "Very inaccurate" },
  { v: 2, ar: "غير صحيح غالبًا", en: "Moderately inaccurate" },
  { v: 3, ar: "لا هذا ولا ذاك", en: "Neither" },
  { v: 4, ar: "صحيح غالبًا", en: "Moderately accurate" },
  { v: 5, ar: "صحيح تمامًا", en: "Very accurate" },
];

type Band3 = "low" | "mid" | "high";
export const DOMS: { id: Dom; ar: string; en: string; low: string; mid: string; high: string; tipLow: string; tipHigh: string }[] = [
  { id: "E", ar: "الانبساط", en: "Extraversion",
    low: "تميل إلى الهدوء والتأمل وتستعيد طاقتك وحدك. تفضّل العمق على الاتساع في العلاقات، ولا تحتاج إلى مركز الاهتمام.",
    mid: "توازن بين الانفتاح والخلوة. تتحدث حين يلزم وتصمت حين يلزم، فتتكيف مع مواقف اجتماعية متنوعة.",
    high: "تكتسب طاقتك من الناس والحركة، وتبادر وتتحدث بسهولة. تؤثر في الغرفة بحضورك.",
    tipLow: "جهّز نقطتين قبل الاجتماعات حتى يُسمع صوتك، واحمِ وقتًا هادئًا بعد الأنشطة الاجتماعية الكثيفة.",
    tipHigh: "اترك مساحة للآخرين ليتحدثوا، وانتبه ألا يسبق الكلام التفكير في المواقف الحساسة." },
  { id: "A", ar: "الودّ والتعاون", en: "Agreeableness",
    low: "تميل إلى الصراحة والتحدي والدفاع عن موقفك. تقدّم المنطق على المجاملة وهذا مفيد في التفاوض والنقد.",
    mid: "تجمع بين التعاون والحزم بحسب الموقف، فلا تتنازل دائمًا ولا تصطدم دائمًا.",
    high: "تهتم بالآخرين وتتعاطف وتبني الثقة بسرعة. يشعر الناس بالأمان معك.",
    tipLow: "ابدأ ملاحظاتك الصعبة بما تقدّره في الشخص، فهذا يحفظ لك العلاقة دون أن تخسر وضوحك.",
    tipHigh: "تدرب على قول «لا» وعلى الاعتراض بهدوء، فالإفراط في الموافقة يستنزف طاقتك ويخفي رأيك." },
  { id: "C", ar: "الضمير والانضباط", en: "Conscientiousness",
    low: "تميل إلى المرونة والعفوية وتتعامل جيدًا مع المتغيرات، لكن التنظيم والالتزام بالمواعيد قد يكونان تحديًا.",
    mid: "تنظّم عملك حين يلزم وتتساهل حين لا يضر. توازن مقبول بين الدقة والمرونة.",
    high: "منظم وموثوق ودقيق، تتابع حتى الإنجاز وتلتزم بالمواعيد. وهو من أقوى المؤشرات المرتبطة بالأداء الوظيفي في الأبحاث.",
    tipLow: "اختر نظامًا واحدًا بسيطًا، كقائمة مهام يومية من ثلاث نقاط، وثبّت عليه قبل إضافة غيره.",
    tipHigh: "انتبه للكمالية: حدد مستوى ‹كافٍ بما يكفي› للمهام الصغيرة، واترك دقتك القصوى للمهم." },
  { id: "S", ar: "الاستقرار الانفعالي", en: "Emotional stability",
    low: "تتأثر بالضغط والقلق بحدة أكبر، وتلتقط التهديدات مبكرًا. هذه حساسية قد تفيد في الحذر لكنها ترهق إن لم تُدار.",
    mid: "تتحمل الضغط في الغالب وتتأثر في المواقف الصعبة بقدر معقول.",
    high: "هادئ تحت الضغط وسريع التعافي من الانتكاسات، ويصعب أن تهزّك المواقف المتوترة.",
    tipLow: "ابنِ روتين تهدئة ثابتًا (نوم، حركة، تنفس بطيء) وتحدث عن القلق مبكرًا بدل كتمانه. وإن أثّر على حياتك فاستشر مختصًا.",
    tipHigh: "لا تفترض أن الآخرين بنفس هدوئك. اسأل عن حالهم قبل أن تستخف بقلقهم." },
  { id: "O", ar: "الانفتاح الذهني والخيال", en: "Intellect / Imagination",
    low: "عملي ومباشر، تفضّل المألوف المجرَّب والتفاصيل الملموسة على الأفكار المجردة.",
    mid: "توازن بين الجديد والمجرّب، وتتقبل الأفكار حين ترى لها فائدة عملية.",
    high: "فضولي وخيالي ومحب للأفكار الجديدة والمجردة. تربط بين أمور متباعدة وتستمتع بالتعلم.",
    tipLow: "جرّب كل شهر فكرة أو أسلوبًا جديدًا في مهمة صغيرة، فالتجربة المحدودة تقلل خوف التغيير.",
    tipHigh: "حوّل أفكارك إلى خطوة تنفيذية واحدة خلال 48 ساعة، حتى لا تبقى كثرة الأفكار بلا إنجاز." },
];
export const bandOf = (pct: number): Band3 => (pct <= 35 ? "low" : pct >= 65 ? "high" : "mid");
export const bandAr = (b: Band3) => (b === "low" ? "منخفض" : b === "high" ? "مرتفع" : "متوسط");
export const bandEn = (b: Band3) => (b === "low" ? "Low" : b === "high" ? "High" : "Middle");

export type Big5Result = { scores: Record<Dom, number>; bands: Record<Dom, Band3>; quality: "ok" | "flat" | "extreme"; answered: number; top: Dom[]; low: Dom[] };
export function scoreBig5(ans: Record<number, number>): Big5Result {
  const sums: Record<Dom, number> = { E: 0, A: 0, C: 0, S: 0, O: 0 };
  const n: Record<Dom, number> = { E: 0, A: 0, C: 0, S: 0, O: 0 };
  let answered = 0; const raw: number[] = [];
  for (const it of BIG5_ITEMS) {
    const v = ans[it.id]; if (!v) continue;
    answered++; raw.push(v); n[it.dom]++;
    sums[it.dom] += it.sign === 1 ? v : 6 - v;
  }
  const scores = {} as Record<Dom, number>; const bands = {} as Record<Dom, Band3>;
  (Object.keys(sums) as Dom[]).forEach((d) => { scores[d] = n[d] ? Math.round(((sums[d] / n[d] - 1) / 4) * 100) : 0; bands[d] = bandOf(scores[d]); });
  const mean = raw.length ? raw.reduce((a, c) => a + c, 0) / raw.length : 3;
  const counts = [1, 2, 3, 4, 5].map((v) => raw.filter((x) => x === v).length);
  const maxShare = raw.length ? Math.max(...counts) / raw.length : 0;
  const quality: Big5Result["quality"] = maxShare >= 0.8 ? "flat" : mean >= 4.3 || mean <= 1.7 ? "extreme" : "ok";
  const order = (Object.keys(scores) as Dom[]).sort((x, y) => scores[y] - scores[x]);
  return { scores, bands, quality, answered, top: order.slice(0, 2), low: order.slice(-2).reverse() };
}

// ---------------------------------------------------------------- DISC-model style (original forced-choice items)
export type Sty = "D" | "I" | "S" | "C";
export const STY: Sty[] = ["D", "I", "S", "C"];
type Set4 = [L, L, L, L];
const q = (d: string, i: string, s: string, c: string): Set4 => {
  const sp = (x: string): L => { const [ar, en] = x.split("|"); return { ar, en }; };
  return [sp(d), sp(i), sp(s), sp(c)];
};
export const DISC_SETS: Set4[] = [
  q("أحسم القرار بسرعة حتى بمعلومات ناقصة|I decide fast even with incomplete information", "أحب أن أُدخل المرح والحماس على الفريق|I like bringing fun and energy to the team", "أحافظ على هدوئي وأستمع حتى النهاية|I stay calm and listen to the end", "أراجع التفاصيل مرتين قبل التسليم|I double check details before handing in"),
  q("أتولى القيادة حين لا يوجد قائد|I take charge when nobody leads", "أتعرف على الناس الجدد بسهولة|I get to know new people easily", "أفضّل روتينًا ثابتًا أعرف فيه ما ينتظرني|I prefer a steady routine where I know what to expect", "أحتاج إلى معايير واضحة قبل أن أبدأ|I need clear standards before I start"),
  q("أستمتع بالتحدي والمنافسة|I enjoy challenge and competition", "أقنع الآخرين بالحماس والكلام|I persuade others with enthusiasm and words", "أدعم زملائي وأبقى بجانبهم|I support colleagues and stay by their side", "أحلل البيانات قبل أن أقتنع|I analyse data before I am convinced"),
  q("أقول رأيي مباشرة دون لف|I say what I think directly", "أنقل التفاؤل لمن حولي|I pass optimism on to people around me", "أتجنب الصدام وأبحث عن حل وسط|I avoid clashes and look for middle ground", "ألتزم بالإجراءات والقواعد|I stick to procedures and rules"),
  q("أدفع الأمور لتنجز بسرعة حتى لو ضغطت على الآخرين|I push things through fast, even if I press others", "أحب أن أكون في دائرة الضوء|I like being in the spotlight", "أصبر على الآخرين حتى يتعلموا|I am patient with others while they learn", "أنتبه للأخطاء الصغيرة التي لا يلاحظها غيري|I notice small errors others miss"),
  q("أحدد الهدف وأتجه إليه مباشرة|I set the goal and go straight for it", "أتحدث بسهولة أمام مجموعة|I speak easily in front of a group", "أنفّذ ما أتفق عليه بثبات حتى النهاية|I follow through steadily on what I agree to", "أخطط بدقة قبل التنفيذ|I plan carefully before acting"),
  q("لا أتردد في تحدي الرأي السائد|I don't hesitate to challenge the common view", "أبني علاقات ودية بسرعة|I build friendly relationships quickly", "أفضّل أن يأتي التغيير ببطء وبتمهيد|I prefer change to come slowly and with warning", "أضع الدقة قبل السرعة|I put accuracy before speed"),
  q("أضغط من أجل نتيجة ملموسة|I press for a concrete result", "أحفّز غيري بكلامي وحماسي|I motivate others with my words and energy", "أنصت لمشكلات الناس بتعاطف|I listen to people's problems with sympathy", "أحب العمل وفق نظام ومنهج واضح|I like working to a clear system and method"),
  q("أتحرك بعزم حين تتأخر الأمور|I move with force when things lag", "أبحث عن أفكار جديدة وأشاركها بحماس|I look for new ideas and share them with enthusiasm", "أكون عنصر الاستقرار في الفريق|I am the steadying force in the team", "أتأكد من صحة المعلومة قبل نشرها|I verify a fact before passing it on"),
  q("أرى أن سرعة القرار أهم من الإجماع|I see fast decisions as more important than consensus", "أحب العمل في فريق اجتماعي حيوي|I like working in a lively, social team", "أفضّل التعاون على التنافس|I prefer cooperation to competition", "أفضّل العمل منفردًا بتركيز عالٍ|I prefer working alone with strong focus"),
  q("أتحمل ضغط المسؤولية ولا أشتكي|I carry the pressure of responsibility without complaining", "أتأثر بأجواء المكان وأؤثر فيها|I am affected by the mood of a room and I affect it", "أحتاج وقتًا لأعتاد على التغيير|I need time to get used to change", "أنتقد الأفكار غير المدروسة|I question ideas that are not thought through"),
  q("أفضّل أن أتحكم في النتيجة بنفسي|I prefer to control the outcome myself", "أتجنب التفاصيل المملة وأهتم بالصورة الكبيرة والناس|I avoid dull detail and care about the big picture and people", "أحب أن يعتمد عليّ الآخرون|I like others to be able to rely on me", "أضع معايير عالية لنفسي|I hold myself to high standards"),
  q("أتولى زمام الأمور في الأزمات|I take the reins in a crisis", "أخفف التوتر بالمزاح|I ease tension with humour", "أحافظ على التوازن وأهدّئ الخلافات|I keep balance and calm disputes", "أحمي الجودة حتى لو تأخر الموعد|I protect quality even if the deadline slips"),
  q("أحب النتائج السريعة|I like quick results", "أستمتع بالمناسبات واللقاءات|I enjoy gatherings and events", "أفضّل التقدم الثابت المتدرج|I prefer steady, gradual progress", "أعتمد على الحقائق والأدلة|I rely on facts and evidence"),
  q("أتخذ موقفًا حازمًا في التفاوض|I take a firm stance in negotiation", "أكسب الآخرين بالود والكلام|I win people over with warmth and talk", "أتجنب إيذاء مشاعر أي أحد|I avoid hurting anyone's feelings", "أدقق في العقود والتفاصيل قبل الموافقة|I check contracts and detail before agreeing"),
  q("أقود النقاش نحو قرار|I steer discussion toward a decision", "أروي القصص وأجذب الانتباه|I tell stories and draw attention", "أتعامل مع الجميع بلطف|I treat everyone gently", "أحضّر جيدًا قبل أي اجتماع|I prepare well before any meeting"),
  q("أقبل المخاطرة من أجل الإنجاز|I accept risk to get things done", "أتحمس للأفكار الجديدة بسرعة|I get excited about new ideas quickly", "أتحمل الضغط بصبر|I bear pressure with patience", "أتجنب المخاطرة غير المحسوبة|I avoid unmeasured risk"),
  q("أتحدى نفسي وغيري لنصل أبعد|I challenge myself and others to go further", "أتواصل مع الجميع بسهولة|I connect with everyone easily", "أحب العمل ضمن فريق منسجم|I like working in a harmonious team", "أفضّل أن يُكتب كل شيء ويُوثَّق|I prefer everything written and documented"),
  q("أضيق ذرعًا بسرعة حين يعطّلني أحد|I get irritated fast when someone slows me", "أنفعل بحماس وأعبّر عن مشاعري بحرية|I react with enthusiasm and show my feelings freely", "أكتم انزعاجي ولا أحب المواجهة|I hold my annoyance in and dislike confrontation", "أنسحب وأحلل حين أنزعج|I withdraw and analyse when I am upset"),
  q("أريد الاحترام لقدرتي على الإنجاز|I want respect for my ability to deliver", "أريد التقدير والإعجاب|I want appreciation and admiration", "أريد الأمان والاستقرار|I want security and stability", "أريد أن أكون دقيقًا وعلى صواب|I want to be accurate and right"),
];
export const DISC_N = DISC_SETS.length;
/** Display order of the four statements in a set: rotates so letters never sit in a fixed slot. */
export const discOrder = (setIndex: number): Sty[] => { const k = (setIndex * 3) % 4; return [...STY.slice(k), ...STY.slice(0, k)]; };

export type DiscPick = { most?: Sty; least?: Sty };
export const STY_META: Record<Sty, { ar: string; en: string; tag: string; strengths: string[]; blind: string[]; motive: string; stress: string; talk: string; tips: string[]; color: string }> = {
  D: { ar: "الحاسم (D)", en: "Dominance", tag: "يريد النتيجة، بسرعة وبوضوح", color: "#E4572E",
    strengths: ["يحسم القرار وقت الغموض", "يدفع الأمور للأمام تحت الضغط", "يتحمل المخاطرة المحسوبة ويواجه التحدي"],
    blind: ["قد يبدو قاسيًا أو متجاوزًا لمشاعر الآخرين", "قليل الصبر على التفاصيل والإجراءات", "ينفرد بالقرار دون استشارة"],
    motive: "التحكم في النتيجة، وتحديات جديدة، واستقلالية في القرار.", stress: "يزداد حدّة وتحكمًا ويفرض رأيه.",
    talk: "كن موجزًا ومباشرًا. ابدأ بالخلاصة ثم الخيارات، ولا تُطل في الشرح.",
    tips: ["اسأل من يتأثر بالقرار قبل الحسم فيه", "أنصت ثلاثين ثانية كاملة قبل أن ترد", "اذكر إنجاز من حولك علنًا، فالتقدير يبني الولاء"] },
  I: { ar: "المؤثّر (i)", en: "Influence", tag: "يريد الناس والحماس والتقدير", color: "#F2A81D",
    strengths: ["يبني العلاقات بسرعة وينقل الحماس", "يقنع ويحفّز ويكسر الجمود", "متفائل ومبدع في طرح الأفكار"],
    blind: ["قد يُهمل المتابعة والتفاصيل", "يبالغ في الوعود أو في تقدير الوقت", "يتأثر بالرفض ويحتاج التقدير العلني"],
    motive: "التقدير الاجتماعي، وحرية التعبير، وبيئة مرحة ومتنوعة.", stress: "يتكلم أكثر ويتشتت وقد يتجنب المواجهة بالمزاح.",
    talk: "كن ودودًا، وامنحه وقتًا للحديث، ثم اكتب الاتفاق وتواريخ المتابعة لأن التفاصيل قد تضيع.",
    tips: ["اكتب التزاماتك في مكان واحد وراجعه يوميًا", "أنهِ ما بدأت قبل أن تبدأ فكرة جديدة", "اسأل ثم أنصت، فالتأثير يشمل الاستماع"] },
  S: { ar: "الثابت (S)", en: "Steadiness", tag: "يريد الاستقرار والانسجام والثقة", color: "#2FA78A",
    strengths: ["مستمع جيد وصبور ويُعتمد عليه", "يحافظ على تماسك الفريق وهدوئه", "يكمل ما يبدأ بثبات وولاء"],
    blind: ["يقاوم التغيير المفاجئ ويتأخر في الحسم", "يكتم رأيه ليتجنب الخلاف", "يصعب عليه قول «لا» فيحمل فوق طاقته"],
    motive: "الأمان، وعلاقات مستقرة، وتقدير للجهد المستمر.", stress: "يتراجع وينكمش، ويوافق ظاهريًا وهو غير راضٍ.",
    talk: "كن هادئًا وأعطه وقتًا للتفكير، واشرح سبب التغيير قبل تنفيذه وطمئنه على أثره.",
    tips: ["قل رأيك في الاجتماع حتى لو كان مختلفًا", "تدرّب على جملة: ‹أحتاج أن أفكر وأرد عليك غدًا›", "ادخل التغيير بخطوة صغيرة أولًا ثم وسّعها"] },
  C: { ar: "المتقن (C)", en: "Conscientiousness", tag: "يريد الدقة والجودة والمنطق", color: "#2E6FD8",
    strengths: ["دقيق ومنهجي ويحافظ على الجودة", "يحلل المخاطر ويكتشف الأخطاء مبكرًا", "يعتمد على الحقائق ويُعدّ جيدًا"],
    blind: ["قد يبالغ في التحليل ويتأخر في القرار", "ينتقد بحدة أو يبدو باردًا", "يرفع معاييره فيرهق نفسه ومن حوله"],
    motive: "الدقة، ووضوح المعايير، ووقت كافٍ للتحضير.", stress: "ينسحب ويفرط في التحليل أو التدقيق وينتقد.",
    talk: "قدّم المعلومات والأدلة مكتوبة وأعطه وقتًا للمراجعة، ولا تضغطه على قرار فوري.",
    tips: ["حدّد موعدًا نهائيًا لقرارك: ‹أحتاج 70% من المعلومات فقط›", "اذكر ما أعجبك قبل ملاحظاتك النقدية", "سلّم نسخة جيدة الآن بدل نسخة مثالية متأخرة"] },
};
export const SECTORS = ["D", "Di", "I", "iS", "S", "SC", "C", "CD"] as const;
export type Sector = (typeof SECTORS)[number];
export const SECTOR_NOTE: Record<string, string> = {
  Di: "يجمع الحسم والحماس: يقود بالطاقة والإقناع. احذر من الاندفاع وقلة المتابعة.",
  iS: "يجمع الودّ والثبات: يبني الثقة ويحافظ على الدفء. احذر من تجنب المواجهة اللازمة.",
  SC: "يجمع الصبر والدقة: موثوق ومنظم وهادئ. احذر من بطء التغيير والإفراط في الحذر.",
  CD: "يجمع الدقة والحسم: يقرر بالمنطق ويضغط للجودة. احذر من القسوة في النقد وقلة الليونة.",
};
export const DISC_WITH: { to: Sty; ar: string }[] = [
  { to: "D", ar: "مع الحاسم: كن مباشرًا، قدّم الخلاصة والخيارات، وناقش النتائج لا المشاعر." },
  { to: "I", ar: "مع المؤثّر: ابدأ بحديث ودود، وامنحه مساحة للأفكار، ثم ثبّت الاتفاق كتابةً." },
  { to: "S", ar: "مع الثابت: امنحه وقتًا، اشرح السبب، واسأل رأيه صراحة لأنه قد لا يبادر." },
  { to: "C", ar: "مع المتقن: قدّم أدلة ومعلومات مكتوبة، وأعطه وقتًا للمراجعة قبل القرار." },
];

export type DiscResult = {
  raw: Record<Sty, number>; pct: Record<Sty, number>; x: number; y: number; angle: number; radius: number;
  sector: Sector; primary: Sty; secondary: Sty | null; balanced: boolean; answered: number;
};
export function scoreDisc(p: Record<number, DiscPick>): DiscResult {
  const raw: Record<Sty, number> = { D: 0, I: 0, S: 0, C: 0 };
  let answered = 0;
  DISC_SETS.forEach((_, i) => {
    const a = p[i]; if (!a?.most || !a.least || a.most === a.least) return;
    answered++; raw[a.most] += 1; raw[a.least] -= 1;
  });
  const N = DISC_N;
  const pct = { D: 0, I: 0, S: 0, C: 0 } as Record<Sty, number>;
  STY.forEach((s) => (pct[s] = Math.round(((raw[s] + N) / (2 * N)) * 100)));
  const x = (raw.I + raw.S) - (raw.D + raw.C);
  const y = (raw.D + raw.I) - (raw.S + raw.C);
  const angle = (Math.atan2(y, x) * 180) / Math.PI;
  const radius = Math.min(1, Math.hypot(x, y) / (N * 2));
  const ranked = [...STY].sort((a, c) => raw[c] - raw[a]);
  const primary = ranked[0];
  const secondary = raw[ranked[1]] >= 2 && raw[ranked[0]] - raw[ranked[1]] <= 4 ? ranked[1] : null;
  // sector centres: D 135, i 45, S -45, C -135; blends at 90, 0, -90, 180
  const centres: [Sector, number][] = [["D", 135], ["Di", 90], ["I", 45], ["iS", 0], ["S", -45], ["SC", -90], ["C", -135], ["CD", 180]];
  let sector: Sector = "D", best = 999;
  for (const [s, c] of centres) { let d = Math.abs(angle - c); if (d > 180) d = 360 - d; if (d < best) { best = d; sector = s; } }
  const balanced = answered > 0 && Math.max(...STY.map((s) => Math.abs(raw[s]))) <= 3;
  return { raw, pct, x, y, angle, radius, sector, primary, secondary, balanced, answered };
}
export const sectorParts = (s: Sector): Sty[] => (s.length === 1 ? [s.toUpperCase() as Sty] : [s[0].toUpperCase() as Sty, s[1].toUpperCase() as Sty]);
