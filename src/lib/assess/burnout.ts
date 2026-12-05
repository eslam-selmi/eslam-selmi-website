import { CBI_C, CBI_P, CBI_W, DRIVERS, DRIVER_AREAS, GAD7, HABITS, MOVE, PATTERN, PHQ9, RECOVERY, SLEEP, SUN, WEIGHT_CHANGE, type Item } from "./burnoutData";

export type Answers = {
  /** 0 employee, 1 self-employed, 2 student, 3 not working */
  work?: number;
  clients?: boolean;
  duration?: number;
  /** 0 clearly better away from work, 1 a little, 2 not better, 3 not tried */
  away?: number;
  r: Record<string, number>;
  conditions: string[];
  flags: string[];
  stress: string[];
  checkup?: number;
  support?: number;
  height?: number;
  weight?: number;
};
export const EMPTY_ANSWERS: Answers = { r: {}, conditions: [], flags: [], stress: [] };

export type Band = "low" | "mod" | "high";
export const band = (x: number): Band => (x < 50 ? "low" : x < 75 ? "mod" : "high");
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const score = (it: Item, v: number | undefined) => (v === undefined ? null : it.rev ? 100 - v : v);

/** Mean of 0-100 item scores. Returns null when fewer than `min` items were answered (CBI rule: non-responder). */
export function scale(items: Item[], r: Record<string, number>, min: number): number | null {
  const xs = items.map((it) => score(it, r[it.id])).filter((x): x is number => x !== null);
  if (xs.length < min) return null;
  return Math.round(avg(xs)! * 10) / 10;
}
export const sumOf = (items: Item[], r: Record<string, number>) => items.reduce((s, it) => s + (r[it.id] ?? 0), 0);

export const phqBand = (n: number) => (n < 5 ? "minimal" : n < 10 ? "mild" : n < 15 ? "moderate" : n < 20 ? "modsevere" : "severe");
export const gadBand = (n: number) => (n < 5 ? "minimal" : n < 10 ? "mild" : n < 15 ? "moderate" : "severe");

export function bmiOf(h?: number, w?: number): number | null {
  if (!h || !w || h < 120 || h > 230 || w < 30 || w > 300) return null;
  const m = h / 100;
  return Math.round((w / (m * m)) * 10) / 10;
}
export function bmiStatus(b: number): 0 | 1 | 2 { return b < 18.5 ? 1 : b < 25 ? 0 : b < 30 ? 1 : 2; }

export type Domain = { id: string; ar: string; en: string; st: 0 | 1 | 2; noteAr: string };
export type Group = { id: string; ar: string; en: string; items: string[] };
export type OutcomeId = "no_burnout" | "early_signs" | "burnout" | "burnout_mood" | "not_work" | "mood_first";
export type Tone = "good" | "watch" | "alert";
export type Result = {
  personal: number | null; work: number | null; client: number | null; dist: number | null; eff: number | null; cog: number | null;
  phq: number; gad: number; item9: number; phqCore: number;
  criteria: { exhaustion: boolean; distance: boolean; efficacy: boolean; count: number };
  domains: Domain[]; physIndex: number; bmi: number | null;
  drivers: { id: string; ar: string; en: string; score: number }[];
  recovery: number | null; stressCount: number;
  outcome: OutcomeId; tone: Tone; reasons: string[]; groups: Group[];
  safety: boolean; doctor: boolean; redFlag: boolean; complete: boolean;
};

const worst = (xs: number[]) => (Math.max(0, ...xs) as 0 | 1 | 2);
const stOf = (items: Item[], r: Record<string, number>): number[] => items.flatMap((it) => { const v = r[it.id]; const op = it.opts.find((x) => x.v === v); return op?.st === undefined ? [] : [op.st]; });

