import { useMemo, useState } from "react";
import { toolPath } from "@/lib/toolkit/slugs";
import { Copy, FileSpreadsheet, Printer, RotateCcw, CircleCheck, CircleAlert, CircleHelp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { TOOL_DEFS } from "@/lib/toolkit/registry";
import TwoStepGrid from "./TwoStepGrid";
import { EMPTY_DIAG, briefText, diagnose, nextSteps, normalizeAnswers, trainingKindText, verdictText, visibleQuestions, type Ans, type DiagForm, type QId } from "@/lib/toolkit/diagnose";

const EX_AR: DiagForm = { gap: "تقارير المبيعات الأسبوعية تصل متأخرة يومين وبدون أرقام العملاء الجدد", expected: "تقرير كامل قبل ظهر كل أحد بأرقام العملاء الجدد", ans: { matters: "yes", clear: "no", couldDo: "yes", usedTo: "", oftenUsed: "", resources: "no", punished: "no", rewardedWrong: "unsure", feedback: "no" } };
const EX_EN: DiagForm = { ...EX_AR, gap: "Weekly sales reports arrive two days late and without new-customer numbers", expected: "A complete report before noon every Sunday with new-customer numbers" };
const TONE: Record<string, string> = { training: "border-emerald-500/50 bg-emerald-500/10", "training-plus": "border-amber-500/50 bg-amber-500/10", "likely-not-training": "border-sky-500/30 bg-sky-500/5", "not-training": "border-sky-500/50 bg-sky-500/10", monitor: "border-foreground/20 bg-foreground/5", unclear: "border-foreground/20 bg-foreground/5", incomplete: "border-foreground/15" };

/** Tool 1. Runs in the browser; nothing is saved or sent. */
export default function DiagnoseTool() {
  const { lang } = useI18n();
  const ar = lang === "ar", L = ar ? "ar" : "en";
  const t = (a: string, e: string) => (ar ? a : e);
  const [f, setF] = useState<DiagForm>(EMPTY_DIAG);
  const qs = visibleQuestions(f.ans);
  const r = useMemo(() => diagnose(f), [f]);
  const setA = (id: QId, v: Ans) => setF((x) => ({ ...x, ans: normalizeAnswers({ ...x.ans, [id]: v }) }));
  const done = r.verdict !== "incomplete";
  const brief = briefText(f, r, L);
  const [busy, setBusy] = useState(false);
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const { textRows } = await import("@/lib/toolkit/export/textsheet"); const buf = await buildWorkbook({ company: "" }, [{ name: t("الملخص", "Summary"), rtl: ar, title: t("هل المشكلة مشكلة تدريب؟", "Is it a training problem?"), header: [t("البند", "Item"), t("القيمة", "Value")], rows: textRows(brief), widths: [34, 90] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "training-problem-check.xlsx"; a.click(); } finally { setBusy(false); } };
  async function copy() {
    if (!done) return toast.error(t("أكمل الإجابات أولًا", "Answer every question first"));
    try { await navigator.clipboard.writeText(brief); toast.success(t("تم نسخ الملخص", "Summary copied")); } catch { toast.error(t("تعذر النسخ، حدد النص يدويًا", "Copy failed, select the text manually")); }
  }
  const opts: [Ans, string][] = [["yes", t("نعم", "Yes")], ["no", t("لا", "No")], ["unsure", t("لا أعرف", "Not sure")]];
  return (
    <TwoStepGrid className="lg:grid-cols-[1.1fr_0.9fr]" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5">
        <label className="block text-sm font-semibold space-y-1">{t("ما الذي يحدث بالضبط؟ صف فجوة الأداء بسلوك يمكن ملاحظته", "What exactly is happening? Describe the gap as observable behavior")}
          <Textarea rows={2} value={f.gap} onChange={(e) => setF({ ...f, gap: e.target.value })} placeholder={t("مثال: تقارير المبيعات تصل متأخرة يومين", "e.g. sales reports arrive two days late")} /></label>
        <label className="block text-sm font-semibold space-y-1">{t("ما الأداء المطلوب؟ (اختياري)", "What performance is expected? (optional)")}
          <Textarea rows={2} value={f.expected} onChange={(e) => setF({ ...f, expected: e.target.value })} /></label>
        <ol className="space-y-4">
          {qs.map((q, n) => (
            <li key={q.id} className="rounded-2xl border border-foreground/10 bg-card p-4">
              <p className="text-sm font-bold leading-7"><span className="text-accent-ink">{n + 1}.</span> {ar ? q.ar : q.en}</p>
              {(ar ? q.hintAr : q.hintEn) && <p className="mt-1 text-xs text-foreground/60">{ar ? q.hintAr : q.hintEn}</p>}
              <div role="radiogroup" aria-label={ar ? q.ar : q.en} className="mt-3 flex flex-wrap gap-1.5">
                {opts.map(([v, text]) => (
                  <button key={v} type="button" role="radio" aria-checked={f.ans[q.id] === v} onClick={() => setA(q.id, v)}
                    className={`rounded-full border px-4 py-1.5 text-[13px] font-bold transition ${f.ans[q.id] === v ? "border-accent bg-accent/15 text-foreground" : "border-foreground/15 text-foreground/70 hover:bg-foreground/5"}`}>{text}</button>
                ))}
              </div>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setF(ar ? EX_AR : EX_EN)}>{t("جرّب مثالًا", "Load an example")}</Button>
          <Button variant="ghost" onClick={() => setF(EMPTY_DIAG)}><RotateCcw className="size-4" />{t("مسح", "Clear")}</Button>
        </div>
      </div>
      <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
        <div className={`rounded-2xl border p-5 ${TONE[r.verdict]}`} aria-live="polite" data-testid="diag-result">
          <p className="text-xs font-extrabold tracking-wide text-foreground/60">{t("النتيجة", "Result")}</p>
          <h3 className="mt-1 text-xl font-extrabold leading-8" data-testid="diag-verdict">{verdictText(r.verdict, L)}</h3>
          {done && r.provisional && <p className="mt-2 text-sm text-amber-700 dark:text-amber-400">{t("النتيجة مبدئية: أجبت «لا أعرف» عن بعض الأسئلة، وقد تتغير بعد التحقق منها.", "Provisional: some answers were \"not sure\" and the result may change once you check them.")}</p>}
          {!done && <p className="mt-2 text-sm text-foreground/65">{f.gap.trim() ? t(`متبقٍ ${r.missing.length} سؤال`, `${r.missing.length} question(s) left`) : t("ابدأ بوصف فجوة الأداء ثم أجب عن الأسئلة.", "Start by describing the gap, then answer the questions.")}</p>}
          {r.verdict === "unclear" && r.check.length === 0 && <p className="mt-2 text-sm text-foreground/70">{t("لم تظهر إجاباتك سببًا واضحًا. راجع وصف الفجوة: قد تكون غير محددة، أو قد يكون السبب خارج هذه الأسئلة.", "Your answers did not point to a cause. Re-check the gap description: it may be too vague, or the cause may be outside these questions.")}</p>}
          {r.causes.length > 0 && (<div className="mt-4 space-y-2.5">
            <p className="flex items-center gap-1.5 text-sm font-extrabold"><CircleAlert className="size-4" />{t("الأسباب المرجحة وما يقابلها", "Likely causes and what fits each")}</p>
            {r.causes.map((c) => (<div key={c.cause} className="rounded-xl bg-background/60 p-3 text-sm"><p className="font-bold">{ar ? c.ar : c.en}</p><p className="mt-0.5 text-foreground/70">{ar ? c.actionAr : c.actionEn}</p></div>))}
          </div>)}
          {r.trainingKind && <p className="mt-3 flex items-start gap-1.5 text-sm"><CircleCheck className="size-4 mt-1 shrink-0 text-emerald-600" /><span><b>{t("نوع التدريب المناسب: ", "Fitting kind of training: ")}</b>{trainingKindText(r.trainingKind, L)}</span></p>}
          {r.check.length > 0 && (<div className="mt-3 text-sm"><p className="flex items-center gap-1.5 font-extrabold"><CircleHelp className="size-4" />{t("تحقق منها قبل القرار", "Check before deciding")}</p>
            <ul className="mt-1 list-disc ps-6 text-foreground/70">{r.check.map((c) => <li key={c.cause}>{ar ? c.ar : c.en}</li>)}</ul></div>)}
        </div>
        {done && nextSteps(r).length > 0 && (<div className="rounded-2xl border border-foreground/10 p-4" data-testid="diag-next"><p className="text-sm font-extrabold">{t("الخطوة التالية", "Next step")}</p>
          <ul className="mt-2 space-y-2 text-sm">{nextSteps(r).map((n) => (<li key={n.tool} className="flex flex-wrap items-center justify-between gap-2"><span className="max-w-xl text-foreground/75">{ar ? n.ar : n.en}</span><a target="_blank" rel="noopener" className="rounded-full border border-foreground/20 px-3 py-1 text-xs font-bold hover:bg-foreground/5" href={toolPath(n.tool)}>{(() => { const d = TOOL_DEFS.find((x) => x.id === n.tool); return d ? (ar ? d.ar : d.en) : n.tool; })()}</a></li>))}</ul>
          <p className="mt-2 text-xs text-foreground/60">{t("اقتراحات منا. تُفتح الأداة في تبويب جديد فتبقى إجاباتك هنا، ولا تُنقل إلى الأداة الأخرى تلقائيًا.", "These are our suggestions. The tool opens in a new tab so your answers stay here; they are not passed to it automatically.")}</p></div>)}
        {done && <pre className="whitespace-pre-wrap rounded-2xl border border-foreground/10 p-4 font-[inherit] text-xs leading-6 text-foreground/75" data-testid="diag-brief">{brief}</pre>}
        {done && <div className="flex flex-wrap gap-2 print:hidden" data-testid="diag-result-actions">
          <Button onClick={copy}><Copy className="size-4" />{t("نسخ الملخص", "Copy summary")}</Button>
          <Button variant="outline" disabled={busy} onClick={() => xlsx()}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button variant="outline" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>}
        <p className="text-xs text-foreground/55">{t("مقتبسة من فكرة مخطط تحليل مشكلات الأداء لماجر وبايب (١٩٩٧) كما تصفه مصادر ثانوية، وليست نسخة منه. أداة مساعدة للتفكير وليست حكمًا نهائيًا. تعمل داخل المتصفح ولا تحفظ ما تكتبه ولا ترسله.", "Adapted from the idea of the Mager & Pipe performance analysis flowchart (1997) as described in secondary sources, not a copy of it. A thinking aid, not a final judgment. Runs in your browser; nothing is saved or sent.")}</p>
      </div>
    </TwoStepGrid>
  );
}
