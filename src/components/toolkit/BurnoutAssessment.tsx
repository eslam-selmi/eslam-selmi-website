import { useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Copy, Lock, Printer, RotateCcw, ShieldCheck, Clock, ListChecks, Phone, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check2, copyText, Gauge, Meter, NAVY_BG, Notice, Panel, Progress, Question, TONE, useT } from "@/components/assess/kit";
import {
  AWAY, CBI_C, CBI_P, CBI_W, CHECKUP, CONDITIONS, DRIVERS, DRIVER_AREAS, DURATION, GAD7, HABITS, MOVE, PATTERN, PHQ9, RECOVERY, RED_FLAGS,
  SLEEP, SOURCES, STRESSORS, SUN, SUPPORT, WEIGHT_CHANGE, WORK_STATUS, type Item,
} from "@/lib/assess/burnoutData";
import { EMPTY_ANSWERS, OUTCOMES, band, bmiOf, computeResult, gadBand, phqBand, type Answers } from "@/lib/assess/burnout";

type Sec = { id: string; ar: string; en: string; hintAr?: string; hintEn?: string };
const SEC: Record<string, Sec> = {
  intro: { id: "intro", ar: "قبل أن نبدأ", en: "Before we start" },
  cbiP: { id: "cbiP", ar: "طاقتك عمومًا", en: "Your energy in general", hintAr: "فكّر في الأسابيع الأخيرة، وأجب بما يعبّر عنك فعلًا لا بما تتمناه.", hintEn: "Think of recent weeks and answer as it is, not as you wish." },
  cbiW: { id: "cbiW", ar: "طاقتك والعمل", en: "Your energy and work", hintAr: "هنا نسأل عن علاقة الإرهاق بعملك تحديدًا.", hintEn: "Here we ask how exhaustion relates to your work." },
  cbiC: { id: "cbiC", ar: "التعامل مع الناس في عملك", en: "Working with people", hintAr: "العملاء أو المتدربون أو الطلاب أو المرضى أو المستفيدون.", hintEn: "Clients, trainees, students, patients or service users." },
  pattern: { id: "pattern", ar: "المسافة والفاعلية والتركيز", en: "Distance, efficacy and focus", hintAr: "أبعاد أخرى من تعريف الاحتراق في التصنيف الدولي. أسئلتها من وضعنا وليست مقياسًا محكّمًا.", hintEn: "Other dimensions of the ICD-11 definition. Our own items, not a validated scale." },
  drivers: { id: "drivers", ar: "بيئة العمل (1 من 2)", en: "Work environment (1 of 2)", hintAr: "إلى أي حد تنطبق هذه العبارات على عملك الآن؟" },
  drivers2: { id: "drivers2", ar: "بيئة العمل (2 من 2)", en: "Work environment (2 of 2)" },
  time: { id: "time", ar: "الزمن والأثر", en: "Time and pattern" },
  phq: { id: "phq", ar: "المزاج: خلال أسبوعين", en: "Mood: last two weeks", hintAr: "هذا فحص لأعراض الاكتئاب لنفصلها عن الاحتراق. ليس تشخيصًا.", hintEn: "A depression symptom screen, to tell it apart from burnout. Not a diagnosis." },
  gad: { id: "gad", ar: "القلق: خلال أسبوعين", en: "Anxiety: last two weeks", hintAr: "كم مرة أزعجتك هذه المشكلات خلال الأسبوعين الماضيين؟" },
  sleep: { id: "sleep", ar: "الجسد: النوم", en: "Body: sleep" },
  move: { id: "move", ar: "الجسد: الحركة", en: "Body: movement" },
  sun: { id: "sun", ar: "الجسد: الضوء والشمس", en: "Body: daylight and sun" },
  body: { id: "body", ar: "الجسد: الوزن", en: "Body: weight", hintAr: "الطول والوزن اختياريان، ولا يغادران هذه الصفحة. نحسب منهما مؤشر كتلة الجسم فقط." },
  habits: { id: "habits", ar: "الجسد: الغذاء والمنبهات", en: "Body: food and stimulants" },
  health: { id: "health", ar: "الصحة العامة", en: "General health", hintAr: "اختر ما ينطبق عليك. هذه أسباب شائعة للتعب تُفحص قبل الحكم بأنه احتراق." },
  life: { id: "life", ar: "الحياة خارج العمل", en: "Life outside work" },
};
const ITEMS: Record<string, Item[]> = { cbiP: CBI_P, cbiW: CBI_W, cbiC: CBI_C, pattern: PATTERN, drivers: DRIVERS.slice(0, 6), drivers2: [...DRIVERS.slice(6), ...RECOVERY], phq: PHQ9, gad: GAD7, sleep: SLEEP, move: MOVE, sun: SUN, habits: HABITS };

