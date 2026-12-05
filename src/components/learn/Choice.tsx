import { useState } from "react";
import { ArrowLeft, Check, X } from "lucide-react";
import { GameShell, Debrief } from "./ui";
import type { Mistake, MLevel } from "./debrief";

type Type = "gamification" | "gbl" | "gfl";
const TN: Record<Type, string> = { gamification: "التلعيب", gbl: "التعلم القائم على الألعاب", gfl: "ألعاب التعلم" };
type Small = "paper" | "branch" | "gam2";
const SN: Record<Small, string> = { paper: "نشاط ورقي بقواعد بسيطة ومدرب في الغرفة", branch: "سيناريو متفرع بسيط في عرض تفاعلي", gam2: "تلعيب بعنصرين: نقطتان وشريط تقدم" };
type Sc = { id: string; title: string; text: string; facts: string[]; motive: boolean; live: boolean; fits: boolean; small?: Small; why: { a: string; b?: string; c: string; d?: string } };
const SC: Sc[] = [
  { id: "s1", title: "الدورة الإلكترونية التي لا يكملها أحد", text: "دورة إلكترونية من 10 وحدات في مهارات التحليل. 38٪ فقط يكملونها. من يكمل تأتي اختباراته جيدة. المحتوى سليم، ولن يتغير.", facts: ["الاختبارات جيدة لمن يكمل", "الميزانية صغيرة وتكفي لإضافة عناصر على المنصة", "الجمهور 400 متدرب عن بعد"],
    motive: true, live: false, fits: true, why: { a: "الناس يتوقفون ولا يتعلمون أقل من غيرهم: المشكلة حافز، لا مهارة.", c: "التلعيب أرخص الأنواع. الميزانية تكفي، فابدأ به." } },
  { id: "s2", title: "محادثات الأداء الصعبة", text: "مديرو الصف الأول يتجنبون محادثات الأداء الصعبة. يحضرون الجلسات ويرددون المفاهيم، لكنهم لا يطبقون في مكاتبهم.", facts: ["12 مديرا، مواعيد مشتركة", "يوم تدريب كامل متاح في القاعة", "مهارة تحتاج ممارسة مع آخرين"],
    motive: false, live: true, fits: true, why: { a: "الناس يشاركون لكنهم لا يطبقون: المشكلة مهارة.", b: "المهارة سلوكية وجماعية، وتحتاج جلسة مباشرة مع آخرين.", c: "يوم كامل كاف: لعبة أدوار ومراجعة طويلة بعدها." } },
  { id: "s3", title: "تصنيف الحوادث الأمنية", text: "300 موظف جديد يحتاجون التدرب على تصنيف الحوادث الأمنية بسرعة. يتدرب كل واحد وحده وبتكرار. المهارة قرارات متتابعة.", facts: ["ميزانية تكفي لسيناريو متفرع رقمي", "فريق تطوير متاح 3 أشهر", "الجدد يلتحقون على مدار السنة"],
    motive: false, live: false, fits: true, why: { a: "المهارة لا تعمل وحدها بالحافز: يحتاجون التدرب على قرارات.", b: "فردية، وتحتاج تكرارا وقرارات، وتكرر مع كل دفعة.", c: "الميزانية والوقت يسمحان بلعبة تعلم رقمية." } },
  { id: "s4", title: "تصنيف الحوادث الأمنية: ميزانية أضيق", text: "الحالة السابقة نفسها، لكن لديك 15 ألف ريال وشهر واحد، ولا يوجد مطور في الفريق.", facts: ["الميزانية 15 ألف ريال", "شهر واحد", "300 موظف يتدربون فرديا"],
    motive: false, live: false, fits: false, small: "branch", why: { a: "المهارة نفسها: قرارات تحتاج تدريبا.", b: "فردية وبتكرار، كما في الحالة السابقة.", c: "لعبة تعلم رقمية كاملة لا تتسع لها ميزانيتك ولا وقتك. يقول الدليل: ابدأ بنسخة أصغر.", d: "السيناريو المتفرع البسيط يبقي القرار هو المهارة، ويصل إلى 300 شخص. النشاط الورقي يحتاج مدربا في كل غرفة، والتلعيب لا يعلم قرارا." } },
  { id: "s5", title: "منصة لا يعود إليها أحد", text: "المتدربون يدخلون المنصة في الأسبوع الأول ثم يختفون. من يكمل يتقن. لا توجد ميزانية لتطوير ميزات جديدة، ولا مدرب في الغرفة.", facts: ["لا تطوير جديدا", "ولا مدرب في الغرفة", "تحتاج أثرا خلال شهر"],
    motive: true, live: false, fits: false, small: "gam2", why: { a: "من يكمل يتقن، فالمشكلة حافز.", c: "لا ميزانية لعناصر كثيرة. الدليل: لا مدرب في الغرفة؟ ابدأ بتلعيب بنقطتين وشريط تقدم، وقس الإكمال خلال شهر.", d: "نقطتان وشريط تقدم أصغر نسخة تخدم المشكلة. الورقي يحتاج مدربا، والسيناريو المتفرع يعلم مهارة والمهارة ليست المشكلة." } },
];
const COMBO = { title: "برنامج «قيادة الفريق» لأربعة أسابيع", text: "وزّع الأنواع الثلاثة على احتياجات البرنامج، كل نوع في مكانه. القاعدة في الدليل: لكل نوع مكانه.", needs: [
  { t: "إبقاء 150 مشاركا متحمسين على امتداد الأسابيع الأربعة", a: "gamification" as Type },
  { t: "ورشة حضورية لمهارة إدارة الخلاف بين أعضاء الفريق", a: "gbl" as Type },
  { t: "تدريب فردي متكرر على قرارات القيادة اليومية", a: "gfl" as Type } ] };

