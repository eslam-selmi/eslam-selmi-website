import { useEffect, useMemo, useRef, useState } from "react";
import type { Carry, Who } from "./engine";

type Eff = { trust: number; qual: number; budget?: number; note: string };
type Opt = { l: string; d?: string } & Eff;
type Inc = {
  id: string; day: number; who: Who; title: string; text: string; secs: number; when?: (c: Carry) => boolean;
  opts?: Opt[]; draft?: { lines: string[]; bad: number; why: string };
  miss: Eff;
};
const NAMES: Record<Who, string> = { sara: "سارة", omar: "عمر", cfo: "أ. خالد", sys: "النظام" };
const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"];
const E = (trust: number, qual: number, note: string, budget = 0): Eff => ({ trust, qual, note, budget });

const INCS: Inc[] = [
  { id: "d1c", day: 0, who: "cfo", title: "المدير المالي يطلب مراجعة كل شيء", text: "بعد الخطة الأولى اللي وصلتني بأخطاء، أريد كل مادة تمر عليّ قبل الموظفين.", secs: 30, when: (c) => c.s1 === "send" && c.s1clean === false,
    opts: [{ l: "أرسل له الحزمة كاملة مع قائمة مراجعة", d: "يأخذ منك 40 دقيقة", ...E(6, 3, "قدّمت المراجعة قبل ما يطلب مرة تانية.") }, { l: "أقول له إن الفريق راجع", d: "بدون دليل", ...E(-8, 0, "ما كانش عندك دليل. الثقة نزلت.") }],
    miss: E(-8, 0, "ما رديتش عليه. افترض الأسوأ.") },
  { id: "d1a", day: 0, who: "cfo", title: "تقرير الجاهزية", text: "نحن على بُعد خمسة أيام من الإطلاق. أين نحن؟", secs: 30,
    opts: [{ l: "ملخص صادق بما جاهز وما ناقص", d: "", ...E(8, 2, "قلت الحقيقة. المدير اطمأن لأنه عرف الناقص.") }, { l: "كله تمام", d: "", ...E(-4, -2, "كلام مريح بدون تفصيل. مش قابل للدفاع.") }],
    miss: E(-5, 0, "التأخر في الرد بيخلي المدير يسأل غيرك.") },
  { id: "d1b", day: 0, who: "sara", title: "رسالة الترحيب من الأداة", text: "الأداة كتبت رسالة الترحيب للموظفين. راجعها قبل الإرسال. فيه سطر غلط.", secs: 45,
    draft: { lines: ["أهلاً بيكم في شركة الريادة.", "الدوام من الأحد إلى الخميس، من 9 صباحاً حتى 6 مساءً.", "الإجازة السنوية 21 يوماً بعد التثبيت.", "التعويض من صلاحية مشرف الشكاوى فقط."], bad: 1, why: "الدوام في الدليل 8 إلى 5." },
    miss: E(-6, -4, "الرسالة اتبعتت بدون مراجعة وفيها دوام غلط.") },
  { id: "d1d", day: 0, who: "sys", title: "النظام بطيء", text: "أبلغ 14 موظف أن النظام يعلّق. بدأ التدريب غداً على النظام نفسه.", secs: 30,
    opts: [{ l: "ارفع طلب عاجل لتقنية المعلومات وانقل الجلسة ساعة", d: "تكلفة وقت", ...E(5, 4, "حلّيت المشكلة من جذرها. النظام اتصلّح.", -500) }, { l: "كمّل التدريب على النظام البطيء", d: "", ...E(-5, -6, "الموظفين ما قدروا يطبّقوا. التدريب ضاع.") }, { l: "علّم الموظفين يتحمّلوا", d: "", ...E(-6, -4, "ده مش مشكلة تدريب. حمّلتهم مشكلة نظام.") }],
    miss: E(-4, -4, "النظام فضل بطيء والجلسة اتأثرت.") },

  { id: "d2a", day: 1, who: "cfo", title: "حدث أمني", text: "اكتشفنا أن موظفاً لصق بيانات عميل في أداة عامة أثناء الجلسة.", secs: 30, when: (c) => c.s7 === "wild" || c.s7 === "bad",
    opts: [{ l: "بلّغ فوراً ووثّق ما حدث", d: "حسب السياسة", ...E(6, 2, "الإبلاغ السريع حماك. المدير قدّر الصراحة.") }, { l: "امسحها ولا تقول لحد", d: "", ...E(-20, -4, "الأمر اتكشف. إخفاء الحادث أسوأ من الحادث.") }],
    miss: E(-12, -2, "التأخير في الإبلاغ كلّفك ثقة كبيرة.") },
  { id: "d2b", day: 1, who: "omar", title: "الاختبار", text: "موظف بيقول إن إجابة التعويض غلط.", secs: 30, when: (c) => c.s5 === "dirty",
    opts: [{ l: "اعتذر علناً وصحّح المفتاح وأعلن التصحيح", d: "", ...E(4, 4, "اعتذرت وصلحت. الفريق شاف إنك بتتحمل المسؤولية.") }, { l: "غيّر المفتاح بهدوء", d: "", ...E(-6, 1, "الناس لاحظت. ما حدش قال لهم.") }],
    miss: E(-6, -4, "الغلط فضل منشور.") },
  { id: "d2c", day: 1, who: "omar", title: "عرض أداة مدفوعة", text: "عمر لقى أداة بتعمل فيديوهات بشكل مبهر وبتكلّف 6,000 ريال سنوياً. نشتريها؟", secs: 35,
    opts: [{ l: "جرّب المجانية الأول، وقرّر بعد أسبوع", d: "", ...E(3, 2, "قررت بعد التجربة. وفّرت الميزانية.") }, { l: "اشترِ الآن", d: "-6,000 ريال", ...E(2, 1, "اشتريت وهي بتلبي جزء بس.", -6000) }, { l: "ارفض", d: "", ...E(-2, 0, "عمر اتضايق وما جربش.") }],
    miss: E(0, 0, "القرار اتأجل.") },
  { id: "d2d", day: 1, who: "sara", title: "سؤال من متدرب", text: "متدرب بيسأل: هل التقييم النهائي بتاعي هيعتمد على الأداة؟", secs: 30,
    opts: [{ l: "لا. القرار بشري، والأداة بتساعد بس", d: "", ...E(7, 3, "الإجابة مطابقة لسياسة القسم.") }, { l: "ممكن. الأداة دقيقة", d: "", ...E(-8, -4, "ده ضد السياسة. قرار فردي ما يعتمدش على الأداة وحدها.") }],
    miss: E(-3, 0, "المتدرب فضل قلقان.") },

  { id: "d3a", day: 2, who: "sara", title: "سيناريو الفيديو", text: "الأداة كتبت سيناريو الفيديو. راجعه، فيه سطر هيتنطق غلط.", secs: 45,
    draft: { lines: ["أهلاً بيك يا [الاسم].", "لو شحنة اتأخرت أكتر من 24 ساعة سجّل تذكرة.", "هنفتح حسابك على الـ CRM.", "أي سؤال اسألني."], bad: 1, why: "الأرقام لازم بالحروف للصوت." },
    miss: E(-4, -4, "الفيديو اتنتج والرقم اتنطق غلط.") },
  { id: "d3b", day: 2, who: "cfo", title: "الصوت", text: "قبل أي نشر: هل الصوت المستخدم بموافقة؟", secs: 30, when: (c) => c.s6 === "clone",
    opts: [{ l: "أوقف الفيديو وخد موافقة مكتوبة", d: "", ...E(-2, -2, "خسرت يوم، لكن صلحت المخالفة.") }, { l: "ننشر وبعدين نشوف", d: "", ...E(-22, -4, "القانونية أوقفت النشر. مخالفة مباشرة.") }],
    miss: E(-10, -2, "السكوت فُسّر موافقة. بس القانونية ما وافقتش.") },
  { id: "d3c", day: 2, who: "omar", title: "مدرب غايب", text: "مدرب الجلسة المسائية مريض. فيه 24 موظف على الجدول.", secs: 35,
    opts: [{ l: "اقلب الجلسة لجلسة فيديو قصيرة + نقاش", d: "", ...E(2, -1, "سدّيت الفجوة بجودة أقل.") }, { l: "ادخل أنت مكانه", d: "", ...E(5, 3, "إنت الأقدر. بس شغلك التاني اتأخر.") }, { l: "ألغِ الجلسة", d: "", ...E(-8, -6, "الموظفين فقدوا يوم تدريب.") }],
    miss: E(-6, -4, "الجلسة بدأت متأخرة وبدون مدرب.") },
  { id: "d3d", day: 2, who: "sara", title: "الأدوات غير المعتمدة", text: "لقينا ناس بيستخدموا أداة غير معتمدة بشكل خفي.", secs: 30, when: (c) => c.s9 === "ban",
    opts: [{ l: "اعتمد أداتين مجانيتين بضوابط", d: "", ...E(6, 4, "ظبطتها بدل ما تمنعها. الناس وضّحت.") }, { l: "اشدد المنع", d: "", ...E(-6, -2, "هتستمر من الموبايلات.") }],
    miss: E(-5, -2, "الاستخدام الخفي استمر.") },

  { id: "d4a", day: 3, who: "cfo", title: "عائد التدريب", text: "أريد رقم الأثر قبل مجلس الإدارة. وبأي افتراضات؟", secs: 40,
    opts: [],
    miss: E(-6, -2, "المدير بنى العرض بدون رقمك.") },
  { id: "d4b", day: 3, who: "sara", title: "تلخيص التعليقات", text: "الأداة لخّصت تعليقات المتدربين. راجع قبل ما نعرضها على الإدارة.", secs: 45,
    draft: { lines: ["14 من 22 تعليقاً تتحدث عن بطء النظام.", "5 تعليقات تطلب تدريباً على ترتيب الأولويات.", "92% من المتدربين راضون وفق استبيان داخلي.", "3 تعليقات عن غياب ملاحظات المدير."], bad: 2, why: "لا يوجد استبيان 92% في الملف. الرقم مختلق." },
    miss: E(-6, -4, "الرقم المختلق وصل للإدارة.") },
  { id: "d4c", day: 3, who: "cfo", title: "زيارة العميل الكبير", text: "عميل كبير سيزور الغد وأريد أن يرى الجلسة. هل نحن جاهزون؟", secs: 35,
    opts: [{ l: "ايوه، بس خلّينا نعرض الجلسة التجريبية بدل الأولى", d: "", ...E(6, 3, "اخترت اللي جربته. الزيارة مرّت.") }, { l: "ايوه مئة بالمئة", d: "", ...E(-3, -2, "بدون ما تتأكد. كان في ارتباك.") }, { l: "اعتذر", d: "", ...E(-8, -2, "فوّتت فرصة.") }],
    miss: E(-5, -3, "ما حدش ردّ على العميل في الوقت.") },

  { id: "d5a", day: 4, who: "sara", title: "يوم الإطلاق", text: "الجلسة مع الـ24 اليوم. فيه تعديل مقترح من عمر قبل ما نبدأ بنص ساعة.", secs: 30,
    opts: [{ l: "اقبل التعديل وجرّبه سريعاً مع زميل", d: "10 دقائق", ...E(4, 4, "التعديل اتجرب. الجلسة أحسن.") }, { l: "ارفض. نمشي بالمجرَّب", d: "", ...E(2, 1, "قرار آمن، فاتتك فرصة تحسين.") }, { l: "اقبل وشغّله على 24 مباشرة", d: "", ...E(-6, -4, "جرّبت أول مرة قدام الكل. اتلخبط.") }],
    miss: E(-3, -2, "بدأت الجلسة بدون قرار.") },
  { id: "d5b", day: 4, who: "cfo", title: "التقرير الأخير", text: "الأداة كتبت التقرير الختامي. راجعه قبل ما يتبعت للإدارة.", secs: 45,
    draft: { lines: ["60 موظفاً جديداً استفادوا من البرنامج.", "الميزانية المصروفة ضمن السقف المعتمد.", "نضمن خفض الشكاوى بنسبة 50% الشهر القادم.", "التوصية: تكرار البرنامج بعد مراجعة ربع سنوية."], bad: 2, why: "وعد بنتيجة مضمونة. لا أحد يضمنه." },
    miss: E(-8, -4, "الوعد المضمون وصل للإدارة.") },
  { id: "d5c", day: 4, who: "omar", title: "اللحظة الأخيرة", text: "فيه وقت لحاجة واحدة قبل نهاية الأسبوع. إيه الأهم؟", secs: 30,
    opts: [{ l: "اكتب ملاحظات الدروس المستفادة للقسم", d: "", ...E(5, 5, "المعرفة اتحفظت.") }, { l: "احتفل مع الفريق", d: "", ...E(6, 1, "الفريق حس بالتقدير.") }, { l: "ابدأ مشروع جديد", d: "", ...E(-2, -2, "الضغط زاد على الفريق.") }],
    miss: E(0, 0, "الأسبوع انتهى.") },
];
// day 4 incident 1 has an awkward literal above; replace by a clean version at runtime
const FIX = (i: Inc): Inc => i.id === "d4a" ? { ...i, opts: [
  { l: "42% مع افتراضاتي مكتوبة", d: "", ...E(9, 4, "رقم صادق. المدير استخدمه في العرض.") },
  { l: "أكبر رقم ممكن بدون خصم", d: "", ...E(-10, -4, "المالية رفضت الرقم. التدقيق سيفتح.") }] } : i;

