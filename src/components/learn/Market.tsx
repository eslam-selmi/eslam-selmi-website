import { useMemo, useState } from "react";
import { Coins, Lock, Unlock, ArrowLeft } from "lucide-react";
import { GameShell, Loop, Debrief } from "./ui";
import type { Mistake, MLevel } from "./debrief";

export type Kind = "key" | "hint" | "noise";
export type Q = { t: string; cost: 1 | 2; a: string; k: Kind };
export type Src = "perf" | "logs" | "tools" | "incent" | "proc";
export type Case = {
  id: string;
  title: string;
  complaint: string;
  want: string;
  cause: Src;
  story: string;
  q: Record<Src, Q[]>;
};
export const SRC: Record<Src, { n: string; d: string; fix: string }> = {
  perf: {
    n: "الأداء والمهارة",
    d: "اختبارات، تقييمات، ملاحظات",
    fix: "برنامج تدريبي مصمم على الفجوة المحددة",
  },
  logs: {
    n: "السجلات والبيانات",
    d: "أرقام الشكاوى والطلبات والوقت",
    fix: "جمع بيانات أدق قبل أي قرار",
  },
  tools: { n: "أدوات العمل", d: "الأنظمة والمعدات والمعلومات", fix: "إصلاح أو استبدال الأداة" },
  incent: { n: "الحوافز", d: "المكافأة والتقدير والعدالة", fix: "تعديل نظام الحوافز والتقدير" },
  proc: {
    n: "الإجراءات",
    d: "الخطوات والصلاحيات والموافقات",
    fix: "تبسيط الإجراء وتفويض الصلاحية",
  },
};
export const CASES: Case[] = [
  {
    id: "c1",
    title: "خدمة العملاء",
    complaint: "موظفونا ضعفاء في خدمة العملاء، والشكاوى تزيد. نريد دورة لمهارات التواصل.",
    want: "دورة",
    cause: "proc",
    story:
      "الموظفون مهرة ومحترمون، لكن حل أي حالة يمر بسبع خطوات وثلاث توقيعات، والمدير يوقع مرة واحدة أسبوعيا. لا يحتاج الموظف دورة، يحتاج صلاحية.",
    q: {
      perf: [
        {
          t: "كيف أداء الموظفين في اختبار مهارات التواصل؟",
          cost: 1,
          k: "noise",
          a: "متوسط 86% في آخر تقييم، فوق المستهدف 80%.",
        },
        {
          t: "ماذا يقول العملاء عن أسلوب الموظفين؟",
          cost: 2,
          k: "noise",
          a: "رضا العملاء عن الأسلوب 4.5 من 5. الشكاوى لا تتحدث عن الأدب.",
        },
      ],
      logs: [
        {
          t: "ما الشكوى الأكثر تكرارا؟",
          cost: 1,
          k: "hint",
          a: "62% من الشكاوى: «تأخر حل المشكلة». متوسط الحل 9 أيام.",
        },
        {
          t: "كم طلبا يصل شهريا؟",
          cost: 2,
          k: "noise",
          a: "نحو 1200 طلب شهريا، رقم ثابت منذ سنة.",
        },
      ],
      tools: [
        {
          t: "هل نظام الطلبات يعمل جيدا؟",
          cost: 1,
          k: "noise",
          a: "التوافر 99.2%، ولا شكاوى من الموظفين.",
        },
        {
          t: "هل أمام الموظف كل المعلومات؟",
          cost: 2,
          k: "noise",
          a: "نعم، شاشة واحدة فيها سجل العميل كاملا.",
        },
      ],
      incent: [
        {
          t: "كيف يقيَّم الموظف؟",
          cost: 1,
          k: "noise",
          a: "بعدد المكالمات ورضا العميل، وحافز ربع سنوي.",
        },
        { t: "هل الموظفون متحمسون؟", cost: 2, k: "noise", a: "استبيان الحماس 78%، فوق المتوسط." },
      ],
      proc: [
        {
          t: "ما خطوات استرجاع المبلغ للعميل؟",
          cost: 1,
          k: "key",
          a: "سبع خطوات وثلاثة توقيعات. الموظف لا يملك صلاحية إنهاء أي حالة وحده.",
        },
        {
          t: "ماذا يحدث لطلب لم يوقعه المدير؟",
          cost: 2,
          k: "key",
          a: "ينتظر في الطابور. متوسط الانتظار 6 أيام لأن المدير يوقع مرة في الأسبوع.",
        },
      ],
    },
  },
  {
    id: "c2",
    title: "المبيعات بعد المنتج الجديد",
    complaint:
      "انخفضت المبيعات 25% بعد إطلاق المنتج الجديد. البائعون لا يعرفونه جيدا، نريد تدريبا على المنتج.",
    want: "تدريب على المنتج",
    cause: "tools",
    story:
      "نظام عروض الأسعار الجديد بطيء ويتوقف، وقائمة الأسعار فيه قديمة. البائعون يعيدون الإصدار يدويا فيرسلون عروضا أقل. المعرفة بالمنتج مقبولة.",
    q: {
      perf: [
        {
          t: "ما نتيجة اختبار معرفة المنتج الجديد؟",
          cost: 1,
          k: "noise",
          a: "71%، قريب من المستهدف 80%.",
        },
        {
          t: "هل أفضل البائعين قبل الإطلاق ما زالوا الأفضل؟",
          cost: 2,
          k: "hint",
          a: "نعم. الترتيب تقريبا لم يتغير، والجميع تراجع بنسبة متقاربة.",
        },
      ],
      logs: [
        {
          t: "متى بدأ الانخفاض بالضبط؟",
          cost: 1,
          k: "hint",
          a: "في اليوم الذي حُدّث فيه نظام عروض الأسعار، قبل الإطلاق بأسبوع.",
        },
        {
          t: "كم عرضا أُرسل، وكم أُغلق؟",
          cost: 2,
          k: "hint",
          a: "العروض المرسلة نزلت 40%، ونسبة الإغلاق ثابتة 31%.",
        },
      ],
      tools: [
        {
          t: "كيف يعمل نظام عروض الأسعار الجديد؟",
          cost: 1,
          k: "key",
          a: "إصدار العرض يأخذ 25 دقيقة بدل 4، ويتوقف أحيانا. بعض البائعين عادوا للإرسال اليدوي.",
        },
        {
          t: "هل يرى البائع الأسعار الحالية؟",
          cost: 2,
          k: "key",
          a: "قائمة الأسعار في النظام قديمة، ويصححها البائعون يدويا قبل كل عرض.",
        },
      ],
      incent: [
        { t: "هل تغيرت العمولة؟", cost: 1, k: "noise", a: "لا، النسبة نفسها 3%." },
        { t: "هل يشعر البائعون بالعدالة؟", cost: 2, k: "noise", a: "الرضا عن العمولة 74%." },
      ],
      proc: [
        { t: "هل تغيرت خطوات البيع؟", cost: 1, k: "noise", a: "لا، نفس الخطوات الخمس." },
        { t: "هل العرض يحتاج موافقة؟", cost: 2, k: "noise", a: "فوق 50 ألفا فقط، كما كان دائما." },
      ],
    },
  },
  {
    id: "c3",
    title: "سلامة الرافعات الشوكية",
    complaint: "حوادث الرافعة زادت ثلاثة أضعاف. العمال مهملون، نريد عقوبات وحوافز للالتزام.",
    want: "عقوبات وحوافز",
    cause: "perf",
    story:
      "معظم الحوادث لعمال انضموا في آخر خمسة أشهر ولم يحضروا برنامج تشغيل الرافعة لأن الدورة كانت تتأجل. هنا فعلا فجوة مهارة، وهذه المرة التدريب هو الحل.",
    q: {
      perf: [
        {
          t: "ما أداء العمال في اختبار تشغيل الرافعة؟",
          cost: 1,
          k: "key",
          a: "الجدد (أقل من 6 أشهر) 48%، والقدامى 91%.",
        },
        {
          t: "من يتورط في الحوادث؟",
          cost: 2,
          k: "key",
          a: "14 من 17 حادثا لعمال انضموا قبل أقل من 5 أشهر، ولم يحضروا التدريب.",
        },
      ],
      logs: [
        {
          t: "متى تقع الحوادث؟",
          cost: 1,
          k: "hint",
          a: "في أسابيع التعيين الأولى وعند نقل الأحمال الثقيلة.",
        },
        { t: "هل هناك مخالفات إجراءات مسجلة؟", cost: 2, k: "noise", a: "مخالفتان فقط في السنة." },
      ],
      tools: [
        { t: "ما حالة الرافعات؟", cost: 1, k: "noise", a: "فُحصت الشهر الماضي وكلها سليمة." },
        {
          t: "هل التنبيهات تعمل؟",
          cost: 2,
          k: "noise",
          a: "نعم، أجهزة التنبيه تعمل في كل الرافعات.",
        },
      ],
      incent: [
        {
          t: "هل يوجد حافز للالتزام اليوم؟",
          cost: 1,
          k: "noise",
          a: "نعم، مكافأة ربع سنوية للقسم الخالي من الحوادث.",
        },
        { t: "ماذا يقول العمال عن ضغط الإنتاج؟", cost: 2, k: "noise", a: "ضغط متوسط ومقبول." },
      ],
      proc: [
        {
          t: "هل إجراء السلامة مكتوب؟",
          cost: 1,
          k: "noise",
          a: "نعم، دليل من 3 صفحات معلق في كل ممر.",
        },
        {
          t: "هل يطبقه الجميع؟",
          cost: 2,
          k: "hint",
          a: "القدامى نعم. الجدد لا يعرفونه لأن أحدا لم يشرحه لهم.",
        },
      ],
    },
  },
];
export const MEASURE: MLevel[] = [
  {
    name: "",
    ask: "ماذا ستسأل بعد الجلسة مباشرة؟",
    opts: [
      { t: "عدد من ضحكوا أثناء اللعب", good: false, note: "يقيس المتعة لا الفائدة." },
      {
        t: "استبيان قصير: هل غيرت اللعبة طريقة سؤالك قبل أي توصية؟",
        good: true,
        note: "يسأل عن الأثر المتوقع لا عن الإعجاب فقط.",
      },
      { t: "عدد الحضور", good: false, note: "الحضور لا يقول شيئا عن الفهم." },
    ],
  },
  {
    name: "",
    ask: "كيف تعرف أنهم تعلموا؟",
    opts: [
      {
        t: "نقاطهم داخل اللعبة",
        good: false,
        note: "تقيس الأداء داخل اللعبة فقط، ولا تثبت أنه ينتقل خارجها.",
      },
      { t: "رأيهم في الحالات", good: false, note: "رأي لا قياس." },
      {
        t: "حالة جديدة قبل اللعبة وبعدها: هل يبدأ بالسبب أم بالدورة؟",
        good: true,
        note: "مقارنة قبل وبعد على القرار نفسه.",
      },
    ],
  },
  {
    name: "",
    ask: "كيف تعرف أنهم يطبقون في عملهم؟",
    opts: [
      {
        t: "بعد 30 يوما: كم طلب تدريب أرفق صاحبه سؤال السبب الجذري؟",
        good: true,
        note: "سلوك يمكن عده في عمل حقيقي.",
      },
      { t: "قولهم إنهم سيطبقون", good: false, note: "نية لا سلوك." },
      { t: "عدد الحاضرين في جلسة المتابعة", good: false, note: "حضور لا تطبيق." },
    ],
  },
  {
    name: "",
    ask: "أي مؤشر عمل ستتابعه؟",
    opts: [
      { t: "عدد الدورات المنفذة", good: false, note: "يقيس النشاط لا النتيجة." },
      { t: "رضا المتدربين عن الدورات", good: false, note: "هذا المستوى الأول من جديد." },
      {
        t: "نسبة طلبات التدريب التي تبين أن سببها ليس مهارة، وما وُفر منها",
        good: true,
        note: "مؤشر عمل واحد يرتبط بالقرار الذي تدربت عليه.",
      },
    ],
  },
];
export const ORDER: Src[] = ["perf", "logs", "tools", "incent", "proc"];
export const TOKENS = 10;

