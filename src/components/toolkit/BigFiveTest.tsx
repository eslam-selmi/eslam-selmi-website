import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Clock, Copy, ExternalLink, Lock, Printer, RotateCcw, ShieldCheck, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { copyText, NAVY_BG, Notice, Panel, Progress, Question, useT } from "@/components/assess/kit";
import { BIG5_ITEMS, BIG5_OPTS, DOMS, bandAr, bandEn, scoreBig5, type Dom } from "@/lib/assess/personality";

const PER_PAGE = 10;
const PAGES = BIG5_ITEMS.length / PER_PAGE;
const COLORS: Record<Dom, string> = { E: "#F2A81D", A: "#2FA78A", C: "#2E6FD8", S: "#8E6BD8", O: "#E4572E" };

function Radar({ scores, labels }: { scores: Record<Dom, number>; labels: Record<Dom, string> }) {
  const doms: Dom[] = ["E", "A", "C", "S", "O"];
  const cx = 150, cy = 140, R = 92;
  const pt = (i: number, r: number) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const; };
  const poly = (f: (d: Dom) => number) => doms.map((d, i) => pt(i, (R * f(d)) / 100).join(",")).join(" ");
  return (
    <svg viewBox="0 0 300 280" className="mx-auto w-full max-w-[420px]" role="img" aria-label={doms.map((d) => `${labels[d]} ${scores[d]}`).join("، ")}>
      {[25, 50, 75, 100].map((g) => <polygon key={g} points={poly(() => g)} fill="none" stroke="currentColor" strokeOpacity={g === 50 ? 0.28 : 0.13} strokeWidth="1" />)}
      {doms.map((d, i) => { const [x, y] = pt(i, R); return <line key={d} x1={cx} y1={cy} x2={x} y2={y} stroke="currentColor" strokeOpacity="0.13" />; })}
      <polygon points={poly((d) => scores[d])} fill="oklch(0.72 0.12 195 / 0.28)" stroke="oklch(0.62 0.13 205)" strokeWidth="2.5" strokeLinejoin="round" />
      {doms.map((d, i) => { const [x, y] = pt(i, (R * scores[d]) / 100); return <circle key={d} cx={x} cy={y} r="5" fill={COLORS[d]} stroke="white" strokeWidth="1.5" />; })}
      {doms.map((d, i) => { const [x, y] = pt(i, R + 22); return <text key={d} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="800" fill="currentColor">{labels[d]}</text>; })}
    </svg>
  );
}

