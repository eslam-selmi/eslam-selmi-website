import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Flag, ChevronLeft, ChevronRight, BookOpen, Timer, History, Lightbulb, Search, KeyRound, ListX, Clock, AlertTriangle, Route } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

import { appConfirm } from "@/lib/app-dialog";
// New tables and functions are not in the generated types yet.
const db = supabase as any;

type Q = { id: string; stem: string; domain: string; options: string[] };
type Started = { attempt_id: string; duration_s: number; questions: Q[] };
type Review = { id: string; domain: string; standard: string; correct_shown_index: number | null; explanation: string | null };
type Result = { score: number; total: number; domain_scores: Record<string, number>; standard_scores: Record<string, { ok: number; total: number }>; review: Review[] };
const GUIDE_URL = "https://media.etec.gov.sa/media/n4tgwnff/%D8%AF%D9%84%D9%8A%D9%84-%D8%A7%D9%84%D9%85%D8%AA%D9%82%D8%AF%D9%85-%D9%84%D8%A7%D8%AE%D8%AA%D8%A8%D8%A7%D8%B1-%D8%A7%D9%84%D8%B1%D8%AE%D8%B5%D8%A9-%D8%A7%D9%84%D9%85%D9%87%D9%86%D9%8A%D8%A9-%D9%84%D9%84%D9%85%D8%AF%D8%B1%D8%A8%D9%8A%D9%86.pdf";
type Card = { standard_id: string; title: string; domain: string; weight_pct: number; source_coverage: string; active_questions?: number; key_points: { text: string; source: { title: string; url: string } }[]; common_trap?: string; reading: { title: string; url: string }[] };
type Past = { id: string; submitted_at: string; score: number; count: number };

const L = "أبجد";

export function ExamTool({ ar }: { ar: boolean }) {
  const t = (a: string, b: string) => (ar ? a : b);
  const [tab, setTab] = useState<"practice" | "study" | "tips" | "history">("practice");
  return (
    <div className="space-y-4" dir={ar ? "rtl" : "ltr"}>
      <div className="dash-card p-4 text-sm">
        <b>{t("أسئلة تدريبية أصلية، وليست أسئلة الامتحان الفعلي.", "Original practice questions, not the actual exam.")}</b>{" "}
        {t("المجموعة الحالية مسودة قيد المراجعة ولا تغطي كل المعايير. النتيجة للتدريب فقط ولا تتنبأ بالنجاح. العدد والوقت إعدادات تدريب وليست رسمية.",
          "The current set is a draft under review and does not cover every standard. Scores are for practice only and do not predict passing. Count and time are practice settings, not official.")}
      </div>
      <div className="flex gap-2 flex-wrap">
        {([["practice", t("التدريب", "Practice"), Timer], ["study", t("المذاكرة", "Study"), BookOpen], ["tips", t("نصائح وحيل الاختبار", "Exam tips and tricks"), Lightbulb], ["history", t("محاولاتي", "My attempts"), History]] as const).map(([id, label, Icon]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`h-10 px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 border ${tab === id ? "bg-[var(--gold)] text-black border-transparent" : "border-white/15"}`}><Icon className="w-4 h-4" />{label}</button>
        ))}
      </div>
      {tab === "practice" ? <Practice ar={ar} /> : tab === "study" ? <Study ar={ar} /> : tab === "tips" ? <Tips ar={ar} /> : <HistoryList ar={ar} />}
    </div>
  );
}