export const OUTCOMES: Record<OutcomeId, { tone: Tone; ar: string; en: string; sumAr: string; sumEn: string }> = {
  no_burnout: { tone: "good", ar: "لا توجد مؤشرات احتراق وظيفي", en: "No signs of burnout", sumAr: "درجات الإرهاق عندك دون الحد، ولا أعراض مزاج أو قلق بارزة. هذا أفضل ما يمكن أن تقوله أداة قياس، فحافظ على ما يحميك.", sumEn: "Your exhaustion scores are below the threshold and no mood or anxiety signs stand out." },
  early_signs: { tone: "watch", ar: "إشارات مبكرة للاحتراق", en: "Early warning signs", sumAr: "هناك إرهاق يستحق الانتباه لكنه لم يكتمل بعد كنمط احتراق. التدخل الآن أسهل بكثير من التدخل بعد شهور.", sumEn: "There is exhaustion worth acting on, but not yet a full burnout pattern. Acting now is far easier than later." },
  burnout: { tone: "alert", ar: "مؤشرات احتراق وظيفي واضحة", en: "Clear signs of work burnout", sumAr: "الإرهاق عندك مرتفع ومرتبط بالعمل، ومعه أبعاد أخرى من الاحتراق. أعراض الاكتئاب والقلق لا تبدو هي الصورة الغالبة.", sumEn: "Your exhaustion is high and tied to work, together with other burnout dimensions. Depression and anxiety do not look like the main picture." },
  burnout_mood: { tone: "alert", ar: "احتراق متداخل مع أعراض مزاج أو قلق", en: "Burnout overlapping mood or anxiety symptoms", sumAr: "مؤشرات الاحتراق ظاهرة، ومعها أعراض اكتئاب أو قلق بدرجة تستحق تقييمًا مهنيًا. الفصل بينهما يحتاج مختصًا، ولا تكفي الإجازة وحدها غالبًا.", sumEn: "Burnout signs are present together with depression or anxiety symptoms that deserve a professional assessment." },
  not_work: { tone: "watch", ar: "إرهاق واضح، والأرجح أن المشكلة ليست في العمل", en: "Marked exhaustion, probably not work related", sumAr: "التعب عندك حقيقي، لكن إجاباتك لا تربطه بالعمل. لذلك تغيير الوظيفة أو أخذ إجازة قد لا يحل شيئًا قبل فحص الأسباب الأخرى.", sumEn: "The tiredness is real, but your answers do not tie it to work. Look at health, sleep, mood and life stress first." },
  mood_first: { tone: "alert", ar: "ليس احتراقًا واضحًا، لكن أعراض المزاج أو القلق ظاهرة", en: "Not clear burnout, but mood or anxiety symptoms stand out", sumAr: "الإرهاق في العمل دون حد الاحتراق، لكن أعراض الاكتئاب أو القلق مرتفعة. هذه تحتاج اهتمامًا بغض النظر عن العمل.", sumEn: "Work exhaustion is under the threshold, but depression or anxiety symptoms are high and need attention." },
};

const DOMAIN_META: Record<string, { ar: string; en: string }> = {
  sleep: { ar: "النوم", en: "Sleep" }, move: { ar: "الحركة", en: "Movement" }, sun: { ar: "الضوء والشمس", en: "Daylight and sun" },
  body: { ar: "الوزن", en: "Weight" }, habits: { ar: "الغذاء والمنبهات", en: "Food and stimulants" }, medical: { ar: "الصحة العامة", en: "General health" },
};