type Step = { sc: string; q: string; yours: string; right: string; ok: boolean; why: string };
const cs = (n: number) => (n === 1 ? "حالة واحدة" : n === 2 ? "حالتين" : `${n} حالات`);
const mkMistakes = (log: Step[]): Mistake[] => {
  const w = (q: string) => log.filter((l) => l.q === q && !l.ok).length;
  const a = w("a"), b = w("b"), c = w("c"), d = w("d"), cm = log.filter((l) => l.q === "combo" && !l.ok).length;
  return [
    { id: "a", title: "تشخيص المشكلة: حافز أم مهارة", hit: a > 0, evidence: a > 0 ? `أخطأت في ${cs(a)} في السؤال الأول.` : "شخصت الحافز والمهارة بشكل صحيح.", fix: "اسأل أولا: الناس يتوقفون أو لا يشاركون (حافز)، أم يشاركون ولا يطبقون (مهارة)؟", ref: "ص 32" },
    { id: "b", title: "تجاهل طبيعة المهارة: جماعية أم فردية", hit: b > 0, evidence: b > 0 ? `أخطأت في ${cs(b)} في السؤال الثاني.` : "ميزت المهارة الجماعية من الفردية.", fix: "جماعية وسلوكية: جلسة مباشرة. فردية وتحتاج تكرارا: لعبة تعلم.", ref: "ص 32" },
    { id: "c", title: "اختيار نوع لا تتسع له الميزانية والوقت", hit: c > 0, evidence: c > 0 ? `أخطأت في ${cs(c)} في سؤال الميزانية والوقت.` : "قدرت الميزانية والوقت بشكل صحيح.", fix: "إن لم يكن لديك الوقت والميزانية، ابدأ بنسخة أصغر.", ref: "ص 32" },
    { id: "d", title: "نسخة أصغر لا تخدم المشكلة", hit: d > 0, evidence: d > 0 ? `أخطأت في اختيار النسخة الأصغر في ${cs(d)}.` : "اخترت نسخا أصغر تخدم المشكلة.", fix: "النسخة الأصغر تحافظ على جوهر النوع: ورقية، أو سيناريو متفرع بسيط، أو تلعيب بعنصرين.", ref: "ص 32" },
    { id: "combo", title: "وضع نوع في غير مكانه عند الدمج", hit: cm > 0, evidence: cm > 0 ? `وضعت ${cm} من 3 أنواع في غير مكانها.` : "وزعت الأنواع على أماكنها.", fix: "التلعيب للاستمرار، والتعلم القائم على الألعاب للجلسات المباشرة، وألعاب التعلم للتكرار والتدرب.", ref: "ص 31" },
  ];
};
const MEASURE: MLevel[] = [
  { name: "", ask: "ماذا تسأل بعد الجلسة؟", opts: [
    { t: "كم قرارا صحيحا اتخذت؟", good: false, note: "رقم من اللعبة لا رأي المتدرب." },
    { t: "هل ستستخدم خريطة القرار في مشكلتك القادمة، ولماذا؟", good: true, note: "يسأل عن نية الاستخدام لا عن الإعجاب." },
    { t: "هل أعجبتك الحالات؟", good: false, note: "إعجاب." } ] },
  { name: "", ask: "كيف تعرف أنهم تعلموا؟", opts: [
    { t: "حالة جديدة قبل وبعد: هل يصل إلى النوع الصحيح بتشخيص صحيح؟", good: true, note: "الأداء على الحالة نفسها قبل وبعد." },
    { t: "عدد الدقائق التي لعبوها", good: false, note: "وقت لا تعلم." },
    { t: "قولهم إنهم فهموا", good: false, note: "رأي." } ] },
  { name: "", ask: "كيف تعرف أنهم يطبقون؟", opts: [
    { t: "حضور الجلسة التالية", good: false, note: "حضور." },
    { t: "بعد 30 يوما: كم مشروع تدريب بدأ بجملة مشكلة ورقم حالي ونوع مختار بالخريطة؟", good: true, note: "سلوك يظهر في مستند حقيقي." },
    { t: "رضاهم عن الجلسة", good: false, note: "المستوى الأول." } ] },
  { name: "", ask: "أي مؤشر عمل ستتابعه؟", opts: [
    { t: "نسبة المشاريع التي غيرت النوع بعد أول تجربة", good: false, note: "قد تعني ضعف الاختيار أو حسن المراجعة، ولا تحسم." },
    { t: "عدد الألعاب التي بُنيت", good: false, note: "نشاط." },
    { t: "نسبة مشاريع التدريب التي حققت هدفها المكتوب في أول 30 يوما", good: true, note: "نتيجة قيست مقابل هدف مكتوب في اليوم الأول." } ] },
];