export type CaseRes = {
  id: string;
  asked: string[];
  spent: number;
  noise: number;
  picked: Src;
  rec: Src;
  correct: boolean;
  score: number;
  firstSrc: Src;
};

export const mkMistakes = (res: CaseRes[]): Mistake[] => {
  const n = res.length;
  const wrongFirst = res.filter((r, i) => r.firstSrc !== CASES[i].cause).length;
  const noise = res.reduce((a, r) => a + r.noise, 0);
  const rushed = res.filter((r) => r.asked.length <= 1).length;
  const wrongRec = res.filter((r, i) => r.correct && r.rec !== CASES[i].cause).length;
  const allSkill = res.filter((r) => r.picked === "perf").length;
  return [
    {
      id: "assume",
      title: "افتراض السبب قبل السؤال",
      hit: wrongFirst > 0,
      evidence:
        wrongFirst > 0
          ? `سؤالك الأول كان عن غير السبب الحقيقي في ${wrongFirst} من ${n} حالات.`
          : "بدأت بالمصدر الصحيح في كل حالة.",
      fix: "اكتب المشكلة برقم حالي واجمع بيانات الوضع قبل أن تختار النوع (خطة الثلاثين يوما، الأيام 1 إلى 3).",
      ref: "ص 37",
    },
    {
      id: "noise",
      title: "إنفاق الجهد على ما لا يغير القرار",
      hit: noise > 0,
      evidence:
        noise > 0
          ? `${noise} أسئلة لم تغير قرارك، كلفتك ${2 * noise} نقطة.`
          : "كل أسئلتك أثرت في قرارك.",
      fix: "قبل كل سؤال اسأل نفسك: أي جواب سيغير قراري؟ وإلا فلا تسأل.",
      ref: "قاعدة اللعبة 1",
    },
    {
      id: "rush",
      title: "قرار متعجل بسؤال واحد أو بلا أسئلة",
      hit: rushed > 0,
      evidence:
        rushed > 0
          ? `في ${rushed} حالات قررت بعد سؤال واحد أو أقل.`
          : "سألت أكثر من سؤال قبل كل حكم.",
      fix: "خصص وقتا للتحقق قبل الحكم. الدليل يجعل المراجعة بقدر اللعب لأن التسرع يتكرر.",
      ref: "ص 14",
    },
    {
      id: "rec",
      title: "توصية لا تعالج السبب",
      hit: wrongRec > 0,
      evidence:
        wrongRec > 0
          ? `عرفت السبب في ${wrongRec} حالات لكن توصيتك لم تعالجه.`
          : "توصياتك عالجت الأسباب التي حددتها.",
      fix: "اربط التوصية بالسبب الجذري مباشرة. التدريب ليس حلا لكل مشكلة.",
      ref: "الجزء 4 · خريطة القرار",
    },
    {
      id: "skill",
      title: "اعتبار المهارة سببا في كل حالة",
      hit: allSkill >= 2,
      evidence:
        allSkill >= 2
          ? `اخترت «الأداء والمهارة» سببا في ${allSkill} من ${n} حالات.`
          : "لم تحصر الأسباب في المهارة.",
      fix: "اسأل: هل المشكلة في الحافز أم في المهارة؟ كثير من الحالات سببها الأدوات أو الإجراءات.",
      ref: "ص 32",
    },
  ];
};

