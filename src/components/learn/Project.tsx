import { useMemo, useState } from "react";
import { ArrowLeft, HelpCircle, Flag, AlertOctagon } from "lucide-react";
import { GameShell, Loop, Debrief, Meter } from "./ui";
import type { Mistake, MLevel } from "./debrief";

type St = { s: number; b: number; q: number; m: number; d: number; t: number };
type D = Partial<St>;
type Opt = { t: string; sub: string; run: (st: St) => { d: D; why: string } };
type Ev = { week: number; title: string; body: string; tone: string; learn: string; opts: Opt[] };
const START: St = { s: 10, b: 10, q: 10, m: 7, d: 0, t: 5 };

const EVENTS: Ev[] = [
  { week: 1, title: "العميل يطلب ميزة جديدة", body: "بعد أسبوع من البدء، يتصل العميل: «نحتاج خاصية التقارير الشهرية قبل التسليم».", tone: "ابدأ بقرار بسيط: النطاق", learn: "النطاق هو أول مكان يتصادم فيه الوقت والتكلفة والجودة.",
    opts: [
      { t: "أقبل وأنفذها الآن", sub: "العميل راض الآن", run: () => ({ d: { s: -3, b: -2, t: 2 }, why: "الميزة تحتاج أسبوعا ونصف من الفريق وتعديلا في التصميم. العميل سعيد، لكنك دفعت من الجدول والميزانية معا." }) },
      { t: "أرفض وأشرح السبب", sub: "نطاق ثابت", run: () => ({ d: { t: -2 }, why: "لم يتغير شيء في الجدول أو الميزانية، لكن العميل شعر أنه غير مسموع. الثقة هي مؤشر مخفي: سيظهر أثرها لاحقا." }) },
      { t: "أؤجلها لإصدار لاحق باتفاق مكتوب", sub: "تفاوض", run: () => ({ d: { t: 1, b: -0.5 }, why: "أخذت وقتا قصيرا لكتابة الاتفاق، وبقي النطاق ثابتا وحافظت على الثقة. هذا ما يسميه الدليل «قرار عندما تتعارض»." }) },
    ] },
  { week: 1, title: "المطور الرئيسي مريض أسبوعين", body: "الشخص الوحيد الذي يعرف وحدة الدفع غاب. أمامك ثلاثة أسابيع وثلاثة أيام.", tone: "مورد ناقص", learn: "كل حل لنقص الموارد يرفع مؤشرا ويخفض آخر.",
    opts: [
      { t: "أستأجر متعاقدا خارجيا", sub: "ميزانية", run: () => ({ d: { b: -3, q: -1 }, why: "المتعاقد يحتاج وقتا ليفهم النظام، وجودة الكود أقل قليلا. دفعت مالا لتحمي الجدول." }) },
      { t: "أوزع العمل على الفريق", sub: "جدول", run: () => ({ d: { s: -2, m: -2 }, why: "الفريق تحمل ما ليس له، وتأخر العمل يومين، والمعنويات (مؤشر مخفي) هبطت." }) },
      { t: "أقلص نطاق وحدة الدفع", sub: "جودة", run: () => ({ d: { q: -2, t: -1 }, why: "سلمت أقل مما وُعد به. الجدول والميزانية سليمان، لكن العميل سيلاحظ النقص." }) },
    ] },
  { week: 2, title: "الجدول متأخر ثلاثة أيام", body: "تقرير نهاية الأسبوع الثاني يكشف تأخرا. عليك أن تعوضه.", tone: "ضغط الوقت", learn: "ما لا تدفعه اليوم تدفعه لاحقا بفائدة.",
    opts: [
      { t: "عمل إضافي في المساء", sub: "الفريق يتحمل", run: (st) => ({ d: { s: 2, m: st.m <= 5 ? -3 : -2 }, why: st.m <= 5 ? "الفريق كان متعبا أصلا، فخسرت معنوياتهم بأكثر مما توقعت." : "الجدول عاد قريبا من خطته، والمعنويات نزلت." }) },
      { t: "أتخطى مراجعة الكود", sub: "أسرع الآن", run: () => ({ d: { s: 3, d: 2 }, why: "كسبت ثلاثة أيام فورا. لكن المشكلات غير المراجعة تتراكم كدين تقني، وسيظهر ثمنه في الاختبار النهائي." }) },
      { t: "أضم مطورا إضافيا", sub: "ميزانية", run: () => ({ d: { b: -2, s: 1 }, why: "الوافد الجديد يحتاج تدريبا يشغل فريقك، فالمكسب في الجدول يوم واحد فقط. زيادة الأشخاص لا تعني سرعة بالضرورة." }) },
    ] },
  { week: 2, title: "الفريق يريد بناء الواجهة كاملة الآن", body: "نموذج واجهة الدفع جاهز على الورق. المطورون متحمسون ويريدون البناء الرقمي الكامل اليوم. لم يلمس أحد النموذج بعد.", tone: "قبل الإنتاج",  learn: "نموذج ورقي أولا، ثم ثلاث جولات اختبار. راقب ولا تشرح. لو اضطررت للشرح أثناء الاختبار فهذه مشكلة تصميم.",
    opts: [
      { t: "ابدأ البناء الرقمي كاملا", sub: "أسرع الآن", run: () => ({ d: { s: 1, b: -2, q: -2, d: 1 }, why: "في أول عرض داخلي اكتشفتم أن نصف الخطوات غير مفهومة. إعادة بناء أجزاء كاملة بعد صرف الجهد والميزانية." }) },
      { t: "جرّب نموذجا ورقيا مع ثلاثة مستخدمين، وراقب بلا شرح", sub: "أبطأ قليلا", run: () => ({ d: { s: -1, b: -0.5, q: 1 }, why: "أسبوعك الأول أبطأ، لكنك وجدت ثلاث مشكلات قبل أن يكلف إصلاحها شيئا." }) },
      { t: "جرّب مع مستخدم واحد، واشرح له أثناء الاختبار", sub: "اختبار سريع", run: () => ({ d: { s: -0.5, q: -1 }, why: "شرحت له كل خطوة فلم تعرف أين يتعثر فعلا. نجاح الاختبار كان وهميا." }) },
    ] },
  { week: 2, title: "اختبار المستخدمين يكشف مشكلة في الواجهة", body: "6 من 8 مستخدمين لم يجدوا زر الدفع. قبل التسليم أسبوعان.", tone: "الجودة", learn: "الجودة تُقاس بتجربة المستخدم، لا برأي الفريق.",
    opts: [
      { t: "إعادة تصميم كاملة", sub: "جودة عالية", run: () => ({ d: { s: -3, q: 2 }, why: "الواجهة الجديدة نجحت مع المستخدمين، وكلفتك ثلاثة أيام." }) },
      { t: "إصلاح جزئي: لون وموضع الزر", sub: "توازن", run: () => ({ d: { s: -1, q: 1 }, why: "حل رخيص يعالج أغلب المشكلة. اختبرته على ثلاثة مستخدمين وتحسن الوصول." }) },
      { t: "أتجاهلها", sub: "المهلة قريبة", run: () => ({ d: { q: -2, d: 1, t: -1 }, why: "وفرت الوقت وخسرت الجودة. المستخدمون الذين لا يجدون الزر لن يشتروا." }) },
    ] },
  { week: 3, title: "مورد السحابة يرفع السعر 30 بالمئة", body: "إشعار رسمي: السعر الجديد يبدأ من الشهر القادم.", tone: "مفاجأة خارجية", learn: "أحداث لا تتحكم بها: القرار الجيد يراعي الثلاثة معا.",
    opts: [
      { t: "أقبل السعر الجديد", sub: "ميزانية", run: () => ({ d: { b: -2 }, why: "ثبتت الأمور تقنيا، وخسرت من الميزانية." }) },
      { t: "أنقل الخدمة إلى مورد آخر", sub: "مخاطرة", run: (st) => ({ d: { s: -3, q: st.d >= 2 ? -3 : -1 }, why: st.d >= 2 ? "الانتقال كشف أخطاء كثيرة غير مراجعة سابقا: الدين التقني ظهر هنا مرة أخرى." : "النقل أخذ ثلاثة أيام وأربك الاختبارات قليلا." }) },
      { t: "أخفض الاستخدام وأؤجل ميزات ثقيلة", sub: "تسوية", run: () => ({ d: { q: -1, s: -1, b: -1 }, why: "خسرت قليلا في كل شيء ولم تخسر كثيرا في شيء." }) },
    ] },
  { week: 3, title: "العميل يغير أولوياته من جديد", body: "رسالة مختصرة: «نريد لوحة متابعة جديدة قبل التسليم، وهذا شرط للدفعة الأخيرة».", tone: "ثقة العميل", learn: "الثقة التي بنيتها أو أهدرتها سابقا تحدد خياراتك الآن.",
    opts: [
      { t: "أقبل بلا شروط", sub: "إرضاء", run: () => ({ d: { s: -4, b: -3, t: 1 }, why: "قبلت كل شيء، ودفعت أربعة أيام وثلاثة من الميزانية دون مقابل. العميل تعلم أن الطلب يُلبى." }) },
      { t: "أقبل بشرط تمديد وميزانية", sub: "تفاوض", run: (st) => st.t >= 4 ? { d: { s: -2, b: 2, t: 1 }, why: "ثقة العميل مرتفعة بسبب قراراتك السابقة، فوافق على الدفع والتمديد." } : { d: { s: -2, b: 0, t: -1 }, why: "ثقة العميل منخفضة، فرفض الدفع الإضافي وقبل التمديد فقط." } },
      { t: "أرفض وأعرض بيانات الجدول والتكلفة", sub: "حزم", run: (st) => st.t >= 4 ? { d: { t: 1 }, why: "مع ثقة جيدة، قبل العميل البيانات واحترم القرار. لم تخسر شيئا." } : { d: { s: -2, q: -1, t: -2 }, why: "ثقة العميل كانت ضعيفة، فاعتبر الرفض تعنتا وصعّد الأمر للإدارة. ضاع وقتك في اجتماعات." } },
    ] },
  { week: 4, title: "الفريق منهك قبل التسليم", body: "ثلاثة أيام متواصلة من الأخطاء الصغيرة والخلافات. أحدهم يطلب إجازة.", tone: "معنويات", learn: "المؤشرات المخفية تحكم الجولات الأخيرة.",
    opts: [
      { t: "يومان راحة للجميع", sub: "جدول", run: (st) => ({ d: { s: -2, m: 3, q: st.m <= 4 ? 1 : 0 }, why: st.m <= 4 ? "كان الفريق قرب الانهيار، فأعادت الراحة تركيزهم وجودة عملهم." : "الراحة أفادتهم، لكن المعنويات كانت جيدة نسبيا فلم تكن حاجة ماسة." }) },
      { t: "مكافأة مالية وتحفيز", sub: "ميزانية", run: () => ({ d: { b: -2, m: 1 }, why: "ارتفعت المعنويات قليلا. المكافأة المادية تحفز مؤقتا، لكنها لا تعالج الإرهاق." }) },
      { t: "أطلب منهم الضغط أسبوعا إضافيا", sub: "إنجاز", run: (st) => ({ d: { s: 1, q: -2, m: -3 }, why: st.m <= 5 ? "الفريق منهك فعلا. ارتفعت الأخطاء وسترى الثمن في الاختبار النهائي." : "حققت يوما واحدا، وخسرت جودة ومعنويات." }) },
    ] },
  { week: 4, title: "اختبار القبول النهائي", body: "العميل يختبر النسخة النهائية. يظهر عدد من العلل.", tone: "يوم التسليم", learn: "الدين التقني والثقة والمعنويات تحدد الآن حجم ما سيظهر.",
    opts: [
      { t: "أصلح كل العلل قبل التسليم", sub: "جودة", run: (st) => ({ d: { s: -(2 + st.d), q: 2 }, why: `عدد العلل ${2 + st.d} أيام إصلاح، بحسب ما تراكم من قرارات المراجعة المتخطاة. سلمت نسخة نظيفة.` }) },
      { t: "أسلم مع قائمة علل معلومة", sub: "جدول", run: (st) => ({ d: { q: -(1 + st.d), t: st.t >= 5 ? 0 : -2 }, why: "العميل استقبل القائمة بحسب ثقته بك: " + (st.t >= 5 ? "قبلها لأنه يثق بك." : "اعتبرها تقصيرا.") }) },
      { t: "أؤجل التسليم أسبوعا", sub: "ميزانية", run: () => ({ d: { s: -4, b: -2, q: 1 }, why: "التأجيل منحك وقتا للإصلاح، وكلفك أسبوعا وجزءا من الميزانية." }) },
    ] },
];
const clamp = (n: number) => Math.round(n * 10) / 10;