function Practice({ ar }: { ar: boolean }) {
  const t = (a: string, b: string) => (ar ? a : b);
  const [count, setCount] = useState(20);
  const [minutes, setMinutes] = useState(30);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [run, setRun] = useState<Started | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  async function start() {
    setBusy(true); setErr(null);
    const { data, error } = await db.rpc("start_exam", { p_count: count, p_duration_s: Math.round(minutes * 60) });
    setBusy(false);
    if (error) return setErr(error.message.includes("no approved") ? t("لا توجد أسئلة معتمدة متاحة بعد.", "No approved questions are available yet.") : t("تعذّر بدء التدريب.", "Could not start practice."));
    setResult(null); setTimedOut(false); setRun(data as Started);
  }
  if (result) return <ResultView ar={ar} r={result} timedOut={timedOut} onAgain={() => { setResult(null); setRun(null); }} />;
  if (run) return <Run ar={ar} run={run} onDone={(r, to) => { setTimedOut(to); setResult(r); setRun(null); }} />;
  return (
    <div className="dash-card p-5 space-y-3">
      <h2 className="font-bold text-lg">{t("إعداد التدريب", "Practice setup")}</h2>
      <div className="flex gap-3 flex-wrap">
        <label className="text-sm space-y-1 block">{t("عدد الأسئلة", "Questions")}
          <input type="number" min={5} max={200} value={count} onChange={(e) => setCount(Math.max(5, Math.min(200, +e.target.value || 5)))} className="block h-11 w-32 rounded-xl bg-white/5 border border-white/10 px-3" /></label>
        <label className="text-sm space-y-1 block">{t("الوقت بالدقائق", "Minutes")}
          <input type="number" min={5} max={240} value={minutes} onChange={(e) => setMinutes(Math.max(5, Math.min(240, +e.target.value || 5)))} className="block h-11 w-32 rounded-xl bg-white/5 border border-white/10 px-3" /></label>
      </div>
      <p className="text-xs opacity-70">{t("لو طلبت أكثر من الأسئلة المتاحة يُقلَّل العدد تلقائيًا. الأسئلة غير المعتمدة لا تظهر.", "If you ask for more than is available, the count is reduced. Unapproved questions are never shown.")}</p>
      {err && <p className="text-sm text-red-300">{err}</p>}
      <button type="button" disabled={busy} onClick={start} className="h-11 px-5 rounded-xl bg-[var(--gold)] text-black font-bold text-sm inline-flex items-center gap-2">{busy && <Loader2 className="w-4 h-4 animate-spin" />}{t("ابدأ التدريب", "Start practice")}</button>
    </div>
  );
}