const sectionsFor = (a: Answers): string[] => {
  const hasWork = a.work === 0 || a.work === 1;
  return ["intro", "cbiP", ...(hasWork ? ["cbiW"] : []), ...(hasWork && a.clients ? ["cbiC"] : []), "pattern", ...(hasWork ? ["drivers", "drivers2"] : []), "time", "phq", "gad", "sleep", "move", "sun", "body", "habits", "health", "life"];
};
const ready = (id: string, a: Answers, ageOk: boolean): boolean => {
  const hasWork = a.work === 0 || a.work === 1;
  if (id === "intro") return ageOk && a.work !== undefined && (!hasWork || a.clients !== undefined);
  if (id === "time") return a.duration !== undefined && (!hasWork || a.away !== undefined);
  if (id === "body") return a.r["b3"] !== undefined;
  if (id === "health") return a.checkup !== undefined;
  if (id === "life") return a.support !== undefined;
  const items = ITEMS[id] ?? [];
  const list = id === "pattern" && !hasWork ? items.filter((i) => i.scale === "cog") : items;
  return list.every((i) => a.r[i.id] !== undefined);
};

export default function BurnoutAssessment() {
  const { ar, t, dir } = useT();
  const [a, setA] = useState<Answers>(EMPTY_ANSWERS);
  const [ageOk, setAgeOk] = useState(false);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const secs = useMemo(() => sectionsFor(a), [a]);
  const cur = secs[Math.min(step, secs.length - 1)];
  const hasWork = a.work === 0 || a.work === 1;
  const setR = (id: string, v: number) => setA((x) => ({ ...x, r: { ...x.r, [id]: v } }));
  const toggle = (k: "conditions" | "flags" | "stress", id: string) => setA((x) => ({ ...x, [k]: x[k].includes(id) ? x[k].filter((y) => y !== id) : [...x[k], id] }));
  const go = (n: number) => { setStep(n); requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start", behavior: "smooth" })); };
  const restart = () => { setA(EMPTY_ANSWERS); setAgeOk(false); setStep(0); setDone(false); requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" })); };
  const Next = ar ? ArrowLeft : ArrowRight, Prev = ar ? ArrowRight : ArrowLeft;

  if (done) return <div ref={top}><BurnoutResult a={a} onRestart={restart} /></div>;

  const sec = SEC[cur];
  const items = ITEMS[cur] ?? [];
  const list = cur === "pattern" && !hasWork ? items.filter((i) => i.scale === "cog") : items;
  const isLast = step >= secs.length - 1;
  const ok = ready(cur, a, ageOk);
  const pct = (step / secs.length) * 100;
  const qOffset = secs.slice(0, step).reduce((n, id) => n + (ITEMS[id]?.length ?? 0), 0);
  const body = (() => {
    if (cur === "intro") return (
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="flex gap-3 rounded-2xl border border-foreground/10 p-4"><Clock className="mt-1 size-5 shrink-0 text-accent-ink" aria-hidden="true" /><p><b>{t("12 إلى 15 دقيقة", "12 to 15 minutes")}</b><br />{t("نحو 60 إلى 75 سؤالًا في 13 إلى 17 خطوة قصيرة بحسب وضعك.", "About 60 to 75 questions in 13 to 17 short steps, depending on your situation.")}</p></div>
          <div className="flex gap-3 rounded-2xl border border-foreground/10 p-4"><Lock className="mt-1 size-5 shrink-0 text-accent-ink" aria-hidden="true" /><p><b>{t("خاص تمامًا", "Fully private")}</b><br />{t("إجاباتك تبقى في هذه الصفحة. لا تُحفظ ولا تُرسل.", "Your answers stay on this page. Nothing is saved or sent.")}</p></div>
          <div className="flex gap-3 rounded-2xl border border-foreground/10 p-4"><ListChecks className="mt-1 size-5 shrink-0 text-accent-ink" aria-hidden="true" /><p><b>{t("نتيجة تفسيرية", "An explained result")}</b><br />{t("احتراق، أم غيره؟ مع الأسباب والخطوات.", "Burnout or something else? With reasons and steps.")}</p></div>
        </div>
        <Notice tone="watch" title={t("أداة فحص وتوعية، وليست تشخيصًا", "A screening and awareness tool, not a diagnosis")}>
          {t("تعتمد على مقاييس منشورة (مقياس كوبنهاغن للاحتراق وPHQ-9 وGAD-7) مع أسئلة من وضعنا للجسد وبيئة العمل. لا تحل محل الطبيب أو المختص النفسي، ولا تُستخدم لاتخاذ قرارات توظيف أو فصل أو علاج.", "It uses published scales (Copenhagen Burnout Inventory, PHQ-9, GAD-7) plus our own questions on the body and the work environment. It does not replace a doctor or psychologist and must not be used for hiring, firing or treatment decisions.")}
        </Notice>
        <Check2 label={t("أؤكد أن عمري 18 سنة أو أكثر، وأفهم أن النتيجة ليست تشخيصًا طبيًا.", "I confirm I am 18 or older and understand the result is not a medical diagnosis.")} on={ageOk} onChange={setAgeOk} />
        <Question text={t("ما وضعك الآن؟", "What is your situation now?")} opts={WORK_STATUS} value={a.work} onPick={(v) => setA((x) => ({ ...x, work: v, clients: v === 0 || v === 1 ? x.clients : undefined, away: v === 0 || v === 1 ? x.away : undefined }))} />
        {hasWork && <Question text={t("هل تتعامل مباشرة في عملك مع عملاء أو متدربين أو طلاب أو مرضى أو مستفيدين؟", "Do you work directly with clients, trainees, students, patients or service users?")} opts={[{ v: 1, ar: "نعم", en: "Yes" }, { v: 0, ar: "لا", en: "No" }]} value={a.clients === undefined ? undefined : a.clients ? 1 : 0} onPick={(v) => setA((x) => ({ ...x, clients: v === 1 }))} />}
        {a.work === 3 && <Notice tone="good">{t("بما أنك لا تعمل حاليًا، سنقيس الإرهاق الشخصي والمزاج والجسد فقط، ولن ننسب التعب إلى وظيفة.", "Since you are not working now, we measure personal exhaustion, mood and body only, and will not tie tiredness to a job.")}</Notice>}
      </div>
    );
    if (cur === "time") return (
      <div className="space-y-4">
        <Question text={t("منذ متى تشعر بهذا التعب أو الضغط؟", "How long have you felt this tiredness or pressure?")} opts={DURATION} value={a.duration} onPick={(v) => setA((x) => ({ ...x, duration: v }))} />
        {hasWork && <Question text={t("حين تبتعد عن العمل عدة أيام، كإجازة، ماذا يحدث لأعراضك؟", "When you are away from work for several days, what happens to your symptoms?")} opts={AWAY} value={a.away} onPick={(v) => setA((x) => ({ ...x, away: v }))} />}
      </div>
    );
    if (cur === "body") {
      const bmi = bmiOf(a.height, a.weight);
      return (
        <div className="space-y-4">
          <div className="grid gap-3 rounded-2xl border border-foreground/10 bg-card p-4 sm:grid-cols-2 sm:p-5">
            <label className="block text-sm font-bold">{t("الطول بالسنتيمتر (اختياري)", "Height in cm (optional)")}<Input inputMode="numeric" dir="ltr" value={a.height ?? ""} onChange={(e) => setA((x) => ({ ...x, height: e.target.value ? Number(e.target.value.replace(/\D/g, "")) : undefined }))} placeholder="170" /></label>
            <label className="block text-sm font-bold">{t("الوزن بالكيلوجرام (اختياري)", "Weight in kg (optional)")}<Input inputMode="numeric" dir="ltr" value={a.weight ?? ""} onChange={(e) => setA((x) => ({ ...x, weight: e.target.value ? Number(e.target.value.replace(/\D/g, "")) : undefined }))} placeholder="80" /></label>
            {bmi !== null && <p className="text-sm font-semibold text-foreground/70 sm:col-span-2" dir={dir}>{t("مؤشر كتلة الجسم", "BMI")}: <b dir="ltr">{bmi}</b></p>}
          </div>
          <Question n={qOffset + 1} text={WEIGHT_CHANGE.ar} opts={WEIGHT_CHANGE.opts} value={a.r["b3"]} onPick={(v) => setR("b3", v)} />
        </div>
      );
    }
    if (cur === "health") return (
      <div className="space-y-5">
        <fieldset className="space-y-2"><legend className="mb-2 text-sm font-extrabold">{t("هل تعاني حاليًا من:", "Do you currently have:")}</legend>{CONDITIONS.map((c) => <Check2 key={c.id} label={ar ? c.ar : c.en} on={a.conditions.includes(c.id)} onChange={() => toggle("conditions", c.id)} />)}</fieldset>
        <fieldset className="space-y-2"><legend className="mb-2 text-sm font-extrabold">{t("هل لاحظت مؤخرًا:", "Have you noticed recently:")}</legend>{RED_FLAGS.map((c) => <Check2 key={c.id} label={ar ? c.ar : c.en} on={a.flags.includes(c.id)} onChange={() => toggle("flags", c.id)} />)}</fieldset>
        <Question text={t("متى كان آخر فحص دم شامل؟", "When did you last have a full blood check?")} opts={CHECKUP} value={a.checkup} onPick={(v) => setA((x) => ({ ...x, checkup: v }))} />
      </div>
    );
    if (cur === "life") return (
      <div className="space-y-5">
        <fieldset className="space-y-2"><legend className="mb-2 text-sm font-extrabold">{t("هل تمر بأي من هذه الضغوط خارج العمل؟", "Are you under any of these pressures outside work?")}</legend>{STRESSORS.map((c) => <Check2 key={c.id} label={ar ? c.ar : c.en} on={a.stress.includes(c.id)} onChange={() => toggle("stress", c.id)} />)}</fieldset>
        <Question text={t("هل لديك شخص تتحدث معه عن همومك بصراحة؟", "Do you have someone you can talk to openly about your worries?")} opts={SUPPORT} value={a.support} onPick={(v) => setA((x) => ({ ...x, support: v }))} />
      </div>
    );
    const stem = cur === "phq" || cur === "gad" ? t("خلال الأسبوعين الماضيين، كم مرة أزعجتك هذه المشكلة:", "Over the last 2 weeks, how often have you been bothered by:") : null;
    return (
      <div className="space-y-3">
        {stem && <p className="text-sm font-bold text-foreground/70">{stem}</p>}
        {list.map((it, i) => <Question key={it.id} n={qOffset + i + 1} text={ar ? it.ar : it.en} opts={it.opts} value={a.r[it.id]} onPick={(v) => setR(it.id, v)} />)}
      </div>
    );
  })();

  return (
    <div ref={top} className="scroll-mt-28 space-y-5" dir={dir}>
      <Progress value={pct} label={t(`الخطوة ${step + 1} من ${secs.length}`, `Step ${step + 1} of ${secs.length}`)} />
      <header>
        <h2 className="text-xl font-extrabold sm:text-2xl">{ar ? sec.ar : sec.en}</h2>
        {(sec.hintAr || sec.hintEn) && <p className="mt-1 text-sm leading-7 text-foreground/70">{ar ? sec.hintAr : (sec.hintEn ?? sec.hintAr)}</p>}
      </header>
      {body}
      <div className="flex items-center justify-between gap-3 pt-2 print:hidden">
        <Button type="button" variant="ghost" onClick={() => go(step - 1)} disabled={step === 0}><Prev className="size-4" aria-hidden="true" /> {t("السابق", "Back")}</Button>
        {isLast
          ? <Button type="button" disabled={!ok} onClick={() => { setDone(true); }} className="min-w-40">{t("اعرض نتيجتي", "Show my result")}</Button>
          : <Button type="button" disabled={!ok} onClick={() => go(step + 1)} className="min-w-32">{t("التالي", "Next")} <Next className="size-4" aria-hidden="true" /></Button>}
      </div>
      {!ok && <p className="text-center text-xs font-semibold text-foreground/55">{t("أجب عن كل الأسئلة في هذه الخطوة للمتابعة.", "Answer every question in this step to continue.")}</p>}
    </div>
  );
}

// ------------------------------------------------------------------ result
const bandLabel = (b: string, ar: boolean) => ({ low: ar ? "دون الحد" : "Below threshold", mod: ar ? "متوسط" : "Moderate", high: ar ? "مرتفع" : "High" }[b] ?? b);
const barColor = (x: number | null) => (x === null ? "oklch(0.6 0 0)" : x < 50 ? TONE.good.fg : x < 75 ? TONE.watch.fg : TONE.alert.fg);
const PHQ_AR: Record<string, string> = { minimal: "ضئيل", mild: "خفيف", moderate: "متوسط", modsevere: "متوسط إلى شديد", severe: "شديد" };

function BurnoutResult({ a, onRestart }: { a: Answers; onRestart: () => void }) {
  const { ar, t, dir } = useT();
  const r = useMemo(() => computeResult(a), [a]);
  const O = OUTCOMES[r.outcome];
  const T = TONE[r.tone];
  const hasWork = a.work === 0 || a.work === 1;
  const summary = [
    `${ar ? O.ar : O.en}`,
    `${t("الإرهاق الشخصي", "Personal")}: ${r.personal ?? "-"}/100`, hasWork ? `${t("المرتبط بالعمل", "Work-related")}: ${r.work ?? "-"}/100` : "", r.client !== null ? `${t("المرتبط بالناس", "Client-related")}: ${r.client}/100` : "",
    `PHQ-9: ${r.phq}/27, GAD-7: ${r.gad}/21`, `${t("مؤشر الجسد", "Body index")}: ${r.physIndex}/100`, "", ...r.reasons, "", ...r.groups.flatMap((g) => [`# ${g.ar}`, ...g.items.map((x) => `- ${x}`)]),
    "", t("نتيجة فحص وتوعية وليست تشخيصًا. eslam-selmi.com", "A screening and awareness result, not a diagnosis. eslam-selmi.com"),
  ].filter((x, i, arr) => x !== "" || arr[i - 1] !== "").join("\n");
  const total = (m: { ar: string; en: string; v: number | null; color?: string; ours?: boolean }) => (
    <div key={m.en}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm"><span className="font-bold">{ar ? m.ar : m.en}{m.ours && <span className="ms-2 rounded-full border border-foreground/20 px-2 py-0.5 text-[10px] font-bold text-foreground/60">{t("من وضعنا، غير محكّم", "ours, not validated")}</span>}</span><span className="font-extrabold" dir="ltr">{m.v === null ? "-" : Math.round(m.v)}</span></div>
      <Meter value={m.v} color={m.color ?? barColor(m.v)} />
    </div>
  );
  return (
    <div className="space-y-5" dir={dir}>
      {/* verdict */}
      <section className="overflow-hidden rounded-3xl p-6 text-white sm:p-9" style={{ background: NAVY_BG }} aria-labelledby="verdict">
        <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-extrabold" style={{ background: T.bg, color: "white", border: `1px solid ${T.fg}` }}><span className="size-2 rounded-full" style={{ background: T.fg }} />{ar ? T.ar : T.en}</span>
        <h2 id="verdict" className="mt-4 text-2xl font-extrabold leading-10 sm:text-4xl sm:leading-[3rem]">{ar ? O.ar : O.en}</h2>
        <p className="mt-3 max-w-3xl text-base leading-8 text-white/85">{ar ? O.sumAr : O.sumEn}</p>
        <div className={`mt-7 grid gap-4 ${hasWork ? (r.client !== null ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3") : "grid-cols-2"} text-white`}>
          <Gauge value={r.personal} label={t("الإرهاق الشخصي", "Personal")} sub={r.personal === null ? "" : bandLabel(band(r.personal), ar)} color={barColor(r.personal)} marks={[50, 75]} />
          {hasWork && <Gauge value={r.work} label={t("المرتبط بالعمل", "Work-related")} sub={r.work === null ? "" : bandLabel(band(r.work), ar)} color={barColor(r.work)} marks={[50, 75]} />}
          {r.client !== null && <Gauge value={r.client} label={t("المرتبط بالناس", "Client-related")} sub={bandLabel(band(r.client), ar)} color={barColor(r.client)} marks={[50, 75]} />}
          <Gauge value={r.physIndex} label={t("مؤشر الجسد", "Body index")} sub={t("كلما ارتفع كان أفضل", "higher is better")} color={r.physIndex >= 75 ? TONE.good.fg : r.physIndex >= 50 ? TONE.watch.fg : TONE.alert.fg} />
        </div>
      </section>

      {r.safety && (
        <div role="alert" className="rounded-3xl border-2 p-5 sm:p-6" style={{ borderColor: TONE.alert.fg, background: TONE.alert.bg }}>
          <p className="flex items-center gap-2 text-lg font-extrabold"><Phone className="size-5" aria-hidden="true" />{t("لاحظنا إجابة تخص إيذاء النفس، وهذا يهمنا أكثر من أي درجة", "You marked thoughts of self-harm. That matters more than any score")}</p>
          <p className="mt-2 leading-8">{t("ما تمر به ثقيل، ولست مضطرًا لحمله وحدك. تحدث اليوم مع شخص تثق به، واطلب مساعدة مختصة. إن كنت في خطر الآن أو تفكر في إيذاء نفسك فاتصل بالطوارئ فورًا.", "What you are going through is heavy, and you do not have to carry it alone. Talk to someone you trust today and ask for professional help. If you are in danger now, call emergency services immediately.")}</p>
          <ul className="mt-3 grid gap-2 text-sm font-bold sm:grid-cols-2">
            <li className="rounded-xl bg-background/70 p-3">{t("السعودية: 937 (وزارة الصحة) أو 997 للإسعاف", "Saudi Arabia: 937 (Ministry of Health) or 997 for ambulance")}</li>
            <li className="rounded-xl bg-background/70 p-3" dir="rtl">مصر: 08008880700 (الأمانة العامة للصحة النفسية) أو 123 للإسعاف</li>
          </ul>
          <p className="mt-2 text-xs text-foreground/70">{t("وفي أي بلد آخر، اتصل برقم الطوارئ المحلي.", "In any other country, call your local emergency number.")}</p>
        </div>
      )}
      {r.redFlag && !r.safety && <Notice tone="alert" title={t("علامات جسدية تستدعي الطبيب قريبًا", "Physical signs that need a doctor soon")}>{t("اخترت علامة أو أكثر من علامات التحذير الجسدية. اعرضها على طبيب في الأيام القادمة قبل تفسير التعب نفسيًا.", "You ticked one or more physical warning signs. See a doctor in the coming days before explaining the tiredness as psychological.")}</Notice>}

      {/* reasons */}
      <Panel kicker={t("لماذا هذه النتيجة", "Why this result")} title={t("ما الذي بنينا عليه الحكم", "What the verdict rests on")}>
        <ul className="space-y-2.5 leading-8">{r.reasons.map((x, i) => <li key={i} className="flex gap-3"><span className="mt-3 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" /><span>{x}</span></li>)}</ul>
      </Panel>

      {/* burnout picture */}
      <Panel kicker={t("صورة الاحتراق", "The burnout picture")} title={t("ثلاثة أبعاد في تعريف منظمة الصحة العالمية", "The three dimensions in the WHO definition")}>
        <div className="space-y-5">
          {total({ ar: "الإنهاك: الإرهاق الشخصي (مقياس CBI)", en: "Exhaustion: personal (CBI)", v: r.personal })}
          {hasWork && total({ ar: "الإنهاك المرتبط بالعمل (مقياس CBI)", en: "Exhaustion tied to work (CBI)", v: r.work })}
          {r.client !== null && total({ ar: "الإنهاك المرتبط بالناس (مقياس CBI)", en: "Exhaustion tied to people (CBI)", v: r.client })}
          {hasWork && total({ ar: "الابتعاد الذهني عن العمل", en: "Mental distance from work", v: r.dist, ours: true })}
          {hasWork && total({ ar: "ضعف الفاعلية المهنية", en: "Reduced professional efficacy", v: r.eff, ours: true })}
          {total({ ar: "صعوبة التركيز والنسيان", en: "Concentration and memory", v: r.cog, ours: true })}
        </div>
        <p className="mt-5 text-sm leading-7 text-foreground/70">{t("الخط الرأسي عند 50 هو الحد الذي يُستخدم عادة لبدء الاهتمام بدرجة CBI، وعند 75 مستوى مرتفع. هذه حدود شائعة الاستخدام، وليست حدًا طبيًا فاصلًا.", "The mark at 50 is the commonly used threshold for CBI attention, and 75 is high. These are common conventions, not a medical cut-off.")}</p>
      </Panel>

      {/* mood */}
      <Panel kicker={t("هل المشكلة شيء آخر؟", "Could it be something else?")} title={t("المزاج والقلق", "Mood and anxiety")}>
        <div className="grid gap-6 sm:grid-cols-2">
          <div><div className="mb-1.5 flex justify-between text-sm"><b>PHQ-9 {t("(اكتئاب)", "(depression)")}</b><span className="font-extrabold" dir="ltr">{r.phq} / 27</span></div><Meter value={r.phq} max={27} marks={[5, 10, 15, 20]} color={r.phq >= 10 ? TONE.alert.fg : r.phq >= 5 ? TONE.watch.fg : TONE.good.fg} /><p className="mt-2 text-sm text-foreground/75">{t("المستوى", "Level")}: <b>{PHQ_AR[phqBand(r.phq)]}</b></p></div>
          <div><div className="mb-1.5 flex justify-between text-sm"><b>GAD-7 {t("(قلق)", "(anxiety)")}</b><span className="font-extrabold" dir="ltr">{r.gad} / 21</span></div><Meter value={r.gad} max={21} marks={[5, 10, 15]} color={r.gad >= 10 ? TONE.alert.fg : r.gad >= 5 ? TONE.watch.fg : TONE.good.fg} /><p className="mt-2 text-sm text-foreground/75">{t("المستوى", "Level")}: <b>{PHQ_AR[gadBand(r.gad)]}</b></p></div>
        </div>
        <p className="mt-5 text-sm leading-7 text-foreground/70">{t("الإنهاك والاكتئاب يتشابهان في أعراض كثيرة، ولا يتفق الباحثون على حد فاصل بينهما. لذلك لا نحكم بواحد منهما من درجة واحدة. الدرجة 10 فأكثر في أي من المقياسين هي النقطة التي يوصي معها واضعو المقياسين بتقييم مهني.", "Exhaustion and depression share many symptoms and researchers do not agree on a clean line between them, so no single score decides. A score of 10 or more on either scale is where the authors suggest a professional assessment.")}</p>
      </Panel>

      {/* body */}
      <Panel kicker={t("الجانب الجسدي", "The physical side")} title={t("ما يفعله جسدك في هذا الإرهاق", "What your body adds to this exhaustion")}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {r.domains.map((d) => {
            const tone = d.st === 0 ? "good" : d.st === 1 ? "watch" : "alert";
            return (
              <div key={d.id} className="rounded-2xl border p-4" style={{ borderColor: TONE[tone].fg, background: TONE[tone].bg }}>
                <p className="flex items-center justify-between gap-2 text-sm font-extrabold"><span>{ar ? d.ar : d.en}</span><span className="rounded-full px-2 py-0.5 text-[11px]" style={{ background: TONE[tone].fg, color: "white" }}>{d.st === 0 ? t("جيد", "Good") : d.st === 1 ? t("انتبه", "Watch") : t("مؤثر", "Likely a factor")}</span></p>
                {d.noteAr && <p className="mt-1 text-xs text-foreground/70">{d.noteAr}</p>}
              </div>
            );
          })}
        </div>
        {r.bmi !== null && <p className="mt-4 text-sm text-foreground/75">{t("مؤشر كتلة الجسم", "BMI")}: <b dir="ltr">{r.bmi}</b> {t("(تقريبي: لا يفرّق بين الدهون والعضل)", "(approximate: it cannot tell fat from muscle)")}</p>}
        <p className="mt-3 text-xs leading-6 text-foreground/60">{t("مؤشر الجسد يلخص ستة مجالات (النوم والحركة والضوء والوزن والغذاء والصحة العامة). هو أداة تنظيم لك وليس قياسًا طبيًا.", "The body index summarises six areas. It is an organising aid for you, not a medical measurement.")}</p>
      </Panel>

      {/* drivers */}
      {hasWork && (
        <Panel kicker={t("بيئة العمل", "Work environment")} title={t("ما الذي يرهقك في العمل أكثر", "What wears you down most at work")}>
          <div className="space-y-4">{r.drivers.map((d) => <div key={d.id}><div className="mb-1.5 flex justify-between text-sm"><b>{ar ? d.ar : d.en}</b><span className="font-extrabold" dir="ltr">{Math.round(d.score)}</span></div><Meter value={d.score} marks={[50, 75]} color={d.score >= 75 ? TONE.alert.fg : d.score >= 50 ? TONE.watch.fg : TONE.good.fg} /></div>)}</div>
          <p className="mt-4 text-sm leading-7 text-foreground/70">{t("المجالات الستة مبنية على أبحاث ماسلاك وليتر عن بيئة العمل، وأسئلتنا من وضعنا. كلما ارتفع الشريط زاد ثقل هذا المجال عليك.", "The six areas follow Maslach and Leiter's work on worklife. The questions are ours. A higher bar means a heavier load.")}</p>
        </Panel>
      )}

      {/* actions */}
      <div className="grid gap-4 lg:grid-cols-2">
        {r.groups.map((g, i) => (
          <Panel key={g.id} kicker={String(i + 1).padStart(2, "0")} title={ar ? g.ar : g.en} className={i === 0 ? "lg:col-span-2" : ""}>
            <ul className="space-y-3 leading-8">{g.items.map((x, k) => <li key={k} className="flex gap-3"><span className="mt-3 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" /><span>{x}</span></li>)}</ul>
          </Panel>
        ))}
      </div>

      {/* honesty */}
      <Panel kicker={t("بكل صراحة", "In plain terms")} title={t("ما الذي تقيسه هذه الأداة وما الذي لا تقيسه", "What this tool measures and what it does not")}>
        <ul className="space-y-2 text-sm leading-7">
          <li className="flex gap-3"><ShieldCheck className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("مقياس كوبنهاغن وPHQ-9 وGAD-7 أدوات علمية منشورة ومحكّمة. لكن ترجمتنا العربية لها غير رسمية ولم نختبرها إحصائيًا.", "The Copenhagen inventory, PHQ-9 and GAD-7 are published, validated instruments. Our Arabic wording of them is unofficial and has not been tested statistically.")}</li>
          <li className="flex gap-3"><AlertTriangle className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("أسئلة الابتعاد الذهني والفاعلية والتركيز وبيئة العمل والجسد من وضعنا، مبنية على أدبيات علمية لكنها غير محكّمة. نعرضها لتفسير الصورة وليس لإصدار حكم.", "The items on mental distance, efficacy, concentration, work environment and the body are ours: grounded in the literature but not validated. They help explain the picture, not decide it.")}</li>
          <li className="flex gap-3"><AlertTriangle className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("قاعدة الحكم النهائي (الاحتراق أو غيره) من وضعنا وتجمع الدرجات أعلاه بمنطق معلن. لم نختبرها على عيّنة. استخدمها بوصفها مدخلًا لحديث مع مختص.", "The final decision rule (burnout or something else) is ours and combines the scores above in a stated way. It has not been tested on a sample. Use it as a starting point for a conversation with a professional.")}</li>
          <li className="flex gap-3"><Lock className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("لا تُحفظ إجاباتك ولا تغادر هذه الصفحة.", "Your answers are not stored and never leave this page.")}</li>
        </ul>
        <details className="mt-5 rounded-2xl border border-foreground/10 p-4">
          <summary className="cursor-pointer text-sm font-extrabold">{t("المصادر", "Sources")}</summary>
          <ul className="mt-3 space-y-3 text-sm leading-7">
            {SOURCES.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-extrabold text-accent-ink underline underline-offset-4">{ar ? s.ar : s.en}<ExternalLink className="size-3.5" aria-hidden="true" /></a><br /><span className="text-foreground/75">{s.use}</span><br /><span className="text-xs text-foreground/60">{s.status}</span></li>)}
          </ul>
          <p className="mt-3 text-xs text-foreground/60">{t("للاستشهاد بـ CBI: Borritz M et al. Scandinavian Journal of Public Health, 2006; 34: 49-58.", "To cite the CBI: Borritz M et al. Scandinavian Journal of Public Health, 2006; 34: 49-58.")}</p>
        </details>
      </Panel>

      <div className="flex flex-wrap gap-3 print:hidden">
        <Button type="button" onClick={async () => { if (await copyText(summary)) toast.success(t("تم نسخ الملخص", "Summary copied")); else toast.error(t("تعذر النسخ", "Copy failed")); }}><Copy className="size-4" aria-hidden="true" /> {t("انسخ الملخص", "Copy summary")}</Button>
        <Button type="button" variant="outline" onClick={() => window.print()}><Printer className="size-4" aria-hidden="true" /> {t("اطبع أو احفظ PDF", "Print or save as PDF")}</Button>
        <Button type="button" variant="ghost" onClick={onRestart}><RotateCcw className="size-4" aria-hidden="true" /> {t("ابدأ من جديد", "Start over")}</Button>
      </div>
    </div>
  );
}