const PAPER = EVENTS.findIndex((e) => e.title.startsWith("الفريق يريد بناء"));
const PMEASURE: MLevel[] = [
  { name: "", ask: "ماذا تسأل بعد اللعب؟", opts: [
    { t: "هل استمتعت باللعبة؟", good: false, note: "يقيس المتعة." },
    { t: "هل تشبه القرارات ما تواجهه في مشاريعك؟", good: true, note: "يقيس صلة السيناريو بالعمل." },
    { t: "كم مرة أعدت اللعب؟", good: false, note: "تكرار لا فائدة." } ] },
  { name: "", ask: "كيف تعرف أنهم تعلموا؟", opts: [
    { t: "درجتهم النهائية", good: false, note: "درجة جولة واحدة لا تقول شيئا عن التحسن." },
    { t: "مقارنة قرارات الجولة الأولى بالثالثة: هل يوازنون بعد رؤية الدين التقني؟", good: true, note: "الأداء قبل وبعد على الموقف نفسه." },
    { t: "الوقت الذي استغرقته اللعبة", good: false, note: "سرعة لا تعلم." } ] },
  { name: "", ask: "كيف تعرف أنهم يطبقون؟", opts: [
    { t: "بعد 60 يوما: هل يسأل عن الأثر الخفي قبل قبول طلب تغيير؟ يلاحظه مديره", good: true, note: "سلوك مرئي في مشروع حقيقي." },
    { t: "قولهم إنهم تعلموا", good: false, note: "رأي لا سلوك." },
    { t: "حضورهم الجلسة التالية", good: false, note: "حضور لا تطبيق." } ] },
  { name: "", ask: "أي مؤشر مشروع ستتابعه؟", opts: [
    { t: "عدد المشاريع التي أنجزوها", good: false, note: "حجم لا أثر." },
    { t: "نسبة تغييرات النطاق التي مرت بتقدير الأثر قبل القبول", good: true, note: "يرتبط مباشرة بالقرار الذي تدربوا عليه." },
    { t: "رضا فريق التدريب", good: false, note: "ليس مؤشر عمل." } ] },
];