function Run({ ar, run, onDone }: { ar: boolean; run: Started; onDone: (r: Result, timedOut: boolean) => void }) {
  const t = (a: string, b: string) => (ar ? a : b);
  // Sections follow the exam domains, in the order they first appear. Time per section defaults to the total time split by question count.
  const sections = useMemo(() => {
    const order: string[] = [];
    run.questions.forEach((q) => { if (!order.includes(q.domain)) order.push(q.domain); });
    return order.map((d) => ({ domain: d, idx: run.questions.map((q, k) => (q.domain === d ? k : -1)).filter((k) => k >= 0) }));
  }, [run]);
  const secSeconds = useMemo(() => sections.map((s) => Math.max(60, Math.round((run.duration_s * s.idx.length) / run.questions.length))), [sections, run]);
  const [sec, setSec] = useState(0);
  const secRef = useRef(0);
  const [i, setI] = useState(sections[0].idx[0]);
  const [ans, setAns] = useState<Record<string, number>>({});
  const [flag, setFlag] = useState<Set<string>>(new Set());
  const flagRef = useRef<Set<string>>(new Set());
  flagRef.current = flag;
  const endAt = useRef(Date.now() + secSeconds[0] * 1000);
  const [left, setLeft] = useState(secSeconds[0]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [asking, setAsking] = useState(false);
  const done = useRef(false);
  const ansRef = useRef<Record<string, number>>({});
  const frozen = useRef<Record<string, number> | null>(null); // exact payload captured at expiry, reused by every retry
  const [expired, setExpired] = useState(false);
  const [finished, setFinished] = useState(false);
  if (!frozen.current) ansRef.current = ans; // timer callback must read the latest answers, not the first render's empty object
  const q = run.questions[i];
  const cur = sections[sec];
  const last = sec === sections.length - 1;

  async function submit(timeout: boolean) {
    if (done.current) return;
    done.current = true; setBusy(true); setErr(false);
    const { data, error } = await db.rpc("submit_exam", { p_attempt: run.attempt_id, p_answers: frozen.current ?? ansRef.current });
    if (error) { done.current = false; setBusy(false); setErr(true); return; }
    onDone(data as Result, timeout || frozen.current !== null); // a retry after the time ran out is still a timed-out attempt
  }
  // Locks the current section for good, stops its timer and moves on. The last section submits the exam.
  function closeSection(auto: boolean) {
    const n = secRef.current;
    if (n >= sections.length - 1) {
      setFinished(true);
      if (auto) { frozen.current = { ...ansRef.current }; setExpired(true); }
      void submit(auto);
      return;
    }
    secRef.current = n + 1; setSec(n + 1);
    setI(sections[n + 1].idx[0]);
    endAt.current = Date.now() + secSeconds[n + 1] * 1000; setLeft(secSeconds[n + 1]);
  }
  async function askFinish() {
    if (asking || finished) return;
    setAsking(true);
    const ids = cur.idx.map((k) => run.questions[k].id);
    const un = ids.filter((id) => ansRef.current[id] === undefined).length;
    const fl = ids.filter((id) => flagRef.current.has(id)).length;
    const ok = await appConfirm({
      title: last ? t("تسليم الامتحان", "Submit the exam") : t("إنهاء القسم", "Finish the section"),
      message: last
        ? t("هذا آخر قسم. بعد التسليم لا يمكن تعديل أي إجابة.", "This is the last section. You cannot change any answer after submitting.")
        : t("بعد إنهاء القسم يُغلق ولا يمكن الرجوع إليه، ويتوقف وقته وتنتقل إلى القسم التالي.", "Once finished, the section is locked, its timer stops and you move to the next section."),
      stats: [{ label: t("بدون إجابة", "Unanswered"), value: un }, { label: t("معلّمة للمراجعة", "Flagged"), value: fl }],
      confirmLabel: last ? t("تسليم الامتحان", "Submit exam") : t("إنهاء القسم", "Finish section"),
      cancelLabel: t("العودة للأسئلة", "Back to questions"), tone: "default",
    });
    setAsking(false);
    if (ok) closeSection(false);
  }
  useEffect(() => {
    const h = setInterval(() => {
      if (done.current) return;
      const s = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(s);
      if (s <= 0) closeSection(true);
    }, 500);
    return () => clearInterval(h);
    // eslint-disable-next-line
  }, []);
  const mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, "0");
  const pos = cur.idx.indexOf(i);
  const goto = (k: number) => { if (!finished) setI(k); };
  return (
    <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)] items-start">
      <aside className="dash-card p-4 space-y-4 lg:sticky lg:top-24">
        <div className="space-y-1">
          <div className="text-xs opacity-70">{t(`القسم ${sec + 1} من ${sections.length}`, `Section ${sec + 1} of ${sections.length}`)}</div>
          <div className="font-bold leading-snug">{cur.domain}</div>
          <div className={`font-bold tabular-nums text-3xl ${left < 60 ? "text-red-300" : "text-[var(--gold)]"}`} dir="ltr">{mm}:{ss}</div>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {cur.idx.map((k, n) => {
            const x = run.questions[k];
            return (
              <button key={x.id} type="button" onClick={() => goto(k)} aria-label={t(`سؤال ${n + 1}`, `Question ${n + 1}`)}
                className={`h-10 rounded-lg text-xs border relative ${k === i ? "ring-2 ring-[var(--gold)]" : ""} ${ans[x.id] !== undefined ? "bg-emerald-500/20 border-emerald-400/40" : "border-white/15"} ${flag.has(x.id) ? "border-amber-400" : ""}`}>
                {n + 1}{flag.has(x.id) && <span aria-hidden className="absolute -top-1.5 -end-1.5 grid h-4 w-4 place-items-center rounded-full bg-amber-400 text-[#0b1736] shadow ring-2 ring-[#0b1736]"><Flag className="h-2.5 w-2.5" fill="currentColor" /></span>}
              </button>
            );
          })}
        </div>
        <ol className="space-y-1.5 text-xs">
          {sections.map((s, n) => (
            <li key={s.domain} className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 border ${n === sec ? "border-[var(--gold)]/60 bg-[var(--gold)]/10" : "border-white/10"} ${n < sec ? "opacity-60" : ""}`}>
              <span className="truncate">{s.domain}</span>
              <span className="shrink-0 opacity-80">{n < sec ? t("مُغلق", "Locked") : `${Math.round(secSeconds[n] / 60)} ${t("د", "min")}`}</span>
            </li>
          ))}
        </ol>
        <button type="button" disabled={busy || asking} onClick={askFinish} className="h-11 w-full rounded-xl bg-[var(--gold)] text-black font-bold text-sm inline-flex items-center justify-center gap-2">
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}{last ? t("إنهاء وتسليم الامتحان", "Finish and submit exam") : t("إنهاء القسم", "Finish section")}
        </button>
      </aside>
      <div className="dash-card p-5 space-y-3">
        <div className="text-sm opacity-70">{t(`سؤال ${pos + 1} من ${cur.idx.length} في هذا القسم`, `Question ${pos + 1} of ${cur.idx.length} in this section`)}</div>
        <p className="text-lg leading-8">{q.stem}</p>
        {q.options.map((o, k) => (
          <button key={k} type="button" disabled={expired || finished} onClick={() => { if (!frozen.current) setAns((a) => ({ ...a, [q.id]: k })); }} className={`w-full text-start disabled:opacity-70 flex gap-3 items-start rounded-xl border p-3 ${ans[q.id] === k ? "border-emerald-400 bg-emerald-500/15" : "border-white/15"}`}>
            <span className="w-7 h-7 shrink-0 rounded-full border border-white/30 grid place-items-center text-xs">{ar ? L[k] : String.fromCharCode(65 + k)}</span><span>{o}</span>
          </button>
        ))}
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" onClick={() => setFlag((f) => { const n = new Set(f); if (n.has(q.id)) n.delete(q.id); else n.add(q.id); return n; })} className="h-10 px-3 rounded-xl border border-white/15 text-sm inline-flex items-center gap-1.5"><Flag className="w-4 h-4" />{flag.has(q.id) ? t("إلغاء العلامة", "Unflag") : t("علّم للمراجعة", "Flag for review")}</button>
          <button type="button" disabled={pos === 0} onClick={() => goto(cur.idx[pos - 1])} className="h-10 px-3 rounded-xl border border-white/15 text-sm inline-flex items-center gap-1 disabled:opacity-40"><ChevronRight className="w-4 h-4 ltr:hidden" /><ChevronLeft className="w-4 h-4 rtl:hidden" />{t("السابق", "Previous")}</button>
          <button type="button" disabled={pos === cur.idx.length - 1} onClick={() => goto(cur.idx[pos + 1])} className="h-10 px-3 rounded-xl border border-white/15 text-sm inline-flex items-center gap-1 disabled:opacity-40">{t("التالي", "Next")}<ChevronLeft className="w-4 h-4 ltr:hidden" /><ChevronRight className="w-4 h-4 rtl:hidden" /></button>
        </div>
        {err && (
          <div className="space-y-2">
            <p className="text-sm text-red-300">{t("تعذّر التسليم. إجاباتك ما زالت هنا، حاول مرة ثانية.", "Could not submit. Your answers are still here; try again.")}</p>
            <button type="button" onClick={() => submit(frozen.current !== null)} className="h-10 px-4 rounded-xl border border-white/20 text-sm">{t("إعادة المحاولة", "Try again")}</button>
          </div>
        )}
      </div>
    </div>
  );
}

function ResultView({ ar, r, timedOut, onAgain }: { ar: boolean; r: Result; timedOut: boolean; onAgain: () => void }) {
  const t = (a: string, b: string) => (ar ? a : b);
  const rows = useMemo(() => Object.entries(r.standard_scores || {}).sort((a, b) => (+(a[1].total < 2) - +(b[1].total < 2)) || (a[1].ok / a[1].total - b[1].ok / b[1].total)), [r]);
  const wrong = r.review.filter((x) => x.correct_shown_index !== null);
  return (
    <div className="space-y-4">
      <div className="dash-card p-5 space-y-2">
        <h2 className="font-bold text-lg">{t("نتيجة التدريب", "Practice result")}</h2>
        <div className="text-4xl font-extrabold" dir="ltr">{r.score} / {r.total}</div>
        <p className="text-sm opacity-70">{timedOut ? t("انتهى الوقت وتم التسليم تلقائيًا. ", "Time ran out and your answers were submitted. ") : ""}{t("نتيجة تدريب على عيّنة أسئلة، وليست توقعًا لنتيجة الامتحان.", "A practice result on a sample of questions, not a prediction of the exam.")}</p>
      </div>
      <div className="dash-card p-5 space-y-2">
        <h3 className="font-bold">{t("نقاط الضعف حسب المعيار", "Weak points by standard")}</h3>
        {rows.map(([k, v]) => {
          const small = v.total < 2; const p = v.ok / v.total;
          return (<div key={k} className="flex justify-between gap-3 text-sm border-t border-white/10 pt-2"><span>{k}</span><span dir="ltr">{v.ok}/{v.total}</span>
            <span className="text-xs">{small ? t("العيّنة صغيرة", "Sample too small") : p < 0.5 ? t("راجعه أولًا", "Review first") : p < 0.8 ? t("يحتاج تثبيتًا", "Needs reinforcing") : t("جيد", "Good")}</span></div>);
        })}
        <p className="text-xs opacity-60">{t("لا يُصنَّف المعيار الذي ظهر له سؤال واحد فقط.", "A standard with only one question is not rated.")}</p>
      </div>
      <div className="dash-card p-5 space-y-2">
        <h3 className="font-bold">{t("حسب المحور", "By domain")}</h3>
        {Object.entries(r.domain_scores || {}).map(([k, v]) => <div key={k} className="text-sm flex justify-between"><span>{k}</span><span dir="ltr">{v}</span></div>)}
      </div>
      <div className="dash-card p-5 space-y-2">
        <h3 className="font-bold">{t("مراجعة", "Review")}</h3>
        {wrong.length === 0 ? <p className="text-sm">{t("لا توجد بيانات مراجعة.", "No review data.")}</p> : wrong.map((x) => x.explanation ? <p key={x.id} className="text-sm border-t border-white/10 pt-2"><b>{x.standard}</b> {x.explanation}</p> : null)}
      </div>
      <button type="button" onClick={onAgain} className="h-11 px-5 rounded-xl bg-[var(--gold)] text-black font-bold text-sm">{t("تدريب جديد", "New practice")}</button>
    </div>
  );
}

const TIPS: { icon: typeof Search; ar: [string, string, string[]]; en: [string, string, string[]] }[] = [
  { icon: Search, ar: ["اقرأ السؤال كما هو", "ابدأ بما يطلبه السؤال فعلًا قبل أن تنظر إلى الخيارات.", ["اقرأ السطر الأخير من السؤال أولًا لتعرف المطلوب.", "ثم اقرأ الموقف كاملًا، واكتب في ذهنك المشكلة الأساسية.", "لا تفترض معلومات غير مذكورة في الموقف."]], en: ["Read the question as written", "Start with what the question actually asks before you look at the options.", ["Read the last line first to know what is asked.", "Then read the whole situation and name the core problem.", "Do not assume facts the situation does not give."]] },
  { icon: KeyRound, ar: ["التقط الكلمات المفتاحية", "كلمات مثل «الأولى» و«الأنسب» و«أول خطوة» و«باستثناء» تغيّر الإجابة.", ["ضع خطًا ذهنيًا تحت كلمة الطلب: أولًا، أفضل، الأنسب، غير صحيح.", "انتبه للنفي، فهو يقلب المطلوب.", "لاحظ المرحلة المذكورة: تحليل، تصميم، تنفيذ، أم قياس."]], en: ["Catch the key words", "Words such as first, best, most appropriate and except change the answer.", ["Mark the ask word in your head: first, best, most appropriate, incorrect.", "Watch for negatives, they flip the question.", "Notice the stage named: analysis, design, delivery or evaluation."]] },
  { icon: ListX, ar: ["استبعد قبل أن تختار", "إلغاء الخيارات الضعيفة أسهل من البحث عن الصحيح مباشرة.", ["احذف الخيار الذي يخالف المبدأ أو يقفز فوق خطوة.", "احذف الخيار المطلق الذي يستخدم «دائمًا» أو «أبدًا» دون سبب.", "قارن ما بقي من الخيارات بالمطلوب في السؤال وحده."]], en: ["Eliminate before you choose", "Removing weak options is easier than hunting for the right one.", ["Drop the option that breaks a principle or skips a step.", "Drop absolute options with always or never and no reason.", "Compare what is left against the ask of the question only."]] },
  { icon: Route, ar: ["أسئلة المواقف", "في الموقف العملي اسأل: ما الخطوة الصحيحة الآن، وليس ما أفضل شيء عمومًا.", ["حدد دورك في الموقف: مدرب، مصمم، أم مقيّم.", "اختر الإجراء الذي يعالج السبب، لا العَرَض.", "الإجراء الأنسب غالبًا يبني على بيانات، لا على انطباع."]], en: ["Scenario questions", "In a work scenario ask what is the right step now, not what is best in general.", ["Name your role in the scenario: trainer, designer or evaluator.", "Choose the action that treats the cause, not the symptom.", "The most suitable action usually rests on data, not on impression."]] },
  { icon: Clock, ar: ["إدارة الوقت", "وزّع وقتك على القسم، ولا تتوقف عند سؤال واحد.", ["اعرف وقت كل قسم من العدّاد الجانبي قبل أن تبدأ.", "إن تأخرت في سؤال، اختر أقرب إجابة وعلّمه وانتقل.", "اترك دقائق أخيرة لمراجعة المعلّم قبل إنهاء القسم."]], en: ["Time management", "Spread your time over the section and do not stall on one question.", ["Know each section's time from the side timer before you start.", "If a question takes too long, pick the closest answer, flag it and move on.", "Keep the last minutes for flagged questions before you finish the section."]] },
  { icon: Flag, ar: ["استخدم العلامة بذكاء", "العلامة للأسئلة التي ستعود لها، وليست للهروب منها.", ["علّم السؤال الذي بين خيارين فقط.", "أجب دائمًا قبل أن تعلّم، فالسؤال بلا إجابة يخسر.", "عند «إنهاء القسم» ستعرف عدد المعلّم وغير المجاب."]], en: ["Use the flag wisely", "The flag is for questions you will return to, not for escaping them.", ["Flag a question when you are between two options.", "Always answer before you flag, an empty answer scores nothing.", "At Finish section you will see how many are flagged and unanswered."]] },
  { icon: AlertTriangle, ar: ["فخاخ شائعة", "أخطاء تتكرر في أسئلة المواقف التدريبية.", ["اختيار الحل الأسرع بدل الأنسب للمرحلة.", "تجاوز تحليل الاحتياج والانتقال إلى تصميم المحتوى.", "الخلط بين رضا المتدربين وقياس أثر التدريب على الأداء."]], en: ["Common traps", "Mistakes that repeat in training scenario questions.", ["Picking the fastest fix instead of the one that fits the stage.", "Skipping needs analysis and jumping to content design.", "Confusing trainee satisfaction with measuring impact on performance."]] },
];

function Tips({ ar }: { ar: boolean }) {
  const t = (a: string, b: string) => (ar ? a : b);
  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-3xl border border-[var(--gold)]/30 bg-gradient-to-br from-[#0b1736] to-[#0d2a4a] p-6 text-white">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[var(--gold)]/40 bg-[var(--gold)]/15 text-[var(--gold)]"><Lightbulb className="h-6 w-6" /></div>
          <div>
            <h2 className="text-xl font-bold" style={{ color: "#fff" }}>{t("نصائح وحيل الاختبار", "Exam tips and tricks")}</h2>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: "rgba(255,255,255,.75)" }}>{t("طرق عملية لقراءة السؤال وإدارة الوقت، تنطبق على أي اختبار مواقف. هذه نصائح عامة للتدريب، وليست من الامتحان الفعلي.", "Practical ways to read a question and manage time, for any scenario exam. These are general practice tips, not from the actual exam.")}</p>
          </div>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {TIPS.map((x, n) => {
          const [title, lead, pts] = ar ? x.ar : x.en;
          return (
            <section key={n} className="dash-card p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--gold)]/40 bg-[var(--gold)]/15 text-[var(--gold)]"><x.icon className="h-5 w-5" /></div>
                <h3 className="font-bold">{title}</h3>
                <span className="ms-auto text-2xl font-extrabold text-white/15" aria-hidden>{String(n + 1).padStart(2, "0")}</span>
              </div>
              <p className="text-sm opacity-80">{lead}</p>
              <ul className="space-y-1.5 text-sm">{pts.map((p, j) => <li key={j} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />{p}</li>)}</ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Study({ ar }: { ar: boolean }) {
  const t = (a: string, b: string) => (ar ? a : b);
  const [cards, setCards] = useState<Card[] | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let dead = false;
    supabase.storage.from("tool-assets").download("exam/study_cards.json").then(async ({ data, error }) => {
      if (dead) return;
      if (error || !data) return setErr(true);
      try { setCards(JSON.parse(await data.text()).cards as Card[]); } catch { setErr(true); }
    });
    return () => { dead = true; };
  }, []);
  if (err) return <div className="dash-card p-4 text-sm">{t("تعذّر تحميل مادة المذاكرة.", "Could not load the study material.")}</div>;
  if (!cards) return <div className="dash-card p-6"><Loader2 className="w-5 h-5 animate-spin" /></div>;
  const cov: Record<string, string> = { covered: t("مصادر موثقة", "Sourced"), partial: t("مصادر جزئية", "Partial sources"), uncovered: t("لا مصدر موثق", "No verified source") };
  return (
    <div className="space-y-3">
      <p className="text-xs opacity-70">{t("الأوزان المعروضة هي أوزان المعايير في دليل المتقدم الرسمي. أسئلة التدريب هنا غير موزعة بهذه الأوزان، وعددها في كل معيار محدود.", "Weights shown are the standard weights in the official applicant guide. The practice questions here are not distributed by these weights, and each standard has only a few.")}</p>
      {cards.map((c) => (
        <div key={c.standard_id} className="dash-card p-5 space-y-2">
          <div className="flex justify-between gap-2 flex-wrap"><h3 className="font-bold">{c.standard_id} {c.title}</h3><span className="text-xs border border-white/15 rounded-md px-2 py-0.5">{cov[c.source_coverage] || c.source_coverage}</span></div>
          <div className="text-xs opacity-60">{c.domain} | {t("الوزن في الدليل الرسمي", "Official guide weight")} {c.weight_pct}% <a className="underline" href={`${GUIDE_URL}#page=${Number(c.standard_id.split(".")[0]) <= 5 ? 5 : 6}`} target="_blank" rel="noopener noreferrer">({t("دليل المتقدم 1447-2026، ص", "Applicant guide 1447-2026, p.")}{Number(c.standard_id.split(".")[0]) <= 5 ? 5 : 6})</a></div>
          {c.source_coverage !== "covered" && <p className="text-xs opacity-70">{t("المادة الموثقة لهذا المعيار محدودة.", "Limited verified material for this standard.")}</p>}
          <ul className="list-disc ps-5 space-y-1 text-sm">{c.key_points.map((k, n) => <li key={n}>{k.text} <a className="underline text-xs" href={k.source.url} target="_blank" rel="noopener noreferrer">({k.source.title})</a></li>)}</ul>
          {c.common_trap && <p className="text-sm"><b>{t("فخ شائع:", "Common trap:")}</b> {c.common_trap}</p>}
        </div>
      ))}
    </div>
  );
}

function HistoryList({ ar }: { ar: boolean }) {
  const t = (a: string, b: string) => (ar ? a : b);
  const [rows, setRows] = useState<Past[] | null>(null);
  useEffect(() => {
    db.from("exam_attempts").select("id,submitted_at,score,count").not("submitted_at", "is", null).order("submitted_at", { ascending: false }).limit(30)
      .then(({ data }: { data: Past[] | null }) => setRows(data || []));
  }, []);
  if (!rows) return <div className="dash-card p-6"><Loader2 className="w-5 h-5 animate-spin" /></div>;
  return (
    <div className="dash-card p-5 space-y-2">
      <p className="text-xs opacity-60">{t("محاولاتك السابقة، ولا يراها غيرك.", "Your past attempts. Only you can see them.")}</p>
      {rows.length === 0 ? <p className="text-sm">{t("لا توجد محاولات بعد.", "No attempts yet.")}</p> : rows.map((r) => (
        <div key={r.id} className="flex justify-between text-sm border-t border-white/10 pt-2"><span>{new Date(r.submitted_at).toLocaleString(ar ? "ar" : "en")}</span><span dir="ltr">{r.score}/{r.count}</span></div>
      ))}
    </div>
  );
}