export function computeResult(a: Answers): Result {
  const hasWork = a.work === 0 || a.work === 1;
  const hasClients = hasWork && a.clients === true;
  const r = a.r;
  const personal = scale(CBI_P, r, 3);
  const work = hasWork ? scale(CBI_W, r, 4) : null;
  const client = hasClients ? scale(CBI_C, r, 3) : null;
  const dist = hasWork ? scale(PATTERN.filter((i) => i.scale === "dist"), r, 2) : null;
  const eff = hasWork ? scale(PATTERN.filter((i) => i.scale === "eff"), r, 2) : null;
  const cog = scale(PATTERN.filter((i) => i.scale === "cog"), r, 1);
  const phq = sumOf(PHQ9, r), gad = sumOf(GAD7, r);
  const item9 = r["q9"] ?? 0;
  const phqCore = (r["q1"] ?? 0) + (r["q2"] ?? 0);

  const exhaustion = (personal ?? 0) >= 50 || (work ?? 0) >= 50;
  const distance = (dist ?? 0) >= 50;
  const efficacy = (eff ?? 0) >= 50 || (cog ?? 0) >= 50;
  const criteria = { exhaustion, distance, efficacy, count: Number(exhaustion) + Number(distance) + Number(efficacy) };

  // ---- physical domains
  const bmi = bmiOf(a.height, a.weight);
  const domains: Domain[] = [];
  const addD = (id: string, st: number, noteAr: string) => domains.push({ id, ar: DOMAIN_META[id].ar, en: DOMAIN_META[id].en, st: st as 0 | 1 | 2, noteAr });
  const slS = stOf(SLEEP, r);
  addD("sleep", worst(slS), slS.length ? "" : "لم تُجب");
  addD("move", worst(stOf(MOVE, r)), "");
  addD("sun", worst(stOf(SUN, r)), "");
  const bodySt = [bmi !== null ? bmiStatus(bmi) : 0, ...stOf([WEIGHT_CHANGE], r)];
  addD("body", worst(bodySt), bmi === null && r["b3"] === undefined ? "لم تُدخل الطول والوزن" : "");
  addD("habits", worst(stOf(HABITS, r)), "");
  const flagsHit = a.flags.length > 0;
  const medSt = flagsHit ? 2 : a.conditions.length > 0 ? 1 : a.checkup !== undefined && a.checkup > 0 ? 1 : 0;
  addD("medical", medSt, "");
  const physIndex = Math.round(domains.reduce((s, d) => s + (d.st === 0 ? 100 : d.st === 1 ? 60 : 20), 0) / domains.length);
  const physRisk = domains.filter((d) => d.st === 2).length;
  const physWatch = domains.filter((d) => d.st >= 1).length;

  // ---- drivers
  const drivers = DRIVER_AREAS.map((ar) => {
    const s = scale(DRIVERS.filter((i) => i.scale === ar.id), r, 1);
    return { id: ar.id, ar: ar.ar, en: ar.en, score: s ?? 0 };
  }).sort((x, y) => y.score - x.score);
  const recovery = hasWork ? scale(RECOVERY, r, 1) : null;
  const stressCount = a.stress.length;

  // ---- outcome
  const moodHigh = phq >= 10 || gad >= 10;
  const exhaust = Math.max(personal ?? 0, work ?? 0);
  const personalHigh = (personal ?? 0) >= 50;
  const workHigh = (work ?? 0) >= 50;
  const awayNo = a.away === 2;
  let outcome: OutcomeId;
  const reasons: string[] = [];
  const burnoutShape = hasWork && personalHigh && workHigh && criteria.count >= 2;
  if (burnoutShape && moodHigh) outcome = "burnout_mood";
  else if (burnoutShape) outcome = "burnout";
  else if (personalHigh && !workHigh) outcome = "not_work";
  else if (personalHigh && !hasWork) outcome = "not_work";
  else if (moodHigh && exhaust < 50 && !personalHigh) outcome = "mood_first";
  else if (exhaust >= 50 || criteria.count >= 2) outcome = "early_signs";
  else outcome = "no_burnout";
  if (outcome === "no_burnout" && moodHigh) outcome = "mood_first";

  const fmt = (x: number | null) => (x === null ? "غير متاح" : String(Math.round(x)));
  reasons.push(`الإرهاق الشخصي ${fmt(personal)} من 100${personal !== null ? (personal >= 50 ? " (فوق حد 50)" : " (دون حد 50)") : ""}.`);
  if (work !== null) reasons.push(`الإرهاق المرتبط بالعمل ${fmt(work)} من 100${work >= 50 ? " (فوق حد 50)" : " (دون حد 50)"}.`);
  if (client !== null) reasons.push(`الإرهاق المرتبط بالتعامل مع الناس ${fmt(client)} من 100.`);
  if (hasWork) reasons.push(`أبعاد الاحتراق التي ظهرت: ${criteria.count} من 3 (الإنهاك ${exhaustion ? "ظاهر" : "غير ظاهر"}، الابتعاد الذهني ${distance ? "ظاهر" : "غير ظاهر"}، ضعف الفاعلية أو التركيز ${efficacy ? "ظاهر" : "غير ظاهر"}).`);
  reasons.push(`أعراض الاكتئاب (PHQ-9) ${phq} من 27 ومستوى القلق (GAD-7) ${gad} من 21.`);
  if (a.away !== undefined && a.away !== 3) reasons.push(a.away === 0 ? "الأعراض تتحسن بوضوح عند الابتعاد عن العمل، وهذا يميل لصالح أن العمل جزء من السبب." : a.away === 1 ? "الأعراض تتحسن قليلًا عند الابتعاد عن العمل." : "الأعراض لا تتحسن عند الابتعاد عن العمل، وهذا يرجّح وجود سبب آخر معها أو بدلًا منها.");
  if (outcome === "not_work") {
    const causes: string[] = [];
    if (moodHigh) causes.push("أعراض المزاج أو القلق");
    if (physRisk >= 1 || physWatch >= 3) causes.push("عوامل جسدية (نوم أو حركة أو ضوء أو صحة عامة)");
    if (stressCount >= 2) causes.push("ضغوط من خارج العمل");
    if (!hasWork) causes.push("أنك لا تعمل حاليًا فلا يصح ربط الإرهاق بوظيفة");
    if (causes.length) reasons.push(`ما يرجّح سببًا غير العمل: ${causes.join("، ")}.`);
  }
  if (physRisk + physWatch > 0) reasons.push(`الجانب الجسدي: ${physRisk} مجال ‹مؤثر› و${physWatch - physRisk} مجال ‹يستحق الانتباه›، ومؤشر الجسد ${physIndex} من 100.`);

  // ---- recommendations
  const groups: Group[] = [];
  const first: Record<OutcomeId, string[]> = {
    no_burnout: ["أنت دون حد الاحتراق الآن. حافظ على ما يحميك: نوم منتظم، وحركة، وحدود واضحة لوقت العمل.", "أعد القياس كل 3 إلى 6 أشهر، أو عند تغيّر ضغط العمل بشكل كبير."],
    early_signs: ["اختر خطوة واحدة في العمل وواحدة للجسد وابدأ بهما هذا الأسبوع، بدل خطة كبيرة لا تُنفَّذ.", "أعد القياس بعد 4 أسابيع. إن بقيت الدرجات أو ارتفعت، انتقل إلى حديث مع المدير أو مختص."],
    burnout: ["احجز هذا الأسبوع حديثًا مع مديرك أو الموارد البشرية، وخذ معك قائمة محددة بما يرهقك (استخدم ترتيب العوامل في هذه النتيجة).", "احمِ ساعة راحة يوميًا لا يدخلها العمل، وأغلق الإشعارات بعد وقت الإغلاق.", "إن استمرت الأعراض أكثر من شهر رغم التعديلات، استشر مختصًا نفسيًا أو مدرب صحة نفسية.", "لا تتخذ قرارًا كبيرًا، كالاستقالة، وأنت في ذروة الإنهاك. أجّله 2 إلى 4 أسابيع بعد أن تنام وترتاح."],
    burnout_mood: ["احجز موعدًا مع طبيبك أو مختص نفسي خلال أسبوعين لتقييم الاكتئاب أو القلق. هذا أهم من أي تعديل في العمل.", "لا تنتظر إجازة تحل المشكلة وحدها: مع هذه الأعراض غالبًا لا تكفي.", "أخبر شخصًا تثق به بما تمر به، ولا تحمل الأمر وحدك.", "عدّل العمل مؤقتًا إن أمكن: تخفيف المهام أو ساعات العمل، وتأجيل القرارات الكبيرة."],
    not_work: ["ابدأ بفحص طبي عام (النقاط في قسم الجسد أدناه) قبل أي قرار يخص العمل.", "راجع النوم والمزاج والضغوط خارج العمل. هذه هي المرشحة الأولى لسبب إرهاقك.", "لا تغيّر وظيفتك بسبب هذه النتيجة وحدها. إن تحسّنت الأسباب الأخرى ولم يتحسن التعب فأعد القياس."],
    mood_first: ["تحدث مع طبيبك أو مختص نفسي عن أعراض المزاج أو القلق التي ظهرت، حتى لو بدا العمل بخير.", "ركّز في الأسابيع القادمة على النوم والحركة والضوء، فهي تؤثر في المزاج مباشرة.", "أعد القياس بعد 4 أسابيع، ودوّن متى تزداد الأعراض."],
  };
  groups.push({ id: "first", ar: "ابدأ بهذا", en: "Start here", items: first[outcome] });

  if (hasWork) {
    const WORK_REC: Record<string, string> = {
      workload: "حجم العمل: اكتب كل ما عليك وصنّفه إلى مهم وعاجل، ثم اذهب لمديرك بسؤال واحد: أي المهام نؤجل أو نفوّض أو نوقف لأنجز المهم؟ ولا تعرض المشكلة دون اقتراحين.",
      control: "التحكم: اطلب قرارًا صغيرًا تملكه، كترتيب يومك أو طريقة تنفيذ مهمة. استعادة جزء صغير من التحكم تُغيّر الإحساس العام.",
      reward: "التقدير: اكتب إنجازاتك الأخيرة بالأرقام واطلب جلسة تقييم. إن كان المشكل ماديًا فجهّز مقارنة بالسوق، وإن كان معنويًا فاطلب ملاحظات محددة.",
      community: "الدعم: حدد شخصًا واحدًا موثوقًا تتحدث معه كل أسبوع. وإن كان الخلاف مع شخص بعينه، فاطلب جلسة منظمة بحضور طرف ثالث.",
      fairness: "العدالة: وثّق الوقائع بتواريخها دون أحكام، وارفعها عبر القناة الرسمية إن تكررت.",
      values: "القيم: حدد الجزء من عملك المتسق مع قيمك وزد وقته. وإن كان التعارض مع المؤسسة نفسها فهذا قرار طويل المدى يحتاج خطة، لا قرارًا تحت الإنهاك.",
    };
    const top = drivers.filter((d) => d.score >= 60).slice(0, 3);
    const items = top.map((d) => WORK_REC[d.id]);
    if (recovery !== null && recovery >= 50) items.push("الانفصال عن العمل: ضع وقت إغلاق ثابتًا: اكتب مهام الغد ثم اخرج من العمل ذهنيًا، وخذ يومي راحة حقيقيين بلا عمل كل أسبوع.");
    if (items.length === 0) items.push("لم يظهر عامل عمل واحد مرتفع بوضوح. جرّب أن تسأل نفسك أي لحظة في الأسبوع تستنزفك أكثر ثم عدّلها هي أولًا.");
    groups.push({ id: "work", ar: "في العمل", en: "At work", items });
  }

  const BODY_REC: Record<string, (st: number) => string> = {
    sleep: () => `النوم: ثبّت موعد الاستيقاظ طوال الأسبوع بفارق أقل من ساعة، ودع موعد النوم يلحق به. الهدف 7 ساعات فأكثر. أوقف الكافيين بعد الرابعة، وأبعد الشاشة عن السرير نصف ساعة.${(r["s4"] ?? 0) >= 1 && (r["s5"] ?? 0) >= 1 ? " الشخير العالي مع النعاس النهاري قد يعني انقطاع نفس أثناء النوم، وهو يسبب إرهاقًا يشبه الاحتراق تمامًا. اذكره للطبيب فقد تحتاج دراسة نوم." : ""}`,
    move: () => `الحركة: ابدأ بمشي سريع 10 دقائق بعد الغداء وزدها 5 دقائق كل أسبوع حتى تصل إلى 150 دقيقة، مع تمارين قوة يومين أسبوعيًا (توصية منظمة الصحة العالمية). وقم كل ساعة دقيقتين إن جلست طويلًا. الدراسات تشير إلى أن النشاط قد يخفف الإنهاك، لكن الأدلة ما زالت محدودة، وهو لا يعوّض عن علاج أسباب العمل.`,
    sun: () => `الضوء والشمس: اقضِ 15 إلى 30 دقيقة في ضوء النهار في أول اليوم أو قبل الغروب. ضوء الصباح ينظّم ساعة النوم. في صيف الرياض تجنب ما بين 11 صباحًا و3 عصرًا بسبب الحرارة، واستخدم واقي شمس وقبعة إن طال التعرض. ${(r["u3"] ?? 0) === 2 ? "لم تفحص فيتامين د: اطلبه مع تحاليل الدم، فنقصه شائع في السعودية رغم الشمس، ولا تتناول جرعات عالية دون إشراف طبي." : "مستوى فيتامين د لا يُعرف إلا بتحليل، فلا تتناول جرعات عالية دون إشراف طبي."}`,
    body: () => bmi !== null && bmi >= 25 ? `الوزن: مؤشر كتلة الجسم عندك ${bmi}، وهو أعلى من 25. زيادة الوزن قد ترفع الإرهاق وتزيد احتمال اضطراب النوم والشخير. المؤشر تقريبي ولا يفرّق بين الدهون والعضل، فاقرنه بقياس محيط الخصر وناقشه مع الطبيب. الأفضل نزول تدريجي مبني على النوم الكافي والمشي وتقليل المشروبات المحلاة، وليس حمية قاسية وأنت مرهق.` : bmi !== null && bmi < 18.5 ? `الوزن: مؤشر كتلة الجسم ${bmi} دون 18.5. نقص الوزن مع التعب يستحق فحصًا طبيًا.` : `الوزن: إن تغيّر وزنك دون قصد خلال 3 أشهر فاذكر ذلك للطبيب، فهو من الأسباب التي تُفحص قبل أي تفسير نفسي.`,
    habits: () => `الغذاء والمنبهات: خفّض الكافيين تدريجيًا بنحو ربع الكمية كل بضعة أيام، وتجنب مشروبات الطاقة (حتى 400 ملغ يوميًا، أي نحو 4 أكواب قهوة، حد آمن لمعظم البالغين). ثبّت وجبتين أساسيتين بموعد ثابت ولو بسيطتين، وزد الخضار والفاكهة. والتدخين والفيب يضعفان النوم والطاقة، فاسأل عن برنامج إقلاع.`,
    medical: () => `الصحة العامة: اطلب من الطبيب فحصًا يشمل صورة الدم الكاملة والحديد والفيريتين وهرمون الغدة الدرقية TSH وفيتامين د والسكر التراكمي. هذه أسباب شائعة للتعب وتُعالج. ناقش الأمر مع الطبيب بدل تجربة المكملات وحدك.${flagsHit ? " وما اخترته من علامات التحذير يستدعي زيارة الطبيب قريبًا، لا بعد أسابيع." : ""}`,
  };
  const bodyItems = domains.filter((d) => d.st >= 1).sort((x, y) => y.st - x.st).slice(0, 5).map((d) => BODY_REC[d.id](d.st));
  if (bodyItems.length) groups.push({ id: "body", ar: "للجسد", en: "For the body", items: bodyItems });
  else groups.push({ id: "body", ar: "للجسد", en: "For the body", items: ["عاداتك الجسدية في المجمل جيدة. استمر عليها، فهي أهم حماية من تراكم الإنهاك."] });

  const mind: string[] = [];
  if (phq >= 10 || gad >= 10) mind.push("درجتك في المزاج أو القلق في المستوى الذي يوصي معه واضعو المقياسين بتقييم مهني. هذا ليس تشخيصًا، لكنه سبب كافٍ لموعد مع طبيب أو أخصائي.");
  if (stressCount >= 2) mind.push(`اخترت ${stressCount} ضغوطًا من خارج العمل. حين تتراكم الضغوط من الجهتين لا يعود العمل وحده تفسيرًا. اكتب ما يمكن تغييره منها وما لا يمكن، وابدأ بالأول.`);
  if (a.support === 2) mind.push("لا تجد من تتحدث معه. هذا وحده عامل خطر، فاختر هذا الأسبوع شخصًا واحدًا وأخبره بما تمر به.");
  if (mind.length) groups.push({ id: "mind", ar: "للمزاج والدعم", en: "Mood and support", items: mind });

  groups.push({
    id: "help", ar: "متى تطلب مساعدة مختصة", en: "When to get professional help",
    items: [
      "إذا استمرت الأعراض أكثر من أسبوعين وأثرت على عملك أو علاقاتك أو نومك.",
      "إذا ظهرت أفكار بإيذاء النفس أو بأن الحياة بلا فائدة. اطلب مساعدة فورية، ولا تنتظر.",
      "إذا ظهرت علامات جسدية مقلقة مثل نقص وزن غير مبرر أو ألم صدر أو إغماء.",
      "إذا لم يتحسن حالك بعد 4 أسابيع من التعديلات رغم التزامك بها.",
    ],
  });

  const complete = personal !== null && (!hasWork || work !== null) && SLEEP.every((i) => r[i.id] !== undefined);
  return {
    personal, work, client, dist, eff, cog, phq, gad, item9, phqCore, criteria, domains, physIndex, bmi, drivers, recovery, stressCount,
    outcome, tone: OUTCOMES[outcome].tone, reasons, groups,
    safety: item9 > 0, doctor: flagsHit || physRisk >= 2 || (a.away === 2 && personalHigh), redFlag: flagsHit, complete,
  };
}

/** Which sections apply for these context answers (used by the form and by tests). */
export function applicableSections(a: Answers): string[] {
  const hasWork = a.work === 0 || a.work === 1;
  const s = ["intro", "cbiP"];
  if (hasWork) s.push("cbiW");
  if (hasWork && a.clients) s.push("cbiC");
  s.push("pattern");
  if (hasWork) s.push("drivers");
  s.push("time", "phq", "gad", "sleep", "move", "sun", "body", "habits", "health", "life");
  return s;
}
export const ALL_CBI = { CBI_P, CBI_W, CBI_C };