export default function Project() {
  const [i, setI] = useState(-1);
  const [st, setSt] = useState<St>(START);
  const [hist, setHist] = useState<{ ev: number; opt: number; d: D; why: string; after: St }[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [pulse, setPulse] = useState<number[]>([]);
  const [dead, setDead] = useState<string | null>(null);
  const reset = () => { setI(-1); setSt(START); setHist([]); setSel(null); setPulse([]); setDead(null); };
  const ev = EVENTS[i];
  const week = ev?.week ?? 0;
  const pulsed = pulse.includes(week);
  const choose = (k: number) => {
    if (sel !== null) return;
    const r = ev.opts[k].run(st);
    const next: St = { s: clamp(st.s + (r.d.s ?? 0)), b: clamp(st.b + (r.d.b ?? 0)), q: clamp(st.q + (r.d.q ?? 0)), m: clamp(Math.max(0, Math.min(10, st.m + (r.d.m ?? 0)))), d: st.d + (r.d.d ?? 0), t: Math.max(0, Math.min(10, st.t + (r.d.t ?? 0))) };
    setSel(k); setSt(next); setHist([...hist, { ev: i, opt: k, d: r.d, why: r.why, after: next }]);
    const fail = next.s <= 0 ? "الجدول" : next.b <= 0 ? "الميزانية" : next.q <= 0 ? "الجودة" : null;
    if (fail) setDead(fail);
  };
  const next = () => { setSel(null); setI(i + 1); };
  const ask = () => { if (pulsed || sel !== null) return; setPulse([...pulse, week]); setSt({ ...st, s: clamp(st.s - 0.5) }); };
  const over = dead !== null || (i === EVENTS.length - 1 && sel !== null);
  const finalScore = useMemo(() => Math.round(((st.s + st.b + st.q) / 30) * 60 + Math.min(st.s, st.b, st.q) * 4), [st]);
  const last = hist[hist.length - 1];
  const mood = (v: number) => (v >= 7 ? "الفريق بخير" : v >= 4 ? "الفريق متعب" : "الفريق على حافة الانهيار");

  const shellProps = {
    n: "3", title: "مشروع الأسبوع الأخير", tag: "ألعاب التعلم · محاكاة 4 أسابيع · 9 قرارات", goal: "أن توازن بين الوقت والتكلفة والجودة، وأن تقرر عندما تتعارض.",
    rules: ["أنت مدير مشروع تسليم تطبيق خلال 4 أسابيع. ثلاثة مؤشرات تبدأ من 10: الجدول، الميزانية، الجودة.", "في كل حدث تقرأ الموقف وتختار قرارا من ثلاثة. كل قرار يرفع مؤشرا ويخفض آخر.", "هناك مؤشرات مخفية: ثقة العميل، معنويات الفريق، والدين التقني. اسأل الفريق مرة في الأسبوع، وسؤالك يكلف نصف نقطة جدول."],
    guideRefs: ["المكونات الثمانية: هدف تعلم، هدف لعبة، آليات، سيناريو، تغذية راجعة، صعوبة تتدرج، تقييم، واجهة", "الدمج الجوهري: القرار هو المهارة، وليس أسئلة اختيار من متعدد", "«اختبار الدمج»: ارفع القصة والرسوم وسيبقى القرار الصعب كما هو", "ما لا يُنجز يتحول إلى مشكلة لاحقا", "منحنى صعوبة يرتفع بتدرج", "تقييم نهائي بقرارات وتقرير", "مراجعة بأربع محطات وتعهد", "إعادة اللعب: «في الجلسة الأولى سيحدث شيء لم تتوقعه»"],
    onRestart: reset,
    compact: i >= 0,
  };
  if (i < 0) return (
    <GameShell {...shellProps}>
      <div className="glass rounded-3xl p-6 sm:p-8">
        <h2 className="display text-3xl">أنت مدير مشروع تطبيق دفع إلكتروني. أمامك 4 أسابيع.</h2>
        <p className="mt-3 max-w-2xl text-white/75">لا يوجد قرار صحيح دائما. القرار الذي نجح في موقف قد يفشل في موقف آخر، وكثير من النتائج لا تظهر إلا بعد أسابيع. ستحتاج أن تتذكر ما قررته، وأن تسأل الفريق قبل أن تقرر.</p>
        <div className="mt-6"><Loop /></div>
        <button className="btn btn-accent mt-8" onClick={() => setI(0)}>ابدأ الأسبوع الأول<ArrowLeft className="size-4" /></button>
      </div>
    </GameShell>
  );
  return (
    <GameShell {...shellProps}>
      <div className="sticky top-20 z-30 mb-5 rounded-3xl glass p-4 sm:p-5 backdrop-blur-xl" style={{ background: "color-mix(in oklab, var(--navy-deep) 82%, transparent)" }}>
        <div className="grid gap-4 sm:grid-cols-3"><Meter label="الجدول" value={st.s} /><Meter label="الميزانية" value={st.b} /><Meter label="الجودة" value={st.q} /></div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-white/70">
          <span className="flex items-center gap-1.5"><Flag className="size-4 text-accent" />الأسبوع {week} من 4 · القرار {Math.min(i + 1, EVENTS.length)} من {EVENTS.length}</span>
          <span className="flex items-center gap-4">
            {pulsed ? <span className="text-accent">معنويات: {mood(st.m)} · ثقة العميل {st.t}/10 · دين تقني {st.d}</span> : <span className="text-white/45">مؤشرات مخفية ؟</span>}
            <button className="btn btn-ghost !px-3 !py-1.5 text-xs" disabled={pulsed || sel !== null || over} onClick={ask}><HelpCircle className="size-4" />اسأل الفريق (−0.5 جدول)</button>
          </span>
        </div>
      </div>
      {dead && (
        <div className="mb-5 flex gap-3 rounded-3xl bg-bad/15 p-5 pop"><AlertOctagon className="size-6 shrink-0 text-bad" /><div><div className="display text-2xl text-bad">فشل المشروع: نفد مؤشر {dead}</div><p className="mt-1 text-sm text-white/75">هذا مقبول في اللعبة. في الجلسة الأولى سيحدث شيء لم تتوقعه. راجع قراراتك أدناه ثم العب مرة ثانية.</p></div></div>
      )}
      {!over && ev && (
        <div key={i} className="glass rounded-3xl p-5 sm:p-7 rise">
          <div className="text-xs font-bold text-accent">{ev.tone}</div>
          <h2 className="display mt-1 text-3xl">{ev.title}</h2>
          <p className="mt-2 max-w-2xl text-white/80">{ev.body}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">{ev.opts.map((o, k) => (
            <button key={k} disabled={sel !== null} onClick={() => choose(k)} className={`rounded-2xl p-4 text-right transition ${sel === k ? "bg-accent text-[var(--navy-deep)]" : "bg-white/8 hover:bg-white/15 disabled:opacity-40"}`} style={sel === k ? undefined : { background: "color-mix(in oklab, white 8%, transparent)" }}>
              <div className="font-bold">{o.t}</div><div className={`mt-1 text-xs ${sel === k ? "opacity-70" : "text-white/55"}`}>{o.sub}</div></button>))}</div>
          {sel !== null && last && (
            <div className="pop mt-5 rounded-2xl bg-white/5 p-4">
              <div className="flex flex-wrap gap-2 text-sm">{(["s", "b", "q"] as const).map((k) => { const v = last.d[k] ?? 0; return v !== 0 ? <span key={k} className={`rounded-full px-3 py-1 font-bold ${v > 0 ? "bg-ok/20 text-ok" : "bg-bad/20 text-bad"}`}>{{ s: "الجدول", b: "الميزانية", q: "الجودة" }[k]} {v > 0 ? "+" : ""}{v}</span> : null; })}</div>
              <p className="mt-3 text-white/85">{last.why}</p>
              <p className="mt-2 text-xs text-white/50">الدرس: {ev.learn}</p>
              {!dead && <button className="btn btn-accent mt-4" onClick={next}>{i === EVENTS.length - 1 ? "اعرض التقرير" : "الحدث التالي"}<ArrowLeft className="size-4" /></button>}
            </div>
          )}
        </div>
      )}
      {over && (
        <div className="space-y-5">
          {!dead && (
            <div className="glass rounded-3xl p-6 pop">
              <div className="text-sm font-bold text-accent">تقرير المشروع</div>
              <div className="display mt-1 text-4xl">{finalScore >= 70 ? "سلمت بتوازن جيد" : finalScore >= 50 ? "سلمت بتنازلات كبيرة" : "سلمت بصعوبة"} · {finalScore}/100</div>
              <p className="mt-2 text-white/70">لا يوجد مسار واحد يفوز دائما. قارن قراراتك بما حدث، ثم العب مرة ثانية بغير ما فعلت.</p>
            </div>
          )}
          <div className="glass rounded-3xl p-5">
            <div className="font-bold">قراراتك وآثارها</div>
            <div className="mt-3 space-y-2">{hist.map((h, k) => (<div key={k} className="rounded-2xl bg-white/5 p-3 text-sm"><div className="flex justify-between text-white/50"><span>أسبوع {EVENTS[h.ev].week} · {EVENTS[h.ev].title}</span><span className="tabular-nums">جدول {h.after.s} · ميزانية {h.after.b} · جودة {h.after.q}</span></div><div className="mt-1 font-semibold">{EVENTS[h.ev].opts[h.opt].t}</div><div className="text-white/70">{h.why}</div></div>))}</div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm"><div className="rounded-2xl bg-white/5 p-3">ثقة العميل<div className="display text-3xl text-accent">{st.t}/10</div></div><div className="rounded-2xl bg-white/5 p-3">معنويات الفريق<div className="display text-3xl text-accent">{st.m}/10</div></div><div className="rounded-2xl bg-white/5 p-3">دين تقني<div className="display text-3xl text-accent">{st.d}</div></div></div>
          </div>
          <Debrief id="project" mistakes={[
              { id: "paper", title: "البدء بالإنتاج الرقمي دون نموذج ورقي", hit: hist.some((h) => h.ev === PAPER && h.opt !== 1), evidence: hist.some((h) => h.ev === PAPER && h.opt === 0) ? "اخترت البناء الكامل قبل أي اختبار." : hist.some((h) => h.ev === PAPER && h.opt === 2) ? "اختبرت مع مستخدم واحد وشرحت له، فضاع الدليل." : hist.some((h) => h.ev === PAPER) ? "جربت نموذجا ورقيا مع ثلاثة مستخدمين." : "المشروع انتهى قبل هذا القرار.", fix: "نموذج ورقي أولا، ثم ثلاث جولات اختبار. راقب ولا تشرح.", ref: "ص 29 · ص 27" },
              { id: "ask", title: "قرارات بلا سؤال للفريق", hit: pulse.length === 0, evidence: pulse.length === 0 ? "لم تسأل الفريق ولا مرة، فبقيت المؤشرات المخفية مخفية." : `سألت الفريق في ${pulse.length} أسابيع.`, fix: "التغذية الراجعة تشرح لماذا. اطلب الصورة الكاملة قبل القرارات الكبيرة.", ref: "ص 29" },
              { id: "debt", title: "دين تقني تراكم بلا انتباه", hit: st.d >= 3, evidence: `دين تقني ${st.d}. ${st.d >= 3 ? "تخطيت مراجعات وأجّلت إصلاحات." : "بقي منخفضا."}`, fix: "النتائج المتأخرة جزء من التصميم: لا قرار بلا كلفة مؤجلة. اسأل عن الأثر الخفي قبل أن تقبل.", ref: "ص 29" },
              { id: "morale", title: "استنزاف الفريق", hit: st.m <= 4, evidence: `معنويات الفريق ${st.m} من 10.`, fix: "ضبط الموارد والأحداث: لا تعوض الجدول دائما من طاقة الفريق.", ref: "ص 29" },
              { id: "nosummary", title: "لعبة بلا شرح بعدها", hit: false, evidence: "هذه اللعبة تنتهي بمراجعة. في لعبتك أنت يجب ألا تُترك بلا ملخص.", fix: "أضف شاشة ملخص تشرح النتائج وأسبابها، ثم مراجعة.", ref: "ص 29" },
            ]} measure={{ levels: PMEASURE, work: "الهدف: أن يوازن المدير بين الوقت والتكلفة والجودة." }}
            template={{ title: "ورقة المراجعة بعد اللعب", ref: "القالب 2 · ص 36", intro: "ما حدث، ولماذا، وما التعلم، وأين نطبقه.", rows: [
              { k: "نتيجة المشروع", v: dead ? `فشل عند نفاد مؤشر ${dead}.` : `سلم بدرجة ${finalScore} من 100.` },
              { k: "المؤشرات", v: `الجدول ${st.s} · الميزانية ${st.b} · الجودة ${st.q}\nثقة العميل ${st.t} · معنويات الفريق ${st.m} · دين تقني ${st.d}` },
              { k: "قراراتك", v: hist.map((h) => `${EVENTS[h.ev].title}: ${EVENTS[h.ev].opts[h.opt].t}`).join("\n") },
            ] }} bridge="اربط قراراتك في المحاكاة بمشروع تديره أو ستديره."
            pledgeLabel="اكتب ثلاثة قرارات ستغيرها في مشروعك الحقيقي."
            summary={<p>{dead ? `انتهى مشروعك عند نفاد مؤشر ${dead}.` : `سلمت المشروع بدرجة ${finalScore} من 100.`} التعلم الحقيقي في المحاكاة هو أن تكتشف كلفة القرار قبل أن تدفعها في مشروع حقيقي.</p>}
            stations={[
              { key: "1", title: "ماذا حدث؟", sub: "الوقائع والمشاعر.", prompts: ["ما أول قرار اتخذته، وما أكثر لحظة فاجأتك؟", "ماذا كان شعورك عندما ظهرت نتيجة متأخرة؟"], evidence: [`الجدول ${st.s}، الميزانية ${st.b}، الجودة ${st.q}.`, `ثقة العميل ${st.t}، معنويات الفريق ${st.m}، دين تقني ${st.d}.`] },
              { key: "2", title: "لماذا حدث؟", sub: "افهم استراتيجيتك.", prompts: ["لماذا اخترت هذه الاستراتيجية؟ وماذا لم تعرف وقتها؟", "هل سألت الفريق؟ ماذا كان سيتغير لو سألت قبل ذلك؟"], evidence: [pulse.length === 0 ? "لم تسأل الفريق ولا مرة." : `سألت الفريق في ${pulse.length} أسبوع.`] },
              { key: "3", title: "ماذا نتعلم؟", sub: "المبدأ.", prompts: ["ما المبدأ الذي يفسر ما رأيناه؟", "ما الذي يشبه هذا في عملنا الحقيقي؟"] },
              { key: "4", title: "أين نطبقه؟", sub: "التطبيق.", prompts: ["ما مشروع قادم ستغير فيه قرارا؟ ما أول خطوة ومتى؟"] },
            ]} />
        </div>
      )}
    </GameShell>
  );
}