type Log = { id: string; title: string; note: string; t: number; q: number };

export function Launch({ g, onBest }: { g: { trust: number; qual: number; budget: number; carry: Carry; best: number }; onBest: (n: number) => void }) {
  const [phase, setPhase] = useState<"intro" | "play" | "end">("intro");
  const [day, setDay] = useState(0);
  const [qi, setQi] = useState(0);
  const [res, setRes] = useState<Eff | null>(null);
  const [left, setLeft] = useState(0);
  const [k, setK] = useState({ trust: g.trust, qual: g.qual, budget: g.budget });
  const [log, setLog] = useState<Log[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const done = useRef(false);

  const list = useMemo(() => INCS.map(FIX).filter((i) => i.day === day && (!i.when || i.when(g.carry))), [day, g.carry]);
  const inc = list[qi];

  useEffect(() => {
    if (phase !== "play" || !inc || res) return;
    setLeft(inc.secs); setPick(null);
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [phase, day, qi, res]); // eslint-disable-line

  const apply = (e: Eff, tag: string) => {
    setRes(e);
    setK((s) => ({ trust: Math.max(0, Math.min(100, s.trust + e.trust)), qual: Math.max(0, Math.min(100, s.qual + e.qual)), budget: s.budget + (e.budget ?? 0) }));
    setLog((l) => [...l, { id: inc!.id, title: inc!.title + tag, note: e.note, t: e.trust, q: e.qual }]);
  };
  useEffect(() => { if (phase === "play" && inc && !res && left <= 0 && done.current === false) apply(inc.miss, " (الوقت خلص)"); }, [left]); // eslint-disable-line

  const next = () => {
    setRes(null);
    if (qi + 1 < list.length) setQi(qi + 1);
    else if (day < 4) { setDay(day + 1); setQi(0); }
    else { setPhase("end"); done.current = true; }
  };
  useEffect(() => { if (phase === "end") onBest(Math.round((k.trust + k.qual) / 2)); }, [phase]); // eslint-disable-line

  const score = Math.round((k.trust + k.qual) / 2);
  const base = score >= 75 ? "قائد منظومة" : score >= 55 ? "مدرب واثق" : score >= 35 ? "على الطريق" : "محتاج تراجع الأساسيات";
  const grade = k.budget < 0 ? `${base} (مع تجاوز الميزانية)` : base;

  if (phase === "intro") {
    const f = [g.carry.s1clean === false ? "الخطة الأولى وصلت للمدير المالي بأخطاء، فهو بيراقبك." : null, g.carry.s5 === "dirty" ? "الاختبار نُشر بمفتاح غلط." : null, g.carry.s6 === "clone" ? "صوت المدير العام اتنسخ بدون موافقة." : null, g.carry.s7 === "wild" || g.carry.s7 === "bad" ? "حصل خلل في القاعة بسبب ضوابط ناقصة." : null, g.carry.s8 === "inflated" ? "قدّمت رقم عائد مبالغ فيه." : null, g.carry.s8 === "honest" ? "رقم عائدك الصادق اتحترم." : null, g.carry.s9 === "ban" ? "منعت الأدوات فبقت تُستخدم خفية." : null].filter(Boolean);
    return (
      <div className="of-launch"><h2>أسبوع الإطلاق</h2>
        <p>5 أيام مضغوطة. كل يوم 3 إلى 5 مواقف، ولكل موقف عدّاد. القرارات اللي أخدتها في المحطات الـ9 بتحدد المواقف اللي هتقابلك. بعض المواقف عبارة عن مسودة من الأداة وفيها سطر غلط لازم تلقطه. لو العدّاد خلص، بيتحسب تجاهل.</p>
        <div className="of-flags"><h4>اللي ماشي معاك من المحطات</h4>{f.length ? f.map((x, i) => <span key={i}>{x}</span>) : <span>سجلّك نظيف. المواقف دي ما فيهاش ماضي يطاردك.</span>}</div>
        <div className="of-act"><button className="of-btn" onClick={() => setPhase("play")}>ابدأ الأسبوع</button></div>
        {g.best > 0 && <small>أفضل نتيجة سابقة: {g.best}</small>}
      </div>
    );
  }
  if (phase === "end") {
    return (
      <div className="of-launch"><div className="of-out good"><div className="of-ot">نهاية الأسبوع</div><h3>{grade}</h3>
        <p>الثقة {k.trust}، الجودة {k.qual}، الميزانية {k.budget.toLocaleString("en-US")}. النتيجة {score}.</p>
        <ul>{log.map((l, i) => <li key={i}><b>{l.title}</b>: {l.note} <i dir="ltr">({l.t >= 0 ? "+" : ""}{l.t} ثقة، {l.q >= 0 ? "+" : ""}{l.q} جودة)</i></li>)}</ul>
        <div className="of-act"><button className="of-btn" onClick={() => { setPhase("intro"); setDay(0); setQi(0); setRes(null); setLog([]); setK({ trust: g.trust, qual: g.qual, budget: g.budget }); }}>العب مرة تانية</button></div></div></div>
    );
  }
  if (!inc) return null;
  return (
    <div className="of-launch">
      <div className="of-days">{DAYS.map((d, i) => <span key={d} className={i === day ? "on" : i < day ? "dn" : ""}>{d}</span>)}</div>
      <div className="of-inc">
        <div className="of-ih"><span className={`of-av w-${inc.who}`}>{NAMES[inc.who][0]}</span><b>{NAMES[inc.who]}</b><span className="of-count" data-low={left <= 8 && !res}>{res ? "—" : Math.max(0, left)}</span></div>
        <h3>{inc.title}</h3><p>{inc.text}</p>
        <div className="of-bar2"><div style={{ width: res ? "0%" : `${Math.max(0, (left / inc.secs) * 100)}%` }} /></div>
        {!res && inc.opts && <div className="of-choices">{inc.opts.map((o, i) => <button key={i} onClick={() => apply(o, "")}><b>{o.l}</b>{o.d ? <span>{o.d}</span> : null}</button>)}</div>}
        {!res && inc.draft && (
          <div className="of-draft"><i>مسودة الأداة. اضغط على السطر الغلط، أو أرسلها كما هي.</i>
            {inc.draft.lines.map((l, i) => <button key={i} className={pick === i ? "flag" : ""} onClick={() => setPick(i)}>{l}</button>)}
            <div className="of-act"><button className="of-btn" disabled={pick === null} onClick={() => apply(pick === inc.draft!.bad ? E(6, 5, "لقطت السطر الغلط. " + inc.draft!.why) : E(-5, -4, "علّمت سطر سليم وفاتك الغلط. " + inc.draft!.why), "")}>صحّح وأرسل</button>
              <button className="of-btn ghost" onClick={() => apply(E(-8, -6, "أرسلتها كما هي. " + inc.draft!.why), "")}>أرسل كما هي</button></div></div>
        )}
        {res && <div className={`of-res ${res.trust + res.qual >= 0 ? "ok" : "no"}`}><p>{res.note}</p><small dir="ltr">{res.trust >= 0 ? "+" : ""}{res.trust} trust · {res.qual >= 0 ? "+" : ""}{res.qual} quality{res.budget ? ` · ${res.budget}` : ""}</small><div className="of-act"><button className="of-btn" onClick={next}>{qi + 1 < list.length || day < 4 ? "الموقف التالي" : "نهاية الأسبوع"}</button></div></div>}
      </div>
      <div className="of-kpis of-lk"><div className="of-kpi"><span>الثقة</span><b>{k.trust}</b></div><div className="of-kpi"><span>الجودة</span><b>{k.qual}</b></div><div className="of-kpi"><span>الميزانية</span><b dir="ltr">{k.budget.toLocaleString("en-US")}</b></div></div>
    </div>
  );
}