export default function BigFiveTest() {
  const { ar, t, dir } = useT();
  const [ans, setAns] = useState<Record<number, number>>({});
  const [page, setPage] = useState(-1);
  const [done, setDone] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const go = (n: number) => { setPage(n); requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start", behavior: "smooth" })); };
  const res = useMemo(() => scoreBig5(ans), [ans]);
  const Next = ar ? ArrowLeft : ArrowRight, Prev = ar ? ArrowRight : ArrowLeft;
  const labels = Object.fromEntries(DOMS.map((d) => [d.id, ar ? d.ar : d.en])) as Record<Dom, string>;
  const restart = () => { setAns({}); setPage(-1); setDone(false); requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" })); };

  if (done) {
    const summary = [t("ملف الشخصية (الخمسة الكبار)", "Big Five personality profile"), ...DOMS.map((d) => `${ar ? d.ar : d.en}: ${res.scores[d.id]}/100 (${ar ? bandAr(res.bands[d.id]) : bandEn(res.bands[d.id])})`), "", t("أداة توعية وليست تشخيصًا. eslam-selmi.com", "An awareness tool, not a diagnosis. eslam-selmi.com")].join("\n");
    return (
      <div ref={top} className="space-y-5" dir={dir}>
        <section className="rounded-3xl p-6 text-white sm:p-9" style={{ background: NAVY_BG }}>
          <p className="text-xs font-extrabold tracking-wide text-white/70">{t("ملف شخصيتك", "Your profile")}</p>
          <h2 className="mt-2 text-2xl font-extrabold leading-10 sm:text-4xl">{t(`أبرز ما يميزك: ${labels[res.top[0]]} و${labels[res.top[1]]}`, `Your highest traits: ${labels[res.top[0]]} and ${labels[res.top[1]]}`)}</h2>
          <div className="mt-6 grid items-center gap-6 sm:grid-cols-2">
            <div className="text-white"><Radar scores={res.scores} labels={labels} /></div>
            <ul className="space-y-3">
              {DOMS.map((d) => (
                <li key={d.id}>
                  <div className="mb-1 flex justify-between text-sm font-bold"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: COLORS[d.id] }} />{ar ? d.ar : d.en}</span><span dir="ltr">{res.scores[d.id]} · {ar ? bandAr(res.bands[d.id]) : bandEn(res.bands[d.id])}</span></div>
                  <div className="h-2.5 rounded-full bg-white/15" dir="ltr"><div className="h-full rounded-full" style={{ width: `${res.scores[d.id]}%`, background: COLORS[d.id] }} /></div>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-5 text-sm leading-7 text-white/75">{t("الدرجات نسبة من أقصى مدى المقياس لكل سمة، وليست مقارنة بعيّنة من الناس. لا توجد سمة جيدة وأخرى سيئة: لكل مستوى مكاسب وتكلفة.", "Scores are a share of each scale's range, not a comparison with a sample of people. No trait is good or bad: every level has gains and costs.")}</p>
        </section>

        {res.quality !== "ok" && <Notice tone="watch" title={t("تنبيه على جودة الإجابات", "Answer quality note")}>{res.quality === "flat" ? t("أغلب إجاباتك متطابقة، وهذا يجعل النتيجة غير موثوقة. أعد الاختبار وانتبه لكل عبارة على حدة.", "Most of your answers are the same, which makes the result unreliable. Retake it and read each statement on its own.") : t("إجاباتك متطرفة في اتجاه واحد (أغلبها «صحيح تمامًا» أو «غير صحيح إطلاقًا»). قد تكون النتيجة مبالغًا فيها.", "Your answers lean strongly one way, so the result may be exaggerated.")}</Notice>}

        <div className="grid gap-4 lg:grid-cols-2">
          {DOMS.map((d) => {
            const b = res.bands[d.id];
            return (
              <Panel key={d.id} kicker={`${ar ? bandAr(b) : bandEn(b)} · ${res.scores[d.id]}`} title={ar ? d.ar : d.en}>
                <div className="mb-3 h-1.5 w-14 rounded-full" style={{ background: COLORS[d.id] }} />
                <p className="leading-8">{d[b]}</p>
                {(b === "low" || b === "high") && <p className="mt-3 rounded-xl bg-foreground/5 p-3 text-sm leading-7"><b>{t("خطوة عملية: ", "A practical step: ")}</b>{b === "low" ? d.tipLow : d.tipHigh}</p>}
              </Panel>
            );
          })}
        </div>

        <Panel kicker={t("بكل صراحة", "In plain terms")} title={t("ما هذا الاختبار وما حدوده", "What this test is and its limits")}>
          <ul className="space-y-2 text-sm leading-7">
            <li className="flex gap-3"><ShieldCheck className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("الأسئلة الخمسون هي «علامات العوامل الخمسة» من مجموعة IPIP، وهي مفتوحة المصدر ومنشورة منذ 1992 ومستخدمة في أبحاث كثيرة.", "The 50 items are the IPIP Big-Five factor markers, public domain, published since 1992 and used in a great deal of research.")}</li>
            <li className="flex gap-3"><AlertTriangle className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("ترجمتنا العربية للعبارات غير محكّمة ولم نختبرها على عيّنة عربية، ولا نقارنك بمعايير سكانية. اعتبر النتيجة صورة تقريبية لنفسك.", "Our Arabic translation of the items has not been validated on an Arabic sample and we do not compare you with population norms. Treat the result as a rough picture of yourself.")}</li>
            <li className="flex gap-3"><AlertTriangle className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("السمة الخامسة في هذه النسخة هي «الانفتاح الذهني والخيال»، وتقترب من سمة الانفتاح على التجربة لكنها ليست مطابقة لها. ونسخة الخمسين سؤالًا تقيس السمات الكبرى فقط دون تفصيلها.", "The fifth trait here is Intellect/Imagination, close to but not identical with Openness. The 50-item version measures the broad traits only, not their facets.")}</li>
            <li className="flex gap-3"><AlertTriangle className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("لا يصلح لاتخاذ قرارات توظيف أو ترقية أو تشخيص نفسي. ولم نستخدم اختبار MBTI لأنه علامة تجارية مرخّصة.", "Not for hiring, promotion or clinical decisions. We did not use the MBTI because it is a licensed trademark.")}</li>
            <li className="flex gap-3"><Lock className="mt-1 size-4 shrink-0 text-accent-ink" aria-hidden="true" />{t("لا تُحفظ إجاباتك ولا تغادر هذه الصفحة.", "Your answers are not stored and never leave this page.")}</li>
          </ul>
          <p className="mt-4 text-sm"><a className="inline-flex items-center gap-1 font-extrabold text-accent-ink underline underline-offset-4" href="https://ipip.ori.org/new_ipip-50-item-scale.htm" target="_blank" rel="noopener noreferrer">IPIP 50-item Big-Five markers<ExternalLink className="size-3.5" aria-hidden="true" /></a> <span className="text-foreground/60">· Goldberg, L. R. (1992). Psychological Assessment, 4, 26-42.</span></p>
        </Panel>
        <div className="flex flex-wrap gap-3 print:hidden">
          <Button type="button" onClick={async () => { if (await copyText(summary)) toast.success(t("تم نسخ الملخص", "Summary copied")); else toast.error(t("تعذر النسخ", "Copy failed")); }}><Copy className="size-4" aria-hidden="true" /> {t("انسخ الملخص", "Copy summary")}</Button>
          <Button type="button" variant="outline" onClick={() => window.print()}><Printer className="size-4" aria-hidden="true" /> {t("اطبع أو احفظ PDF", "Print or save as PDF")}</Button>
          <Button type="button" variant="ghost" onClick={restart}><RotateCcw className="size-4" aria-hidden="true" /> {t("ابدأ من جديد", "Start over")}</Button>
        </div>
      </div>
    );
  }

  if (page < 0) return (
    <div ref={top} className="space-y-5" dir={dir}>
      <div className="grid gap-3 text-sm sm:grid-cols-3">
        <div className="flex gap-3 rounded-2xl border border-foreground/10 p-4"><Clock className="mt-1 size-5 shrink-0 text-accent-ink" aria-hidden="true" /><p><b>{t("7 إلى 9 دقائق", "7 to 9 minutes")}</b><br />{t("50 عبارة في 5 صفحات.", "50 statements on 5 pages.")}</p></div>
        <div className="flex gap-3 rounded-2xl border border-foreground/10 p-4"><ShieldCheck className="mt-1 size-5 shrink-0 text-accent-ink" aria-hidden="true" /><p><b>{t("نموذج علمي", "A scientific model")}</b><br />{t("العوامل الخمسة، وهو النموذج الأكثر دعمًا في أبحاث الشخصية.", "The Big Five, the best supported model in personality research.")}</p></div>
        <div className="flex gap-3 rounded-2xl border border-foreground/10 p-4"><Lock className="mt-1 size-5 shrink-0 text-accent-ink" aria-hidden="true" /><p><b>{t("خاص تمامًا", "Fully private")}</b><br />{t("لا تُحفظ إجاباتك ولا تُرسل.", "Nothing is saved or sent.")}</p></div>
      </div>
      <p className="max-w-3xl leading-8 text-foreground/80">{t("صِف نفسك كما أنت في العادة الآن، لا كما تتمنى أن تكون. لا توجد إجابة صحيحة، والصراحة تعطي نتيجة أدق.", "Describe yourself as you usually are now, not as you wish to be. There is no right answer, and honesty gives a more accurate result.")}</p>
      <Notice tone="watch" title={t("اختبار توعية وليس تشخيصًا", "An awareness test, not a diagnosis")}>{t("لا تستخدم النتيجة للحكم على نفسك أو على غيرك في التوظيف أو العلاقات.", "Do not use the result to judge yourself or others in hiring or relationships.")}</Notice>
      <Button type="button" onClick={() => go(0)} className="min-w-44">{t("ابدأ الاختبار", "Start the test")}</Button>
    </div>
  );

  const items = BIG5_ITEMS.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
  const ok = items.every((i) => ans[i.id] !== undefined);
  return (
    <div ref={top} className="scroll-mt-28 space-y-5" dir={dir}>
      <Progress value={(page / PAGES) * 100} label={t(`الصفحة ${page + 1} من ${PAGES}`, `Page ${page + 1} of ${PAGES}`)} />
      <p className="text-sm font-bold text-foreground/70">{t("إلى أي مدى تصفك هذه العبارة؟", "How accurately does each statement describe you?")}</p>
      <div className="space-y-3">{items.map((it) => <Question key={it.id} n={it.id} text={ar ? it.ar : it.en} opts={BIG5_OPTS} value={ans[it.id]} onPick={(v) => setAns((x) => ({ ...x, [it.id]: v }))} />)}</div>
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Button type="button" variant="ghost" onClick={() => go(page - 1)}><Prev className="size-4" aria-hidden="true" /> {t("السابق", "Back")}</Button>
        {page === PAGES - 1 ? <Button type="button" disabled={!ok} onClick={() => setDone(true)} className="min-w-40">{t("اعرض ملفي", "Show my profile")}</Button> : <Button type="button" disabled={!ok} onClick={() => go(page + 1)} className="min-w-32">{t("التالي", "Next")} <Next className="size-4" aria-hidden="true" /></Button>}
      </div>
      {!ok && <p className="text-center text-xs font-semibold text-foreground/55">{t("أجب عن كل العبارات في هذه الصفحة للمتابعة.", "Answer every statement on this page to continue.")}</p>}
    </div>
  );
}
