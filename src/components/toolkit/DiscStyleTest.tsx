import { useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Clock, Copy, Lock, Printer, RotateCcw, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { copyText, NAVY_BG, Notice, Panel, Progress, useT } from "@/components/assess/kit";
import { DISC_N, DISC_SETS, DISC_WITH, SECTOR_NOTE, STY, STY_META, discOrder, scoreDisc, sectorParts, type DiscPick, type Sty } from "@/lib/assess/personality";

const LETTER: Record<Sty, string> = { D: "D", I: "i", S: "S", C: "C" };

function Circle({ res }: { res: ReturnType<typeof scoreDisc> }) {
  const cx = 130, cy = 130, R = 108;
  const rad = (res.angle * Math.PI) / 180;
  const k = Math.max(0.12, res.radius) * R;
  const dx = cx + k * Math.cos(rad), dy = cy - k * Math.sin(rad);
  const quad = (a0: number, a1: number, s: Sty) => {
    const p = (a: number) => [cx + R * Math.cos((a * Math.PI) / 180), cy - R * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return <path key={"q"+s} d={`M ${cx} ${cy} L ${x0} ${y0} A ${R} ${R} 0 0 0 ${x1} ${y1} Z`} fill={STY_META[s].color} fillOpacity="0.28" stroke="oklch(0.2 0.05 252)" strokeWidth="2" />;
  };
  const lab = (a: number, s: Sty) => <text key={"l"+s} x={cx + (R - 24) * Math.cos((a * Math.PI) / 180)} y={cy - (R - 24) * Math.sin((a * Math.PI) / 180)} textAnchor="middle" dominantBaseline="middle" fontSize="26" fontWeight="800" fill={STY_META[s].color}>{LETTER[s]}</text>;
  return (
    <svg viewBox="0 0 260 260" className="mx-auto w-full max-w-[340px]" role="img" aria-label={`DISC ${res.sector}`}>
      {quad(90, 180, "D")}{quad(0, 90, "I")}{quad(-90, 0, "S")}{quad(-180, -90, "C")}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="white" strokeOpacity="0.35" />
      <circle cx={cx} cy={cy} r={R / 2} fill="none" stroke="white" strokeOpacity="0.3" strokeDasharray="3 4" />
      {lab(135, "D")}{lab(45, "I")}{lab(-45, "S")}{lab(-135, "C")}
      <line x1={cx} y1={cy} x2={dx} y2={dy} stroke="white" strokeOpacity="0.7" strokeWidth="1.5" />
      <circle cx={dx} cy={dy} r="9" fill="oklch(0.82 0.12 195)" stroke="oklch(0.2 0.05 252)" strokeWidth="4" />
    </svg>
  );
}

export default function DiscStyleTest() {
  const { ar, t, dir } = useT();
  const [pick, setPick] = useState<Record<number, DiscPick>>({});
  const [step, setStep] = useState(-1);
  const [done, setDone] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const res = useMemo(() => scoreDisc(pick), [pick]);
  const scrollTop = () => requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  const Next = ar ? ArrowLeft : ArrowRight, Prev = ar ? ArrowRight : ArrowLeft;
  const restart = () => { setPick({}); setStep(-1); setDone(false); scrollTop(); };

  if (done) {
    const P = STY_META[res.primary];
    const parts = sectorParts(res.sector);
    const sec = res.secondary ? STY_META[res.secondary] : null;
    const summary = [t("نمط العمل (على نموذج DISC)", "Work style (DISC model)"), `${P.ar}${sec ? ` + ${sec.ar}` : ""}`, ...STY.map((s) => `${STY_META[s].ar}: ${res.pct[s]}/100`), "", t("نموذج توعوي وليس تشخيصًا ولا أداة توظيف. eslam-selmi.com", "An awareness model, not a diagnosis or a hiring tool. eslam-selmi.com")].join("\n");
    return (
      <div ref={top} className="space-y-5" dir={dir}>
        <section className="rounded-3xl p-6 text-white sm:p-9" style={{ background: NAVY_BG }}>
          <p className="text-xs font-extrabold tracking-wide text-white/70">{t("نمطك في العمل", "Your work style")}</p>
          <h2 className="mt-2 text-2xl font-extrabold leading-10 sm:text-4xl">{res.balanced ? t("نمط متوازن بين الأساليب الأربعة", "A balanced style across all four") : sec ? t(`${P.ar} مع ميل إلى ${sec.ar}`, `${P.en} with a lean to ${sec.en}`) : (ar ? P.ar : P.en)}</h2>
          <p className="mt-2 text-lg text-white/85">{res.balanced ? t("لا يغلب عليك أسلوب واحد، فتتكيف بحسب الموقف.", "No one style dominates, so you adapt to the situation.") : P.tag}</p>
          <div className="mt-6 grid items-center gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-4 backdrop-blur-sm"><Circle res={res} /></div>
            <ul className="space-y-3">
              {STY.map((s) => (
                <li key={s}>
                  <div className="mb-1 flex justify-between text-sm font-bold"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: STY_META[s].color }} />{ar ? STY_META[s].ar : STY_META[s].en}</span><span dir="ltr">{res.pct[s]}</span></div>
                  <div className="h-2.5 rounded-full bg-white/15" dir="ltr"><div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${res.pct[s]}%`, background: STY_META[s].color }} /></div>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-5 text-sm leading-7 text-white/75">{t("الدرجات نسبية بين الأساليب الأربعة (اختيار الأكثر والأقل)، فارتفاع أسلوب يعني انخفاض غيره. موقع النقطة على الدائرة يبيّن ميلك العام.", "Scores are relative across the four styles (most and least choices), so one style rising means another falling. The dot shows your overall lean.")}</p>
        </section>

        {parts.length === 2 && <Notice tone="good" title={t(`أنت في منطقة ‹${res.sector}›`, `You sit in the ${res.sector} zone`)}>{SECTOR_NOTE[res.sector]}</Notice>}

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel kicker={t("نقاط قوتك", "Your strengths")} title={ar ? P.ar : P.en}><ul className="space-y-2.5 leading-8">{P.strengths.map((x) => <li key={x} className="flex gap-3"><span className="mt-3 size-1.5 shrink-0 rounded-full" style={{ background: P.color }} aria-hidden="true" />{x}</li>)}</ul></Panel>
          <Panel kicker={t("نقاط عمياء محتملة", "Possible blind spots")} title={t("ما قد لا تراه في نفسك", "What you may not see in yourself")}><ul className="space-y-2.5 leading-8">{P.blind.map((x) => <li key={x} className="flex gap-3"><span className="mt-3 size-1.5 shrink-0 rounded-full bg-foreground/40" aria-hidden="true" />{x}</li>)}</ul></Panel>
          <Panel kicker={t("ما يحفّزك", "What drives you")} title={t("وما يحدث تحت الضغط", "And what happens under pressure")}>
            <p className="leading-8"><b>{t("يحفّزك: ", "Drives you: ")}</b>{P.motive}</p>
            <p className="mt-2 leading-8"><b>{t("تحت الضغط: ", "Under pressure: ")}</b>{P.stress}</p>
          </Panel>
          <Panel kicker={t("كيف يتعامل معك الآخرون", "How others can work with you")} title={t("لتصل رسالتهم إليك", "So their message lands")}><p className="leading-8">{P.talk}</p></Panel>
          <Panel kicker={t("خطوات للتطور", "Growth steps")} title={t("ثلاث عادات تناسب نمطك", "Three habits that fit your style")} className="lg:col-span-2"><ol className="grid gap-3 sm:grid-cols-3">{P.tips.map((x, i) => <li key={x} className="rounded-2xl border border-foreground/10 p-4 leading-7"><span className="mb-2 grid size-7 place-items-center rounded-full text-sm font-extrabold" style={{ background: P.color, color: "white" }}>{i + 1}</span>{x}</li>)}</ol></Panel>
          <Panel kicker={t("العمل مع الآخرين", "Working with others")} title={t("كيف تتعامل مع كل نمط", "How to work with each style")} className="lg:col-span-2">
            <div className="mb-3 flex items-center gap-2 text-sm text-foreground/70"><Users className="size-4" aria-hidden="true" />{t("نصائح عامة تفيدك مع زملائك أيًّا كان نمطك.", "General tips that help with colleagues whatever your style.")}</div>
            <ul className="grid gap-3 sm:grid-cols-2">{DISC_WITH.map((w, wi) => <li key={`${w.to}${wi}`} className="flex gap-3 rounded-2xl border border-foreground/10 p-4 leading-7"><span className="mt-1 size-3 shrink-0 rounded-full" style={{ background: STY_META[w.to].color }} aria-hidden="true" />{w.ar}</li>)}</ul>
          </Panel>
        </div>

        <Panel kicker={t("بكل صراحة", "In plain terms")} title={t("ما هذا الاختبار وما حدوده", "What this test is and its limits")}>
          <ul className="space-y-2 text-sm leading-7">
            <li className="flex gap-3"><ShieldCheck className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("نموذج DISC فكرة قديمة ومتاحة للجميع (ويليام مارستون، 1928). أما اختبار «DiSC» التجاري فمملوك لشركة Wiley ولم نأخذ منه شيئًا. عباراتنا وكتابتنا أصلية.", "The DISC model is an old, open idea (William Marston, 1928). The commercial DiSC assessment is owned by Wiley and we took nothing from it. Our statements and text are original.")}</li>
            <li className="flex gap-3"><AlertTriangle className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("هذا الاختبار لم يخضع لاختبار إحصائي (ثبات وصدق)، وأسلوبه إجبار الاختيار فتتوزع الدرجات بين الأنماط. لذلك هو أداة حوار وتوعية بأسلوبك في العمل، وليس قياسًا علميًا مثل اختبار العوامل الخمسة.", "This test has not been statistically validated (reliability or validity) and its forced choice spreads scores across styles. It is a conversation and awareness aid about your work style, not a scientific measure like the Big Five.")}</li>
            <li className="flex gap-3"><AlertTriangle className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("يصف سلوكك في العمل الآن وقد يتغير بتغير الدور والظروف. لا يصلح للتوظيف أو الترقية أو الحكم على الناس.", "It describes your behaviour at work now and can change with role and circumstances. Not for hiring, promotion or judging people.")}</li>
            <li className="flex gap-3"><Lock className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("لا تُحفظ إجاباتك ولا تغادر هذه الصفحة.", "Your answers are not stored and never leave this page.")}</li>
          </ul>
        </Panel>
        <div className="flex flex-wrap gap-3 print:hidden">
          <Button type="button" onClick={async () => { if (await copyText(summary)) toast.success(t("تم نسخ الملخص", "Summary copied")); else toast.error(t("تعذر النسخ", "Copy failed")); }}><Copy className="size-4" aria-hidden="true" /> {t("انسخ الملخص", "Copy summary")}</Button>
          <Button type="button" variant="outline" onClick={() => window.print()}><Printer className="size-4" aria-hidden="true" /> {t("اطبع أو احفظ PDF", "Print or save as PDF")}</Button>
          <Button type="button" variant="ghost" onClick={restart}><RotateCcw className="size-4" aria-hidden="true" /> {t("ابدأ من جديد", "Start over")}</Button>
        </div>
      </div>
    );
  }

  if (step < 0) return (
    <div ref={top} className="space-y-5" dir={dir}>
      <div className="grid gap-3 text-sm sm:grid-cols-3">
        <div className="flex gap-3 rounded-2xl border border-foreground/10 p-4"><Clock className="mt-1 size-5 shrink-0 text-accent-ink" aria-hidden="true" /><p><b>{t("6 إلى 8 دقائق", "6 to 8 minutes")}</b><br />{t(`${DISC_N} مجموعة، كل مجموعة أربع عبارات.`, `${DISC_N} sets of four statements.`)}</p></div>
        <div className="flex gap-3 rounded-2xl border border-foreground/10 p-4"><Users className="mt-1 size-5 shrink-0 text-accent-ink" aria-hidden="true" /><p><b>{t("نمط العمل", "Work style")}</b><br />{t("حاسم، مؤثّر، ثابت، أو متقن، مع تلميحات للتعامل مع الآخرين.", "Dominance, influence, steadiness or conscientiousness, with tips for working with others.")}</p></div>
        <div className="flex gap-3 rounded-2xl border border-foreground/10 p-4"><Lock className="mt-1 size-5 shrink-0 text-accent-ink" aria-hidden="true" /><p><b>{t("خاص تمامًا", "Fully private")}</b><br />{t("لا تُحفظ إجاباتك ولا تُرسل.", "Nothing is saved or sent.")}</p></div>
      </div>
      <p className="max-w-3xl leading-8 text-foreground/80">{t("في كل مجموعة أربع عبارات. اختر العبارة الأقرب إلى سلوكك في العمل («الأكثر») والأبعد عنه («الأقل»). فكّر في عملك المعتاد لا في موقف نادر.", "Each set has four statements. Pick the one closest to your behaviour at work (\"Most\") and the one furthest from it (\"Least\"). Think of your usual work, not a rare moment.")}</p>
      <Notice tone="watch" title={t("نموذج توعوي، لم يُختبر إحصائيًا", "An awareness model, not statistically validated")}>{t("هو أداة حوار حول أسلوبك في العمل وليس قياسًا علميًا، ولا يُستخدم في قرارات التوظيف.", "A conversation aid about your work style, not a scientific measure, and not for hiring decisions.")}</Notice>
      <Button type="button" onClick={() => { setStep(0); scrollTop(); }} className="min-w-44">{t("ابدأ الاختبار", "Start the test")}</Button>
    </div>
  );

  const set = DISC_SETS[step];
  const cur = pick[step] ?? {};
  const ok = cur.most && cur.least;
  const choose = (kind: "most" | "least", s: Sty) => setPick((p) => {
    const c = { ...(p[step] ?? {}) };
    if (kind === "most") { c.most = s; if (c.least === s) c.least = undefined; } else { c.least = s; if (c.most === s) c.most = undefined; }
    return { ...p, [step]: c };
  });
  return (
    <div ref={top} className="scroll-mt-28 space-y-5" dir={dir}>
      <Progress value={(step / DISC_N) * 100} label={t(`المجموعة ${step + 1} من ${DISC_N}`, `Set ${step + 1} of ${DISC_N}`)} />
      <p className="text-sm font-bold text-foreground/70">{t("اختر عبارة واحدة «الأكثر» وعبارة واحدة «الأقل»:", "Pick one \"Most\" and one \"Least\":")}</p>
      <ul className="space-y-3">
        {discOrder(step).map((s) => {
          const l = set[STY.indexOf(s)];
          const most = cur.most === s, least = cur.least === s;
          return (
            <li key={s} className="rounded-2xl border bg-card p-4 transition-colors" style={{ borderColor: most ? "oklch(0.72 0.12 195)" : least ? "oklch(0.65 0.12 40)" : "oklch(0.5 0.02 250 / 0.15)" }}>
              <p className="text-[15px] font-bold leading-7 sm:text-base">{ar ? l.ar : l.en}</p>
              <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label={ar ? l.ar : l.en}>
                <button type="button" aria-pressed={most} onClick={() => choose("most", s)} className={`min-h-11 rounded-xl border text-sm font-extrabold transition-colors ${most ? "border-transparent text-[oklch(0.16_0.04_252)]" : "border-foreground/15 bg-background hover:border-accent/60"}`} style={most ? { background: "oklch(0.78 0.11 195)" } : undefined}>{t("الأكثر شبهًا بي", "Most like me")}</button>
                <button type="button" aria-pressed={least} onClick={() => choose("least", s)} className={`min-h-11 rounded-xl border text-sm font-extrabold transition-colors ${least ? "border-transparent text-white" : "border-foreground/15 bg-background hover:border-foreground/40"}`} style={least ? { background: "oklch(0.5 0.1 40)" } : undefined}>{t("الأقل شبهًا بي", "Least like me")}</button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Button type="button" variant="ghost" onClick={() => { setStep(step - 1); scrollTop(); }} disabled={step === 0}><Prev className="size-4" aria-hidden="true" /> {t("السابق", "Back")}</Button>
        {step === DISC_N - 1 ? <Button type="button" disabled={!ok} onClick={() => { setDone(true); scrollTop(); }} className="min-w-40">{t("اعرض نمطي", "Show my style")}</Button> : <Button type="button" disabled={!ok} onClick={() => { setStep(step + 1); scrollTop(); }} className="min-w-32">{t("التالي", "Next")} <Next className="size-4" aria-hidden="true" /></Button>}
      </div>
      {!ok && <p className="text-center text-xs font-semibold text-foreground/55">{t("اختر «الأكثر» و«الأقل» للمتابعة.", "Pick both Most and Least to continue.")}</p>}
    </div>
  );
}