export default function Market() {
  const [ci, setCi] = useState(-1);
  const [asked, setAsked] = useState<string[]>([]);
  const [pick, setPick] = useState<Src | null>(null);
  const [rec, setRec] = useState<Src | null>(null);
  const [rev, setRev] = useState(false);
  const [res, setRes] = useState<CaseRes[]>([]);
  const [flash, setFlash] = useState<string>("");
  const [log, setLog] = useState<{ src: Src; q: Q; id: string }[]>([]);
  const c = CASES[ci];
  const spent = useMemo(() => log.reduce((s, x) => s + x.q.cost, 0), [log]);
  const left = TOKENS - spent;
  const reset = () => {
    setCi(-1);
    setAsked([]);
    setPick(null);
    setRec(null);
    setRev(false);
    setRes([]);
    setLog([]);
    setFlash("");
  };
  const ask = (src: Src, q: Q, qi: number) => {
    const id = `${src}${qi}`;
    if (asked.includes(id) || q.cost > left) {
      if (q.cost > left) setFlash("عملاتك لا تكفي لهذا السؤال. قرر بما معك.");
      return;
    }
    setAsked([...asked, id]);
    setLog([...log, { src, q, id }]);
    setFlash("");
  };
  const submit = () => {
    if (!pick || !rec) return;
    const noise = log.filter((x) => x.q.k === "noise").length;
    const correct = pick === c.cause;
    const score = Math.max(0, (correct ? 10 : 0) + (correct ? left : 0) - 2 * noise);
    setRes([
      ...res,
      {
        id: c.id,
        asked: log.map((x) => x.id),
        spent,
        noise,
        picked: pick,
        rec,
        correct,
        score,
        firstSrc: log[0]?.src ?? "perf",
      },
    ]);
    setRev(true);
  };
  const next = () => {
    setCi(ci + 1);
    setAsked([]);
    setLog([]);
    setPick(null);
    setRec(null);
    setRev(false);
    setFlash("");
  };
  const finished = ci >= CASES.length - 1 && rev;
  const total = res.reduce((s, r) => s + r.score, 0);
  const last = res[res.length - 1];

  const evidence = useMemo(() => {
    if (!finished) return [] as string[][];
    const wrongFirst = res.filter((r, i) => r.firstSrc !== CASES[i].cause).length;
    const allSkill = res.filter((r) => r.picked === "perf").length;
    return [
      [
        `سألت ${res.reduce((s, r) => s + r.asked.length, 0)} سؤالا في ${res.length} حالات، وأنفقت ${res.reduce((s, r) => s + r.spent, 0)} عملة من ${TOKENS * res.length}.`,
        `اخترت «المهارة» سببا في ${allSkill} من ${res.length} حالات.`,
      ],
      [
        `سؤالك الأول كان عن غير السبب الحقيقي في ${wrongFirst} من ${res.length} حالات.`,
        `أسئلة لم تغير قرارك (خصم 2 لكل منها): ${res.reduce((s, r) => s + r.noise, 0)}.`,
      ],
      [
        `السبب الصحيح في ${res.filter((r) => r.correct).length} من ${res.length}.`,
        `المجموع ${total} نقطة.`,
      ],
      [],
    ];
  }, [finished, res, total]);

  if (ci < 0) {
    return (
      <GameShell
        n="1"
        title="سوق المعلومات"
        tag="تعلم قائم على الألعاب · 3 حالات · 15 دقيقة تقريبا"
        goal="أن تطرح أسئلة تكشف السبب الجذري قبل أن توصي بدورة تدريبية."
        rules={[
          "لكل حالة 10 عملات. السؤال يكلف عملة أو عملتين ويكشف معلومة من «بنك المعلومات».",
          "لا تفتح بطاقة السبب الجذري قبل أن تسلم حكمك.",
          "النقاط: 10 للسبب الصحيح، +1 لكل عملة متبقية، ناقص 2 لكل سؤال لم يؤثر في قرارك.",
        ]}
        guideRefs={[
          "هدف تعلم مكتوب كفعل يمكن ملاحظته",
          "ثلاث قواعد فقط وبطاقة قواعد",
          "حلقة اللعب: هدف، قرار، نتيجة، تعديل",
          "تدرج الصعوبة عبر ثلاث حالات",
          "مراجعة بأربع محطات وتعهد مكتوب",
          "قائمة الأخطاء الشائعة: لعبة بلا هدف، مراجعة مختصرة",
        ]}
        onRestart={reset}
      >
        <div className="glass rounded-3xl p-6 sm:p-8">
          <h2 className="display text-3xl">مديرك وصلته شكوى. وأنت مطلوب منك توصية.</h2>
          <p className="mt-3 max-w-2xl text-white/75">
            ستصلك ثلاث حالات. كل حالة تبدأ بجملة من مدير يطلب شيئا محددا. قبل أن تعطيه ما طلب، اشترِ
            المعلومات التي تثبت أن طلبه في محله، أو تنفيه.
          </p>
          <div className="mt-6">
            <Loop />
          </div>
          <button className="btn btn-accent mt-8" onClick={() => setCi(0)}>
            ابدأ الحالة الأولى
            <ArrowLeft className="size-4" />
          </button>
        </div>
      </GameShell>
    );
  }

  return (
    <GameShell
      n="1"
      title="سوق المعلومات"
      tag={`الحالة ${ci + 1} من ${CASES.length} · ${c.title}`}
      goal="أن تطرح أسئلة تكشف السبب الجذري قبل أن توصي بدورة تدريبية."
      rules={[
        "لكل حالة 10 عملات. السؤال يكلف عملة أو عملتين.",
        "لا تفتح بطاقة السبب قبل أن تسلم حكمك.",
        "النقاط: 10 للسبب، +1 لكل عملة متبقية، −2 لكل سؤال لم يؤثر.",
      ]}
      guideRefs={[
        "هدف تعلم مكتوب كفعل يمكن ملاحظته",
        "ثلاث قواعد فقط وبطاقة قواعد",
        "حلقة اللعب: هدف، قرار، نتيجة، تعديل",
        "تدرج الصعوبة عبر ثلاث حالات",
        "مراجعة بأربع محطات وتعهد مكتوب",
        "قائمة الأخطاء الشائعة",
      ]}
      onRestart={reset}
      compact
    >
      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <aside className="space-y-4">
          <div className="glass rounded-3xl p-5">
            <div className="text-xs font-bold text-accent">شكوى المدير</div>
            <p className="display mt-2 text-xl leading-relaxed">«{c.complaint}»</p>
            <div className="mt-3 text-sm text-white/60">
              المطلوب منك: توصية. المدير يريد: <b className="text-white">{c.want}</b>
            </div>
          </div>
          <div className="glass rounded-3xl p-5">
            <div className="flex items-center justify-between text-sm font-bold">
              <span className="flex items-center gap-1.5">
                <Coins className="size-4 text-accent" />
                عملاتك
              </span>
              <span className="tabular-nums">
                {left} / {TOKENS}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {Array.from({ length: TOKENS }).map((_, i) => (
                <span
                  key={i}
                  className={`size-6 rounded-full transition-all ${i < left ? "bg-accent" : "bg-white/10 scale-75"}`}
                />
              ))}
            </div>
            {flash && (
              <div className="mt-3 rounded-xl bg-warn/15 p-2 text-xs text-warn">{flash}</div>
            )}
          </div>
          <div className="glass rounded-3xl p-5">
            <div className="text-sm font-bold">
              {rev ? (
                <span className="flex items-center gap-1.5 text-accent">
                  <Unlock className="size-4" />
                  بطاقة السبب الجذري
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <Lock className="size-4" />
                  بطاقة السبب الجذري مغلقة
                </span>
              )}
            </div>
            {rev && (
              <div className="pop mt-3 text-sm">
                <b className="text-accent">{SRC[c.cause].n}.</b> {c.story}
              </div>
            )}
          </div>
        </aside>
        <div className="space-y-5">
          {!rev && (
            <div className="glass rounded-3xl p-5">
              <div className="text-sm font-bold">
                بنك المعلومات{" "}
                <span className="font-normal text-white/50">· اضغط سؤالا لتشتري إجابته</span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {ORDER.map((s) => (
                  <div key={s} className="rounded-2xl bg-white/5 p-3">
                    <div className="font-bold">{SRC[s].n}</div>
                    <div className="mb-2 text-xs text-white/50">{SRC[s].d}</div>
                    {c.q[s].map((q, qi) => {
                      const id = `${s}${qi}`;
                      const done = asked.includes(id);
                      return (
                        <button
                          key={id}
                          disabled={done}
                          onClick={() => ask(s, q, qi)}
                          className={`mb-1.5 flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-right text-sm transition ${done ? "bg-white/5 text-white/30" : "bg-white/10 hover:bg-accent hover:text-[var(--navy-deep)]"}`}
                        >
                          <span>{q.t}</span>
                          <span className="shrink-0 rounded-full bg-black/25 px-2 text-xs tabular-nums">
                            {q.cost}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="glass rounded-3xl p-5">
            <div className="text-sm font-bold">
              لوحة الأدلة <span className="font-normal text-white/50">· {log.length} إجابة</span>
            </div>
            {log.length === 0 && (
              <p className="mt-2 text-sm text-white/50">
                لم تشترِ أي معلومة بعد. التخمين مغامرة، والأسئلة لها ثمن.
              </p>
            )}
            <ul className="mt-2 space-y-2">
              {log.map((x, i) => (
                <li key={i} className="pop rounded-2xl bg-white/5 p-3 text-sm">
                  <div className="flex items-center justify-between text-xs text-white/50">
                    <span>{SRC[x.src].n}</span>
                    {rev && (
                      <span
                        className={
                          x.q.k === "key"
                            ? "text-accent"
                            : x.q.k === "hint"
                              ? "text-warn"
                              : "text-bad"
                        }
                      >
                        {x.q.k === "key"
                          ? "كشف السبب"
                          : x.q.k === "hint"
                            ? "تلميح مفيد"
                            : "لم يغير القرار (−2)"}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-white/70">{x.q.t}</div>
                  <div className="mt-1 font-semibold">{x.q.a}</div>
                </li>
              ))}
            </ul>
          </div>
          {!rev ? (
            <div className="glass rounded-3xl p-5">
              <div className="text-sm font-bold">حكمك: ما السبب الجذري؟</div>
              <div className="mt-3 grid gap-2 sm:grid-cols-5">
                {ORDER.map((s) => (
                  <button
                    key={s}
                    onClick={() => setPick(s)}
                    className={`rounded-xl px-2 py-3 text-sm font-bold transition ${pick === s ? "bg-accent text-[var(--navy-deep)]" : "bg-white/10 hover:bg-white/15"}`}
                  >
                    {SRC[s].n}
                  </button>
                ))}
              </div>
              <div className="mt-4 text-sm font-bold">وتوصيتك للمدير</div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {ORDER.map((s) => (
                  <button
                    key={s}
                    onClick={() => setRec(s)}
                    className={`rounded-xl px-3 py-2 text-right text-sm transition ${rec === s ? "bg-accent text-[var(--navy-deep)] font-bold" : "bg-white/10 hover:bg-white/15"}`}
                  >
                    {SRC[s].fix}
                  </button>
                ))}
              </div>
              <button
                className="btn btn-accent mt-5"
                disabled={!pick || !rec || log.length === 0}
                onClick={submit}
              >
                سلّم الحكم
              </button>
              {log.length === 0 && (
                <span className="mr-3 text-xs text-white/50">اشترِ سؤالا واحدا على الأقل.</span>
              )}
            </div>
          ) : (
            last && (
              <div className="glass rounded-3xl p-5 pop">
                <div className={`text-2xl display ${last.correct ? "text-accent" : "text-bad"}`}>
                  {last.correct ? "حكم صحيح" : "حكم غير صحيح"} · {last.score} نقطة
                </div>
                <div className="mt-2 text-sm text-white/75">
                  {last.correct
                    ? `10 للسبب، +${left} عملات متبقية`
                    : "لا نقاط للسبب ولا للعملات المتبقية"}
                  ، −{2 * last.noise} لـ {last.noise} سؤال لم يغير القرار.
                </div>
                {!last.correct && (
                  <div className="mt-3 rounded-2xl bg-bad/10 p-3 text-sm">
                    اخترت «{SRC[last.picked].n}». السبب الحقيقي كان «{SRC[c.cause].n}».{" "}
                    {last.firstSrc !== c.cause && (
                      <>سؤالك الأول كان عن «{SRC[last.firstSrc].n}»: افترضت قبل أن تسأل.</>
                    )}
                  </div>
                )}
                {last.correct && last.rec !== c.cause && (
                  <div className="mt-3 rounded-2xl bg-warn/10 p-3 text-sm">
                    حددت السبب صح، لكن توصيتك («{SRC[last.rec].fix}») لا تعالجه. الحل هنا:{" "}
                    {SRC[c.cause].fix}.
                  </div>
                )}
                {last.correct && last.rec === c.cause && (
                  <div className="mt-3 rounded-2xl bg-accent/10 p-3 text-sm">
                    توصيتك تعالج السبب نفسه. المدير طلب «{c.want}»، وأنت وفرت عليه تكلفة حل لا يحل
                    شيئا.
                  </div>
                )}
                {!finished && (
                  <button className="btn btn-accent mt-4" onClick={next}>
                    الحالة التالية
                    <ArrowLeft className="size-4" />
                  </button>
                )}
              </div>
            )
          )}
          {finished && (
            <>
              <div className="glass rounded-3xl p-5 pop">
                <div className="display text-3xl">نتيجتك: {total} نقطة</div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {res.map((r, i) => (
                    <div key={r.id} className="rounded-2xl bg-white/5 p-4 text-sm">
                      <div className="text-white/50">{CASES[i].title}</div>
                      <div className={`display text-3xl ${r.correct ? "text-accent" : "text-bad"}`}>
                        {r.score}
                      </div>
                      <div className="text-white/60">
                        {r.asked.length} أسئلة · {r.spent} عملات
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-sm text-white/70">
                  لحظة التعلم: من يسأل بعد أن يقرر السبب يجمع أدلة تؤيد ظنه. الرابح هو من سأل عن
                  السبب في كل بند قبل أن يفترض.
                </p>
              </div>
              <Debrief
                id="market"
                mistakes={mkMistakes(res)}
                measure={{ levels: MEASURE, work: "الهدف: أن يسأل المتدرب عن السبب قبل أن يوصي." }}
                template={{
                  title: "بطاقة هدف التعلم",
                  ref: "القالب 1 · ص 35",
                  intro: "الهدف مكتوب كفعل يمكن ملاحظته، وكيف ستعرف، ولماذا يهم في العمل.",
                  rows: [
                    {
                      k: "بعد الجلسة سيستطيع المتدرب أن",
                      v: "يطرح أسئلة تكشف السبب الجذري قبل أن يوصي بدورة تدريبية.",
                    },
                    {
                      k: "لماذا يهم هذا في عمله",
                      v: "التوصية الخاطئة تضيع الميزانية ولا تحل المشكلة.",
                    },
                    {
                      k: "نتيجتك في اللعبة",
                      v: `${total} نقطة · السبب الصحيح في ${res.filter((r) => r.correct).length} من ${res.length} حالات.`,
                    },
                    {
                      k: "قواعد الجلسة الثلاث",
                      v: "1. لكل حالة 10 عملات.\n2. لا تفتح بطاقة السبب قبل الحكم.\n3. النقاط: 10 للسبب، +1 لكل عملة متبقية، −2 لكل سؤال لم يؤثر.",
                    },
                  ],
                }}
                bridge="اربط ما حدث في اللعبة بعملك الحقيقي."
                pledgeLabel="اكتب ثلاثة أسئلة ستطرحها على مديرك في أول طلب تدريب قادم."
                summary={
                  <p>
                    أنهيت {res.length} حالات وجمعت {total} نقطة. السؤال الذي يسبق التوصية هو الفرق
                    بين تدريب يحل المشكلة وتدريب يضيع الميزانية.
                  </p>
                }
                stations={[
                  {
                    key: "1",
                    title: "ماذا حدث؟",
                    sub: "الوقائع والمشاعر أولا، قبل التحليل.",
                    prompts: ["ما أول سؤال سألته؟ وما أكثر لحظة فاجأتك؟", "كم نقطة جمعت، ولماذا؟"],
                    evidence: evidence[0],
                  },
                  {
                    key: "2",
                    title: "لماذا حدث؟",
                    sub: "افهم استراتيجيتك.",
                    prompts: [
                      "لماذا اخترت هذه الأسئلة أولا؟ ماذا لم تعرف وقتها؟",
                      "ما الفرق بين حكمك في الحالة الصحيحة والخاطئة؟",
                    ],
                    evidence: evidence[1],
                  },
                  {
                    key: "3",
                    title: "ماذا نتعلم؟",
                    sub: "المبدأ الذي يفسر ما رأيناه.",
                    prompts: ["ما المبدأ الذي يفسر ما رأيت؟", "لو لعبت مرة ثانية ماذا ستغير؟"],
                    evidence: evidence[2],
                  },
                  {
                    key: "4",
                    title: "أين نطبقه؟",
                    sub: "من اللعبة إلى عملك.",
                    prompts: [
                      "ما موقف قادم هذا الأسبوع ستستخدم فيه ما تعلمت؟ ما أول خطوة ومتى؟",
                      "من سيذكرك؟",
                    ],
                  },
                ]}
              />
            </>
          )}
        </div>
      </div>
    </GameShell>
  );
}

export function MarketDebrief({ res }: { res: CaseRes[] }) {
  const total = res.reduce((s, r) => s + r.score, 0);
  const wrongFirst = res.filter((r, i) => r.firstSrc !== CASES[i].cause).length;
  const allSkill = res.filter((r) => r.picked === "perf").length;
  const evidence = [
    [
      `سألت ${res.reduce((s, r) => s + r.asked.length, 0)} سؤالا في ${res.length} حالات، وأنفقت ${res.reduce((s, r) => s + r.spent, 0)} عملة من ${TOKENS * res.length}.`,
      `اخترت «المهارة» سببا في ${allSkill} من ${res.length} حالات.`,
    ],
    [
      `سؤالك الأول كان عن غير السبب الحقيقي في ${wrongFirst} من ${res.length} حالات.`,
      `أسئلة لم تغير قرارك (خصم 2 لكل منها): ${res.reduce((s, r) => s + r.noise, 0)}.`,
    ],
    [
      `السبب الصحيح في ${res.filter((r) => r.correct).length} من ${res.length}.`,
      `المجموع ${total} نقطة.`,
    ],
    [],
  ];
  return (
    <Debrief
      id="market"
      mistakes={mkMistakes(res)}
      measure={{ levels: MEASURE, work: "الهدف: أن يسأل المتدرب عن السبب قبل أن يوصي." }}
      template={{
        title: "بطاقة هدف التعلم",
        ref: "القالب 1 · ص 35",
        intro: "الهدف مكتوب كفعل يمكن ملاحظته، وكيف ستعرف، ولماذا يهم في العمل.",
        rows: [
          {
            k: "بعد الجلسة سيستطيع المتدرب أن",
            v: "يطرح أسئلة تكشف السبب الجذري قبل أن يوصي بدورة تدريبية.",
          },
          { k: "لماذا يهم هذا في عمله", v: "التوصية الخاطئة تضيع الميزانية ولا تحل المشكلة." },
          {
            k: "نتيجتك في اللعبة",
            v: `${total} نقطة · السبب الصحيح في ${res.filter((r) => r.correct).length} من ${res.length} حالات.`,
          },
          {
            k: "قواعد الجلسة الثلاث",
            v: "1. لكل حالة 10 عملات.\n2. لا تفتح بطاقة السبب قبل الحكم.\n3. النقاط: 10 للسبب، +1 لكل عملة متبقية، −2 لكل سؤال لم يؤثر.",
          },
        ],
      }}
      bridge="اربط ما حدث في اللعبة بعملك الحقيقي."
      pledgeLabel="اكتب ثلاثة أسئلة ستطرحها على مديرك في أول طلب تدريب قادم."
      summary={
        <p>
          أنهيت {res.length} حالات وجمعت {total} نقطة. السؤال الذي يسبق التوصية هو الفرق بين تدريب
          يحل المشكلة وتدريب يضيع الميزانية.
        </p>
      }
      stations={[
        {
          key: "1",
          title: "ماذا حدث؟",
          sub: "الوقائع والمشاعر أولا، قبل التحليل.",
          prompts: ["ما أول سؤال سألته؟ وما أكثر لحظة فاجأتك؟", "كم نقطة جمعت، ولماذا؟"],
          evidence: evidence[0],
        },
        {
          key: "2",
          title: "لماذا حدث؟",
          sub: "افهم استراتيجيتك.",
          prompts: [
            "لماذا اخترت هذه الأسئلة أولا؟ ماذا لم تعرف وقتها؟",
            "ما الفرق بين حكمك في الحالة الصحيحة والخاطئة؟",
          ],
          evidence: evidence[1],
        },
        {
          key: "3",
          title: "ماذا نتعلم؟",
          sub: "المبدأ الذي يفسر ما رأيناه.",
          prompts: ["ما المبدأ الذي يفسر ما رأيت؟", "لو لعبت مرة ثانية ماذا ستغير؟"],
          evidence: evidence[2],
        },
        {
          key: "4",
          title: "أين نطبقه؟",
          sub: "من اللعبة إلى عملك.",
          prompts: [
            "ما موقف قادم هذا الأسبوع ستستخدم فيه ما تعلمت؟ ما أول خطوة ومتى؟",
            "من سيذكرك؟",
          ],
        },
      ]}
    />
  );
}
