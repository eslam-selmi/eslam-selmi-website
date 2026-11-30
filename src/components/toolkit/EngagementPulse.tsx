import { useEffect, useMemo, useState } from "react";
import { Copy, RotateCcw, AlertTriangle, FileSpreadsheet, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";
import TwoStepGrid from "./TwoStepGrid";
import { EMPTY_PULSE, EXAMPLE_PULSE, PULSE_DIMS, band, defaultQuestions, examplePulse, pulseHasErrors, pulseResultsText, pulseRows, pulseStats, pulseSurveyText, validatePulse, type PulseForm } from "@/lib/toolkit/engagementPulse";

const KEY = "toolkit.t33.v1";
const valid = (v: unknown): v is PulseForm => {
  if (typeof v !== "object" || v === null) return false;
  const f = v as PulseForm;
  return typeof f.team === "string" && Array.isArray(f.questions) && f.questions.length === 5 && Array.isArray(f.counts) && f.counts.length === 5;
};

/** Tool 33, five-question engagement pulse. Saved on this device only; there is no respondent link and no answer collection today: send the questions through your own channels, tally the answers yourself, and enter the counts here. */
export default function EngagementPulse() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [f, setF, clear] = usePersisted<PulseForm>(KEY, () => EMPTY_PULSE, valid);
  const [brand, setBrand] = useState<{ company: string; logoDataUrl?: string }>({ company: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem("tpl-brand-v1") || "{}"); setBrand({ company: typeof b.company === "string" ? b.company : "", logoDataUrl: typeof b.logo === "string" ? b.logo : undefined }); } catch { /* ignore */ } }, []);
  const [busy, setBusy] = useState(false);
  const issues = useMemo(() => validatePulse(f), [f]);
  const blocked = pulseHasErrors(issues);
  const stats = useMemo(() => pulseStats(f), [f]);
  const untouched = JSON.stringify(f) === JSON.stringify(EMPTY_PULSE);
  const sample = JSON.stringify(f) === JSON.stringify(EXAMPLE_PULSE) || JSON.stringify(f) === JSON.stringify(examplePulse(false));
  const title = t("نبض ارتباط من ٥ أسئلة", "5-question engagement pulse");
  const msg = (field: string) => { const i = issues.find((x) => x.field === field); return i && !untouched ? <p className={`mt-1 text-xs ${i.level === "error" ? "text-destructive" : "text-amber-600"}`}>{ar ? i.ar : i.en}</p> : null; };
  const setQ = (i: number, v: string) => setF((x) => { const questions = x.questions.map((q, j) => (j === i ? v : q)) as PulseForm["questions"]; return { ...x, questions }; });
  const setC = (qi: number, si: number, v: string) => setF((x) => { const counts = x.counts.map((row, j) => (j === qi ? row.map((c, k) => (k === si ? v : c)) : row)) as PulseForm["counts"]; return { ...x, counts }; });
  const resetWording = () => setF((x) => ({ ...x, questions: defaultQuestions() }));
  async function copy(text: string) {
    if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first"));
    try { await navigator.clipboard.writeText(text); toast.success(t("تم النسخ", "Copied")); } catch { toast.error(t("تعذر النسخ، حدد النص يدويًا", "Copy failed, select the text manually")); }
  }
  async function xlsx() {
    if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first"));
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook(brand, [{ name: t("نبض الارتباط", "Engagement pulse"), rtl: ar, title: `${title}: ${f.team}` + (sample ? t(" (مثال تجريبي)", " (sample data)") : ""), header: [t("البعد", "Dimension"), t("السؤال", "Question"), t("المقياس أو العدد", "Scale or count"), t("القراءة", "Reading")], rows: pulseRows(f, ar), widths: [22, 52, 20, 18] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "engagement-pulse.xlsx"; a.click();
    } finally { setBusy(false); }
  }
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <TwoStepGrid className="print:block" dir={ar ? "rtl" : "ltr"}>
        <div className="space-y-4 print:hidden">
          <p className="max-w-3xl text-sm text-foreground/80">{t("نبض قصير من خمسة أسئلة تقيس وضوح التوقعات والتقدير والنمو والحديث عن التقدم والصوت المسموع. عدّل صياغة الأسئلة كما يناسب فريقك، أرسلها بقنواتك، ثم أدخل أعداد الإجابات هنا لتحصل على المتوسطات والقراءة.", "A short five-question pulse on clarity of expectations, recognition, growth, progress conversations and having a voice. Edit the wording to fit your team, send it through your own channels, then enter the answer counts here for means and a reading.")}</p>
          <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("ما تكتبه يُحفظ في هذا المتصفح وهذا الجهاز فقط. لا يوجد اليوم رابط يستقبل إجابات الفريق داخل الأداة: ترسل الأسئلة بنفسك (رسائل أو أي نموذج خارجي) وتجمع الإجابات، ثم تُدخل الأعداد هنا.", "What you write is saved in this browser on this device only. There is no link receiving the team's answers inside the tool today: you send the questions yourself (messages or any external form) and gather the answers, then enter the counts here.")}</p>
          <label className="block text-sm font-semibold space-y-1">{t("اسم الفريق", "Team name")}<Input value={f.team} onChange={(e) => setF({ ...f, team: e.target.value })} />{msg("team")}</label>
          <fieldset className="space-y-3">
            <legend className="text-sm font-extrabold">{t("الأسئلة الخمسة (عدّل الصياغة كما تشاء)", "The five questions (edit the wording as you like)")}</legend>
            {PULSE_DIMS.map((d, i) => (
              <label key={d.key} className="block text-sm font-semibold space-y-1">{i + 1}. {ar ? d.ar : d.en}<Input value={f.questions[i]} onChange={(e) => setQ(i, e.target.value)} /></label>
            ))}
            <Button type="button" variant="ghost" size="sm" onClick={resetWording}>{t("إعادة الصياغة المقترحة", "Restore the suggested wording")}</Button>
            {msg("questions")}
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-sm font-extrabold">{t("تجميع الإجابات: كم مجيبًا اختار كل درجة؟", "Tally: how many respondents picked each score?")}</legend>
            <p className="text-xs text-foreground/60">{t("بعد أن تجمع الإجابات خارج الأداة، أدخل تحت كل سؤال عدد من اختاروا الدرجة ١ والدرجة ٢ وهكذا. اتركها أصفارًا إن لم تجمع بعد.", "After gathering answers outside the tool, enter under each question how many chose score 1, score 2 and so on. Leave zeros if you have not gathered yet.")}</p>
            <div className="space-y-2">
              <div className="grid grid-cols-[1fr_repeat(5,3rem)] items-center gap-1 text-xs font-semibold text-foreground/60">
                <span>{t("السؤال", "Question")}</span>{[1, 2, 3, 4, 5].map((s) => <span key={s} className="text-center" dir="ltr">{s}</span>)}
              </div>
              {PULSE_DIMS.map((d, qi) => (
                <div key={d.key} className="grid grid-cols-[1fr_repeat(5,3rem)] items-center gap-1">
                  <span className="text-sm">{qi + 1}. {ar ? d.ar : d.en}</span>
                  {f.counts[qi].map((c, si) => <Input key={si} inputMode="numeric" dir="ltr" className="h-9 px-1 text-center" value={c} onChange={(e) => setC(qi, si, e.target.value)} />)}
                </div>
              ))}
            </div>
            {msg("counts")}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setF(examplePulse(ar))}>{t("جرّب مثالًا", "Load an example")}</Button>
            <Button type="button" variant="ghost" onClick={() => clear()}><RotateCcw className="size-4" />{t("مسح", "Clear")}</Button>
          </div>
        </div>
        <div className="space-y-4 print:hidden" data-testid="t33-result">
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => copy(pulseSurveyText(f, ar))}><Copy className="size-4" />{t("نسخ الأسئلة للإرسال", "Copy questions to send")}</Button>
            <Button type="button" variant="outline" disabled={stats.overall === null} onClick={() => copy(pulseResultsText(f, ar))}><Copy className="size-4" />{t("نسخ النتائج", "Copy results")}</Button>
            <Button type="button" variant="outline" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
            <Button type="button" variant="outline" onClick={() => { if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first")); window.print(); }}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
          </div>
          {brand.company ? <p className="text-xs text-foreground/60">{t("يحمل التصدير اسم منشأتك وشعارها المحفوظين في صفحة القوالب.", "Exports carry the company name and logo saved on the templates page.")}</p> : null}
          {issues.filter((i) => i.level === "warn").length > 0 && <div className="rounded-2xl border border-foreground/10 p-4 text-sm space-y-1.5" aria-live="polite">
            {issues.filter((i) => i.level === "warn").map((i, n) => <p key={n} className="flex items-start gap-2"><AlertTriangle className="size-4 mt-0.5 shrink-0 text-amber-600" />{ar ? i.ar : i.en}</p>)}
          </div>}
          {stats.overall !== null && <section className="rounded-2xl border border-foreground/15 p-4 space-y-2">
            <h2 className="font-extrabold">{t("المتوسطات", "Means")}</h2>
            {PULSE_DIMS.map((d, i) => {
              const p = stats.per[i];
              if (p.mean === null) return null;
              return (
                <div key={d.key} className="space-y-0.5">
                  <div className="flex items-center justify-between text-sm"><span>{ar ? d.ar : d.en}</span><span dir="ltr" className="font-semibold">{p.mean.toFixed(2)} / 5</span></div>
                  <div className="h-2 rounded-full bg-foreground/10"><div className={`h-2 rounded-full ${p.mean >= 4 ? "bg-emerald-600" : p.mean >= 3 ? "bg-amber-500" : "bg-destructive"}`} style={{ width: `${(p.mean / 5) * 100}%` }} /></div>
                  <p className="text-xs text-foreground/60">{band(p.mean, ar)}</p>
                </div>
              );
            })}
            <p className="pt-1 text-sm font-bold">{t("المتوسط العام", "Overall mean")}: <span dir="ltr">{stats.overall.toFixed(2)} / 5</span> — {band(stats.overall, ar)}</p>
          </section>}
          <section className="rounded-2xl border border-foreground/15 p-4">
            <h2 className="font-extrabold">{t("معاينة النتائج", "Results preview")}</h2>
            <pre data-testid="t33-text" className="mt-2 whitespace-pre-wrap text-sm leading-7 font-sans">{blocked ? t("تظهر النتائج هنا بعد استكمال الحقول المطلوبة.", "The results appear here once the required fields are complete.") : pulseResultsText(f, ar)}</pre>
          </section>
          <p className="text-xs text-foreground/70">{t("الأبعاد الخمسة اختيارنا من عناصر الارتباط الاثني عشر المنشورة لدى Gallup (قرأنا دليلها الموجز؛ Gallup وQ12 علامتان مسجلتان لها ولم نستخدم نصوص بنودها). صياغة الأسئلة ومرتكزات المقياس وعتبات القراءة من وضعنا، وهذا النبض القصير بداية حديث مع الفريق لا تشخيصًا مُتحققًا منه. إرسال الأسئلة وجمع الإجابات يتم خارج الأداة اليوم.", "The five dimensions are our pick from Gallup's published 12 elements of engagement (we read its brief guide; Gallup and Q12 are Gallup's registered trademarks and we do not reuse its item text). The question wording, scale anchors and reading thresholds are ours, and this short pulse is a conversation starter, not a validated diagnostic. Sending questions and gathering answers happens outside the tool today.")}</p>
        </div>
      </TwoStepGrid>
      {!blocked && <PrintSheet title={`${title}: ${f.team}`} head={[t("البعد", "Dimension"), t("السؤال", "Question"), t("المقياس أو العدد", "Scale or count"), t("القراءة", "Reading")]} rows={pulseRows(f, ar)} sample={sample} brand={brand} note={t("نبض ارتباط من خمسة أسئلة بصياغتنا، والإجابات جُمعت خارج الأداة.", "A five-question engagement pulse in our wording; answers were gathered outside the tool.")} />}
    </div>
  );
}