export default function Choice() {
  const [i, setI] = useState(-1); // scenario index; SC.length = combo; SC.length+1 = debrief
  const [stage, setStage] = useState<"a" | "b" | "c" | "d" | "fb">("a");
  const [log, setLog] = useState<Step[]>([]);
  const [cur, setCur] = useState<Step[]>([]);
  const [combo, setCombo] = useState<(Type | null)[]>([null, null, null]);
  const [comboDone, setComboDone] = useState(false);
  const sc = SC[i];
  const reset = () => { setI(-1); setStage("a"); setLog([]); setCur([]); setCombo([null, null, null]); setComboDone(false); };
  const rec = (q: string, yours: string, right: string, ok: boolean, why: string) => setCur((c) => [...c, { sc: sc.id, q, yours, right, ok, why }]);
  const goNext = (steps: Step[]) => { setLog([...log, ...steps]); setCur([]); setStage("a"); setI(i + 1); };
  const shellProps = {
    n: "4", title: "مفترق الطرق", tag: "محطة قرار · 6 سيناريوهات · 10 دقائق", goal: "أن تختار النوع المناسب بخريطة القرار، لا بالحماس للعبة.", onRestart: reset, compact: i >= 0,
    rules: ["في كل سيناريو تجيب بالترتيب عن أسئلة خريطة القرار في الدليل، وتأتيك التغذية فورا.", "إن ضاقت الميزانية أو الوقت، تختار نسخة أصغر تحافظ على جوهر النوع.", "السيناريو الأخير برنامج كامل: تضع كل نوع في مكانه."],
    guideRefs: ["خريطة القرار: حافز أم مهارة؟ جلسة مباشرة أم فردية؟ هل تكفي الميزانية؟ (ص 32)", "الفرق بين الأنواع الثلاثة وأين يقع كل نوع (ص 4)", "النسخ الأصغر: ورقية، سيناريو متفرع بسيط، تلعيب بعنصرين", "الدمج: التلعيب للاستمرار، والتعلم القائم على الألعاب للجلسات المباشرة، وألعاب التعلم للتكرار (ص 31)", "قائمة الأخطاء الشائعة، والقياس بأربعة مستويات، وقالب جاهز"],
  };
  const total = log.length; const okc = log.filter((l) => l.ok).length;
  const Opt = ({ t, onClick, sub }: { t: string; onClick: () => void; sub?: string }) => (
    <button onClick={onClick} className="rounded-2xl p-4 text-right transition hover:bg-white/15" style={{ background: "color-mix(in oklab, white 8%, transparent)" }}><div className="font-bold">{t}</div>{sub && <div className="mt-1 text-xs text-white/55">{sub}</div>}</button>
  );
  const Fb = ({ s, next, label }: { s: Step; next: () => void; label: string }) => (
    <div className="pop mt-5 rounded-2xl bg-white/5 p-4">
      <div className={`flex items-center gap-2 font-bold ${s.ok ? "text-accent" : "text-bad"}`}>{s.ok ? <Check className="size-5" /> : <X className="size-5" />}{s.ok ? "صحيح" : `ليس تماما. الأقرب: ${s.right}`}</div>
      <p className="mt-2 text-white/85">{s.why}</p>
      <button className="btn btn-accent mt-4" onClick={next}>{label}<ArrowLeft className="size-4" /></button>
    </div>
  );

  if (i < 0) return (
    <GameShell {...shellProps}>
      <div className="glass rounded-3xl p-6 sm:p-8">
        <h2 className="display text-3xl">ثلاثة أنواع من الألعاب، ومشكلة واحدة أمامك.</h2>
        <p className="mt-3 max-w-2xl text-white/75">كثيرون يختارون النوع الذي يعجبهم، لا الذي تحتاجه المشكلة. هنا تتدرب على الطريقة التي يقترحها الدليل: ثلاثة أسئلة بالترتيب، ثم قرار.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3 text-sm">
          {[["التلعيب", "المحتوى كما هو، وتضيف نقاطا وشارات. يعالج الحافز."], ["التعلم القائم على الألعاب", "الجلسة كلها حول نشاط لعب، مع مراجعة طويلة. للمهارات الجماعية."], ["ألعاب التعلم", "لعبة قائمة بنفسها لمهارة محددة. الأغلى، وللتكرار الفردي."]].map(([a, b]) => <div key={a} className="rounded-2xl bg-white/5 p-4"><b className="text-accent">{a}</b><p className="mt-1 text-white/75">{b}</p></div>)}
        </div>
        <button className="btn btn-accent mt-6" onClick={() => setI(0)}>ابدأ السيناريو الأول<ArrowLeft className="size-4" /></button>
      </div>
    </GameShell>
  );

  if (i < SC.length) {
    const lastStep = cur[cur.length - 1];
    const flow = (q: "a" | "b" | "c" | "d") => q;
    return (
      <GameShell {...shellProps}>
        <div className="glass rounded-3xl p-5 sm:p-7 rise" key={sc.id}>
          <div className="text-xs font-bold text-accent">سيناريو {i + 1} من {SC.length + 1}</div>
          <h2 className="display mt-1 text-3xl">{sc.title}</h2>
          <p className="mt-2 max-w-3xl text-white/85">{sc.text}</p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs">{sc.facts.map((f) => <li key={f} className="rounded-full bg-white/10 px-3 py-1">{f}</li>)}</ul>
          <div className="mt-6 border-t border-white/10 pt-5">
            {stage === "a" && <><div className="font-bold">1. هل المشكلة في الحافز أم في المهارة؟</div><div className="mt-3 grid gap-3 sm:grid-cols-2"><Opt t="حافز" sub="الناس يتوقفون أو لا يشاركون" onClick={() => { rec("a", "حافز", sc.motive ? "حافز" : "مهارة", sc.motive, sc.why.a); setStage("fb"); }} /><Opt t="مهارة" sub="يشاركون لكنهم لا يطبقون" onClick={() => { rec("a", "مهارة", sc.motive ? "حافز" : "مهارة", !sc.motive, sc.why.a); setStage("fb"); }} /></div></>}
            {stage === "b" && <><div className="font-bold">2. هل تتعلم المهارة مع آخرين في جلسة مباشرة؟</div><div className="mt-3 grid gap-3 sm:grid-cols-2"><Opt t="نعم، سلوكية وجماعية" onClick={() => { rec("b", "جلسة مباشرة", sc.live ? "جلسة مباشرة" : "فردية بتكرار", sc.live, sc.why.b || ""); setStage("fb"); }} /><Opt t="لا، فردية وتحتاج تكرارا وقرارات" onClick={() => { rec("b", "فردية بتكرار", sc.live ? "جلسة مباشرة" : "فردية بتكرار", !sc.live, sc.why.b || ""); setStage("fb"); }} /></div></>}
            {stage === "c" && <><div className="font-bold">3. هل لديك الوقت والميزانية للنوع الذي اخترته؟</div><div className="mt-3 grid gap-3 sm:grid-cols-2"><Opt t="نعم، تكفي" onClick={() => { rec("c", "تكفي", sc.fits ? "تكفي" : "لا تكفي", sc.fits, sc.why.c); setStage("fb"); }} /><Opt t="لا، لا تكفي" onClick={() => { rec("c", "لا تكفي", sc.fits ? "تكفي" : "لا تكفي", !sc.fits, sc.why.c); setStage("fb"); }} /></div></>}
            {stage === "d" && <><div className="font-bold">4. أي نسخة أصغر تبدأ بها؟</div><div className="mt-3 grid gap-3 sm:grid-cols-3">{(Object.keys(SN) as Small[]).map((k) => <Opt key={k} t={SN[k]} onClick={() => { rec("d", SN[k], SN[sc.small!], k === sc.small, sc.why.d || ""); setStage("fb"); }} />)}</div></>}
            {stage === "fb" && lastStep && (() => {
              const q = lastStep.q; const steps = cur;
              let nextLabel = "التالي"; let act = () => {};
              if (q === "a") { if (sc.motive) { nextLabel = "السؤال 3"; act = () => setStage("c"); } else { nextLabel = "السؤال 2"; act = () => setStage("b"); } }
              else if (q === "b") { nextLabel = "السؤال 3"; act = () => setStage("c"); }
              else if (q === "c") { if (!sc.fits) { nextLabel = "اختر النسخة الأصغر"; act = () => setStage("d"); } else { nextLabel = "السيناريو التالي"; act = () => goNext(steps); } }
              else { nextLabel = "السيناريو التالي"; act = () => goNext(steps); }
              const typeNow = sc.motive ? "gamification" : sc.live ? "gbl" : "gfl";
              return <><Fb s={lastStep} next={act} label={nextLabel} />{(q === "c" || q === "d") && <div className="mt-3 rounded-2xl bg-accent/15 p-3 text-sm">القرار النهائي: <b>{TN[typeNow]}</b>{sc.small ? `، بنسخة أصغر: ${SN[sc.small]}` : ""}.</div>}</>;
            })()}
          </div>
        </div>
        <span className="hidden">{flow("a")}</span>
      </GameShell>
    );
  }

  if (i === SC.length) {
    const allSet = combo.every((c) => c !== null);
    return (
      <GameShell {...shellProps}>
        <div className="glass rounded-3xl p-5 sm:p-7 rise">
          <div className="text-xs font-bold text-accent">سيناريو {SC.length + 1} من {SC.length + 1} · الدمج</div>
          <h2 className="display mt-1 text-3xl">{COMBO.title}</h2>
          <p className="mt-2 text-white/80">{COMBO.text}</p>
          <div className="mt-5 space-y-4">{COMBO.needs.map((n, k) => (
            <div key={k} className="rounded-2xl bg-white/5 p-4">
              <div className="font-semibold">{n.t}</div>
              <div className="mt-3 flex flex-wrap gap-2">{(Object.keys(TN) as Type[]).map((t) => {
                const sel = combo[k] === t;
                return <button key={t} disabled={comboDone} onClick={() => { const c = [...combo]; c[k] = t; setCombo(c); }} className={`rounded-full px-4 py-1.5 text-sm transition ${sel ? (comboDone ? (t === n.a ? "bg-accent text-[var(--navy-deep)] font-bold" : "bg-bad/40") : "bg-accent text-[var(--navy-deep)] font-bold") : "bg-white/10 hover:bg-white/20"}`}>{TN[t]}</button>;
              })}</div>
              {comboDone && <div className={`mt-2 text-sm ${combo[k] === n.a ? "text-accent" : "text-white/80"}`}>{combo[k] === n.a ? "في مكانه." : `المكان الأنسب: ${TN[n.a]}.`}</div>}
            </div>))}</div>
          {!comboDone ? <button className="btn btn-accent mt-5" disabled={!allSet} onClick={() => {
            const steps = COMBO.needs.map((n, k) => ({ sc: "combo", q: "combo", yours: TN[combo[k]!], right: TN[n.a], ok: combo[k] === n.a, why: "" }));
            setLog([...log, ...steps]); setComboDone(true);
          }}>سلّم التوزيع</button> : <>
            <div className="mt-5 rounded-2xl bg-accent/15 p-4 text-sm"><b className="text-accent">القاعدة:</b> التلعيب للاستمرار. التعلم القائم على الألعاب للجلسات المباشرة. ألعاب التعلم للتكرار والتدرب.</div>
            <button className="btn btn-accent mt-4" onClick={() => setI(SC.length + 1)}>إلى النتيجة والمراجعة<ArrowLeft className="size-4" /></button></>}
        </div>
      </GameShell>
    );
  }

  const pct = Math.round((okc / Math.max(1, total)) * 100);
  return (
    <GameShell {...shellProps}>
      <div className="space-y-5">
        <div className="glass rounded-3xl p-6 pop">
          <div className="text-sm font-bold text-accent">نتيجتك</div>
          <div className="display mt-1 text-4xl">{okc} من {total} قرارا صحيحا · {pct} بالمئة</div>
          <p className="mt-2 text-sm text-white/70">{pct >= 85 ? "تتبع خريطة القرار بدقة." : pct >= 60 ? "تتبع الخريطة في الغالب. راجع الخطوة التي أخطأت فيها." : "تميل إلى اختيار النوع قبل تشخيص المشكلة. ارجع إلى الأسئلة الثلاثة بالترتيب."}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 text-sm">{SC.map((s) => { const st = log.filter((l) => l.sc === s.id); return <div key={s.id} className="rounded-2xl bg-white/5 p-3"><div className="font-semibold">{s.title}</div><div className="mt-1 text-white/65">{st.filter((x) => x.ok).length} من {st.length} صحيحة</div></div>; })}<div className="rounded-2xl bg-white/5 p-3"><div className="font-semibold">برنامج قيادة الفريق</div><div className="mt-1 text-white/65">{log.filter((l) => l.sc === "combo" && l.ok).length} من 3 في مكانها</div></div></div>
        </div>
        <Debrief id="choice" mistakes={mkMistakes(log)} measure={{ levels: MEASURE, work: "الهدف: أن يختار المتدرب النوع بالتشخيص لا بالحماس." }}
          template={{ title: "قرار اختيار النوع", ref: "خريطة القرار · ص 32", intro: "جملة المشكلة والنوع المختار والنسخة الأصغر، كما قررتها في اللعبة.", rows: [
            ...SC.map((s) => { const st = log.filter((l) => l.sc === s.id); return { k: s.title, v: st.map((x) => `${x.yours}${x.ok ? "" : ` (الأقرب: ${x.right})`}`).join(" ← ") }; }),
            { k: "برنامج قيادة الفريق", v: COMBO.needs.map((n, k) => `${n.t}: ${TN[combo[k]!]}`).join("\n") },
          ] }}
          bridge="اربط خريطة القرار بمشكلة تدريبية حقيقية عندك."
          pledgeLabel="اكتب ثلاثة أشياء ستفعلها قبل أن تختار نوع اللعبة في مشروعك القادم."
          summary={<p>أجبت عن {total} قرارا بدقة {pct} بالمئة. الاختيار بالتشخيص أرخص من الاختيار بالحماس.</p>}
          stations={[
            { key: "1", title: "ماذا حدث؟", sub: "الوقائع قبل التحليل.", prompts: ["أي سيناريو فاجأك قراره؟", "في أي سؤال تعثرت أكثر: الحافز أم المهارة أم الميزانية؟"], evidence: [`قرارات صحيحة: ${okc} من ${total}.`] },
            { key: "2", title: "لماذا حدث؟", sub: "افهم طريقتك في الاختيار.", prompts: ["هل مال حدسك إلى نوع معين قبل أن تشخص؟", "ماذا كانت ستخسر مؤسستك لو اخترت بالحماس؟"] },
            { key: "3", title: "ماذا نتعلم؟", sub: "المبدأ.", prompts: ["ما المبدأ الذي يفسر ما رأيته؟", "لماذا تأتي الميزانية بعد التشخيص لا قبله؟"] },
            { key: "4", title: "أين نطبقه؟", sub: "من اللعبة إلى عملك.", prompts: ["ما مشكلة تدريبية قادمة ستطبق عليها الخريطة؟ ما أول خطوة ومتى؟"] },
          ]} />
      </div>
    </GameShell>
  );
}
