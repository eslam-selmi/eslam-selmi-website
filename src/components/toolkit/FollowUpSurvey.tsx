import { useEffect, useMemo, useState } from "react";
import { Copy, RotateCcw, AlertTriangle, FileSpreadsheet, Printer, Check, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";
import TwoStepGrid from "./TwoStepGrid";
import { BARRIER_OPTIONS, DIMS, EMPTY_FUP, EXAMPLE_FUP, MAX_PICK, QBANK, fupHasErrors, fupRows, fupText, validateFup, type Dim, type FollowUpForm } from "@/lib/toolkit/followUpSurvey";

const KEY = "toolkit.t16.v1";
const valid = (v: unknown): v is FollowUpForm => {
  if (typeof v !== "object" || v === null) return false;
  const f = v as FollowUpForm;
  return typeof f.program === "string" && Array.isArray(f.behaviors) && f.behaviors.every((b) => typeof b === "string") && Array.isArray(f.picked) && f.picked.every((p) => typeof p === "string");
};

/** Tool 16. The composed survey is saved on this device only. There is no respondent link and no response collection today: export or copy the survey and send it through your own channels. */
export default function FollowUpSurvey() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [f, setF, clear] = usePersisted<FollowUpForm>(KEY, () => EMPTY_FUP, valid);
  const [brand, setBrand] = useState<{ company: string; logoDataUrl?: string }>({ company: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem("tpl-brand-v1") || "{}"); setBrand({ company: typeof b.company === "string" ? b.company : "", logoDataUrl: typeof b.logo === "string" ? b.logo : undefined }); } catch { /* ignore */ } }, []);
  const [busy, setBusy] = useState(false);
  const issues = useMemo(() => validateFup(f), [f]);
  const untouched = JSON.stringify(f) === JSON.stringify(EMPTY_FUP);
  const blocked = fupHasErrors(issues);
  const sample = JSON.stringify(f) === JSON.stringify(EXAMPLE_FUP);
  const title = t("استبيان متابعة بعد التدريب", "Post-training follow-up survey");
  const toggle = (id: string) => setF((x) => (x.picked.includes(id) ? { ...x, picked: x.picked.filter((p) => p !== id) } : x.picked.length >= MAX_PICK ? x : { ...x, picked: [...x.picked, id] }));
  const setBeh = (i: number, v: string) => setF((x) => { const behaviors = [...x.behaviors] as [string, string, string]; behaviors[i] = v; return { ...x, behaviors }; });
  const msg = (field: string) => { const i = issues.find((x) => x.field === field); return i && !untouched ? <p className={`mt-1 text-xs ${i.level === "error" ? "text-destructive" : "text-amber-600"}`}>{ar ? i.ar : i.en}</p> : null; };
  async function copy() {
    if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first"));
    try { await navigator.clipboard.writeText(fupText(f, ar)); toast.success(t("تم نسخ الاستبيان", "Survey copied")); } catch { toast.error(t("تعذر النسخ، حدد النص يدويًا", "Copy failed, select the text manually")); }
  }
  async function xlsx() {
    if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first"));
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const days = [f.d30 && "30", f.d60 && "60", f.d90 && "90"].filter(Boolean).join("، ");
      const buf = await buildWorkbook(brand, [{ name: t("الاستبيان", "Survey"), rtl: ar, title: `${title}: ${f.program} (${t("بعد", "after")} ${days} ${t("يومًا", "days")})` + (sample ? t(" (مثال تجريبي)", " (sample data)") : ""), header: [t("القسم", "Section"), t("السؤال", "Question"), t("صيغة الإجابة", "Answer format")], rows: fupRows(f, ar), widths: [26, 70, 16] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "follow-up-survey.xlsx"; a.click();
    } finally { setBusy(false); }
  }
  const dims = Object.keys(DIMS) as Dim[];
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <TwoStepGrid className="print:block" dir={ar ? "rtl" : "ltr"}>
        <div className="space-y-4 print:hidden">
          <p className="max-w-3xl text-sm text-foreground/80">{t("ركّب استبيان متابعة قصيرًا يُرسل للمتدربين بعد أسابيع: اكتب السلوكيات التي تتابعها، واختر أسئلة من مكتبة مبنية على بنك أسئلة Kirkpatrick Partners للاستخدام المتأخر، ثم انسخه أو صدّره واستخدمه في قنواتك.", "Compose a short follow-up survey sent weeks after training: write the behaviors you track, pick questions from a bank built on the Kirkpatrick Partners delayed-use question bank, then copy or export it and use it in your own channels.")}</p>
          <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("ما تركّبه يُحفظ في هذا المتصفح وهذا الجهاز فقط. لا يوجد اليوم رابط يجمع الإجابات: الأداة تُخرج لك نص الاستبيان وملفه فقط، وإرساله وجمع الردود يتم عبر وسائلك أنت.", "What you compose is saved in this browser on this device only. There is no answer-collecting link today: the tool produces the survey text and file only; you send it and collect responses through your own channels.")}</p>
          <label className="block text-sm font-semibold space-y-1">{t("اسم البرنامج", "Program name")}<Input value={f.program} onChange={(e) => setF({ ...f, program: e.target.value })} />{msg("program")}</label>
          <fieldset className="space-y-2">
            <legend className="text-sm font-extrabold">{t("السلوكيات التي تتابعها (حتى ثلاثة)", "Behaviors you follow up (up to three)")}</legend>
            <p className="text-xs text-foreground/70">{t("اكتب كل سلوك كما يُلاحظ في العمل، كما في أداة الملف الوظيفي (ت٤).", "Write each behavior as it is observed at work, as in the role profile tool (t4).")}</p>
            {[0, 1, 2].map((i) => <Input key={i} value={f.behaviors[i]} onChange={(e) => setBeh(i, e.target.value)} placeholder={t(`السلوك ${i + 1}`, `Behavior ${i + 1}`)} />)}
            {msg("behaviors")}
          </fieldset>
          <fieldset className="flex flex-wrap items-center gap-4">
            <legend className="sr-only">{t("مواعيد الإرسال", "Send timings")}</legend>
            <span className="text-sm font-extrabold">{t("يُرسل بعد:", "Send after:")}</span>
            {([["d30", "30"], ["d60", "60"], ["d90", "90"]] as const).map(([k, d]) => (
              <label key={k} className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.checked })} /><bdi dir="ltr">{d}</bdi> {t("يومًا", "days")}</label>
            ))}
            {msg("days")}
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="text-sm font-extrabold">{t(`مكتبة الأسئلة (اختر حتى ${MAX_PICK})`, `Question bank (pick up to ${MAX_PICK})`)}</legend>
            {dims.map((dim) => (
              <section key={dim} className="space-y-1.5">
                <h3 className="text-sm font-bold">{DIMS[dim][ar ? "ar" : "en"]} <span className="text-xs font-normal text-foreground/60">{DIMS[dim][ar ? "srcAr" : "srcEn"]}</span></h3>
                {QBANK.filter((q) => q.dim === dim).map((q) => { const on = f.picked.includes(q.id); return (
                  <div key={q.id} className="flex items-start justify-between gap-2 rounded-xl border border-foreground/10 p-2.5">
                    <p className="text-sm">{ar ? q.ar : q.en}{q.kind === "check" && <span className="block text-xs text-foreground/60">{BARRIER_OPTIONS.length} {t("اختيارات جاهزة", "ready options")}</span>}</p>
                    <Button type="button" size="sm" variant={on ? "default" : "outline"} aria-pressed={on} disabled={!on && f.picked.length >= MAX_PICK} onClick={() => toggle(q.id)}>{on ? <Check className="size-4" /> : <Plus className="size-4" />}{on ? t("في الاستبيان", "In survey") : t("أضف", "Add")}</Button>
                  </div>); })}
              </section>
            ))}
            {msg("picked")}
          </fieldset>
          <label className="block text-sm font-semibold space-y-1">{t("سؤال من عندك (اختياري)", "Your own question (optional)")}<Input value={f.custom} onChange={(e) => setF({ ...f, custom: e.target.value })} /></label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setF(EXAMPLE_FUP)}>{t("جرّب مثالًا", "Load an example")}</Button>
            <Button type="button" variant="ghost" onClick={() => clear()}><RotateCcw className="size-4" />{t("مسح", "Clear")}</Button>
          </div>
        </div>
        <div className="space-y-4 print:hidden" data-testid="t16-result">
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={copy}><Copy className="size-4" />{t("نسخ الاستبيان", "Copy survey")}</Button>
            <Button type="button" variant="outline" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
            <Button type="button" variant="outline" onClick={() => { if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first")); window.print(); }}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
          </div>
          {brand.company ? <p className="text-xs text-foreground/60">{t("يحمل التصدير اسم منشأتك وشعارها المحفوظين في صفحة القوالب.", "Exports carry the company name and logo saved on the templates page.")}</p> : null}
          {issues.filter((i) => i.level === "warn").length > 0 && <div className="rounded-2xl border border-foreground/10 p-4 text-sm space-y-1.5" aria-live="polite">
            {issues.filter((i) => i.level === "warn").map((i, n) => <p key={n} className="flex items-start gap-2"><AlertTriangle className="size-4 mt-0.5 shrink-0 text-amber-600" />{ar ? i.ar : i.en}</p>)}
          </div>}
          <section className="rounded-2xl border border-foreground/15 p-4">
            <h2 className="font-extrabold">{t("معاينة الاستبيان", "Survey preview")}</h2>
            <pre data-testid="t16-text" className="mt-2 whitespace-pre-wrap text-sm leading-7 font-sans">{blocked ? t("يظهر الاستبيان هنا بعد استكمال الحقول المطلوبة.", "The survey appears here once the required fields are complete.") : fupText(f, ar)}</pre>
          </section>
          <p className="text-xs text-foreground/70">{t("الأسئلة إعادة صياغة وترجمة منّا لبنود بنك أسئلة Kirkpatrick Partners قسم «أسئلة للاستخدام المتأخر بعد التدريب» (يونيو ٢٠٢٤)، والتصنيف يتبع أبعاده (ملاءمة ورضا مؤجلان، تعلم، سلوك، عوامل مساعدة، مؤشرات مبكرة). توصية المصدر: أسئلة قليلة من كل بُعد، ومقياس اتفاق ٠-١٠، وحقل تعليق كلما أمكن. اختيار المواعيد والتحققات وحد الأربعة أسئلة من وضعنا. الصياغة العربية ليست نص المصدر.", "The questions are our paraphrase and translation of items in the Kirkpatrick Partners question bank, section Questions For Delayed Use After Training (June 2024), and the grouping follows its dimensions (delayed relevance and satisfaction, learning, behavior, required drivers, leading indicators). The source advises few questions per dimension, a 0-10 agreement scale and a comment field where possible. The day choices, checks and four-question guidance are ours. The Arabic wording is not the source's text.")}</p>
        </div>
      </TwoStepGrid>
      {!blocked && <PrintSheet title={`${title}: ${f.program}`} head={[t("القسم", "Section"), t("السؤال", "Question"), t("صيغة الإجابة", "Answer format")]} rows={fupRows(f, ar)} sample={sample} brand={brand} note={t("استبيان معد للإرسال عبر قنواتك؛ لا توجد ردود مجموعة داخل الأداة. الأسئلة معدلة عن بنك أسئلة Kirkpatrick Partners للاستخدام المتأخر.", "A survey to send through your own channels; no responses are collected inside the tool. Questions adapted from the Kirkpatrick Partners delayed-use question bank.")} />}
    </div>
  );
}
