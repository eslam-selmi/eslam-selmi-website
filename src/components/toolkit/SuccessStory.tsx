import { useEffect, useMemo, useState } from "react";
import { Copy, RotateCcw, AlertTriangle, FileSpreadsheet, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";
import TwoStepGrid from "./TwoStepGrid";
import { EMPTY_STORY, EXAMPLE_STORY, STORY_QUESTIONS, storyHasErrors, storyRows, storyText, validateStory, type StoryForm } from "@/lib/toolkit/successStory";

const KEY = "toolkit.t17.v1";
const valid = (v: unknown): v is StoryForm => {
  if (typeof v !== "object" || v === null) return false;
  const f = v as StoryForm;
  return typeof f.program === "string" && typeof f.impact === "string" && Array.isArray(f.cases) && Array.isArray(f.answers);
};

/** Tool 17, Success Case Method. Saved on this device only; there is no respondent link and no response collection today: document the cases you gather yourself, then export. */
export default function SuccessStory() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [f, setF, clear] = usePersisted<StoryForm>(KEY, () => EMPTY_STORY, valid);
  const [brand, setBrand] = useState<{ company: string; logoDataUrl?: string }>({ company: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem("tpl-brand-v1") || "{}"); setBrand({ company: typeof b.company === "string" ? b.company : "", logoDataUrl: typeof b.logo === "string" ? b.logo : undefined }); } catch { /* ignore */ } }, []);
  const [busy, setBusy] = useState(false);
  const issues = useMemo(() => validateStory(f), [f]);
  const blocked = storyHasErrors(issues);
  const untouched = JSON.stringify(f) === JSON.stringify(EMPTY_STORY);
  const sample = JSON.stringify(f) === JSON.stringify(EXAMPLE_STORY);
  const title = t("جامع قصص النجاح", "Success story collector");
  const msg = (field: string) => { const i = issues.find((x) => x.field === field); return i && !untouched ? <p className={`mt-1 text-xs ${i.level === "error" ? "text-destructive" : "text-amber-600"}`}>{ar ? i.ar : i.en}</p> : null; };
  const setCase = (i: number, k: "name" | "degree" | "notes", v: string) => setF((x) => { const cases = x.cases.map((c, j) => (j === i ? { ...c, [k]: v } : c)) as StoryForm["cases"]; return { ...x, cases }; });
  const setAnswer = (i: number, v: string) => setF((x) => { const answers = x.answers.map((a, j) => (j === i ? v : a)) as StoryForm["answers"]; return { ...x, answers }; });
  async function copy() {
    if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first"));
    try { await navigator.clipboard.writeText(storyText(f, ar)); toast.success(t("تم النسخ", "Copied")); } catch { toast.error(t("تعذر النسخ، حدد النص يدويًا", "Copy failed, select the text manually")); }
  }
  async function xlsx() {
    if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first"));
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook(brand, [{ name: t("قصص النجاح", "Success stories"), rtl: ar, title: `${title}: ${f.program}` + (sample ? t(" (مثال تجريبي)", " (sample data)") : ""), header: [t("البند", "Item"), t("المحتوى ١", "Content 1"), t("المحتوى ٢", "Content 2"), t("المحتوى ٣", "Content 3")], rows: storyRows(f, ar), widths: [44, 34, 22, 50] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "success-stories.xlsx"; a.click();
    } finally { setBusy(false); }
  }
  const usedIdx = f.cases.map((c, i) => ({ c, i })).filter(({ c }) => c.name.trim());
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <TwoStepGrid className="print:block" dir={ar ? "rtl" : "ltr"}>
        <div className="space-y-4 print:hidden">
          <p className="max-w-3xl text-sm text-foreground/80">{t("بطريقة الحالة الناجحة (Success Case Method) لا تقيس المتوسط، بل تختار أنجح المتدربين وأضعفهم وتفهم لماذا: عرّف شكل النجاح، أدخل الحالات التي جمعتها، اختر الأنجح والأضعف، ثم وثّق الحالة الأنجح بأربعة أسئلة وصدّرها.", "With the Success Case Method you do not measure the average; you pick the strongest and weakest trainees and learn why: define what success looks like, enter the cases you gathered, pick strongest and weakest, document the strongest with four questions, and export.")}</p>
          <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("ما تكتبه يُحفظ في هذا المتصفح وهذا الجهاز فقط. لا يوجد اليوم نموذج يستقبل قصص المتدربين داخل الأداة: تجمع الحالات بنفسك (مقابلة أو رسائل) وتوثّقها هنا، ثم تصدّر الناتج.", "What you write is saved in this browser on this device only. There is no form collecting trainees' stories inside the tool today: you gather the cases yourself (interview or messages) and document them here, then export.")}</p>
          <label className="block text-sm font-semibold space-y-1">{t("اسم البرنامج", "Program name")}<Input value={f.program} onChange={(e) => setF({ ...f, program: e.target.value })} />{msg("program")}</label>
          <label className="block text-sm font-semibold space-y-1">{t("شكل النجاح: ما الذي يجب أن يتغير في العمل؟ (نموذج الأثر)", "What success looks like: what should change at work? (impact model)")}<Textarea rows={2} value={f.impact} onChange={(e) => setF({ ...f, impact: e.target.value })} />{msg("impact")}</label>
          <fieldset className="space-y-3">
            <legend className="text-sm font-extrabold">{t("الحالات التي جمعتها (حتى ثلاث)", "Cases you gathered (up to three)")}</legend>
            {f.cases.map((c, i) => (
              <section key={i} className="space-y-2 rounded-2xl border border-foreground/15 p-4">
                <div className="grid gap-2 md:grid-cols-[2fr_1fr]">
                  <label className="text-sm font-semibold">{t("الحالة", "Case")} {i + 1}<Input value={c.name} onChange={(e) => setCase(i, "name", e.target.value)} placeholder={t("اسم أو وصف المتدرب", "Trainee name or description")} /></label>
                  <label className="text-sm font-semibold">{t("درجة التطبيق (١-٥)", "Application (1-5)")}<Input inputMode="numeric" dir="ltr" value={c.degree} onChange={(e) => setCase(i, "degree", e.target.value)} /></label>
                </div>
                <Textarea rows={2} value={c.notes} onChange={(e) => setCase(i, "notes", e.target.value)} placeholder={t("ماذا لاحظت؟ شواهد وأرقام إن وجدت", "What did you observe? Evidence and numbers if any")} />
              </section>
            ))}
            {msg("cases")}
          </fieldset>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block text-sm font-semibold space-y-1">{t("أنجح حالة", "Strongest case")}
              <select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={f.best} onChange={(e) => setF({ ...f, best: e.target.value })}><option value="">{t("اختر", "Pick")}</option>{usedIdx.map(({ c, i }) => <option key={i} value={String(i)}>{c.name}</option>)}</select>{msg("best")}</label>
            <label className="block text-sm font-semibold space-y-1">{t("أضعف حالة", "Weakest case")}
              <select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={f.worst} onChange={(e) => setF({ ...f, worst: e.target.value })}><option value="">{t("اختر", "Pick")}</option>{usedIdx.map(({ c, i }) => <option key={i} value={String(i)}>{c.name}</option>)}</select>{msg("worst")}</label>
          </div>
          <fieldset className="space-y-3">
            <legend className="text-sm font-extrabold">{t("توثيق الحالة الأنجح", "Document the strongest case")}</legend>
            {STORY_QUESTIONS.map((q, i) => (
              <label key={i} className="block text-sm font-semibold space-y-1">{ar ? q.ar : q.en}<Textarea rows={2} value={f.answers[i]} onChange={(e) => setAnswer(i, e.target.value)} /></label>
            ))}
            {msg("answers")}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setF(EXAMPLE_STORY)}>{t("جرّب مثالًا", "Load an example")}</Button>
            <Button type="button" variant="ghost" onClick={() => clear()}><RotateCcw className="size-4" />{t("مسح", "Clear")}</Button>
          </div>
        </div>
        <div className="space-y-4 print:hidden" data-testid="t17-result">
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={copy}><Copy className="size-4" />{t("نسخ التوثيق", "Copy documentation")}</Button>
            <Button type="button" variant="outline" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
            <Button type="button" variant="outline" onClick={() => { if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first")); window.print(); }}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
          </div>
          {brand.company ? <p className="text-xs text-foreground/60">{t("يحمل التصدير اسم منشأتك وشعارها المحفوظين في صفحة القوالب.", "Exports carry the company name and logo saved on the templates page.")}</p> : null}
          {issues.filter((i) => i.level === "warn").length > 0 && <div className="rounded-2xl border border-foreground/10 p-4 text-sm space-y-1.5" aria-live="polite">
            {issues.filter((i) => i.level === "warn").map((i, n) => <p key={n} className="flex items-start gap-2"><AlertTriangle className="size-4 mt-0.5 shrink-0 text-amber-600" />{ar ? i.ar : i.en}</p>)}
          </div>}
          <section className="rounded-2xl border border-foreground/15 p-4">
            <h2 className="font-extrabold">{t("معاينة التوثيق", "Documentation preview")}</h2>
            <pre data-testid="t17-text" className="mt-2 whitespace-pre-wrap text-sm leading-7 font-sans">{blocked ? t("يظهر التوثيق هنا بعد استكمال الحقول المطلوبة.", "The documentation appears here once the required fields are complete.") : storyText(f, ar)}</pre>
          </section>
          <p className="text-xs text-foreground/70">{t("الطريقة: «الحالة الناجحة» لروبرت برينكرهوف (2003) كما لخّصتها صفحة BetterEvaluation التي قرأناها: اختيار أنجح الحالات وأضعفها وفحصها، وخطواتها الخمس (التركيز، نموذج الأثر، مسح البحث عن الحالات، المقابلة والتوثيق، نشر النتائج)، وأسئلة الدراسة الأربعة (ما الذي يحدث، ما النتائج، ما قيمتها، كيف يتحسن العمل). أسئلة التوثيق والفحوص والصياغة العربية من وضعنا. جمع الحالات من المتدربين يتم خارج الأداة اليوم.", "Method: Robert Brinkerhoff's Success Case Method (2003) as summarized on the BetterEvaluation page we read: pick the most and least successful cases and examine them; five steps (focus, impact model, screening survey, interview and document, share findings); four study questions (what is happening, what results, what value, how to improve). The documentation questions, checks and Arabic wording are ours. Gathering cases from trainees happens outside the tool today.")}</p>
        </div>
      </TwoStepGrid>
      {!blocked && <PrintSheet title={`${title}: ${f.program}`} head={[t("البند", "Item"), t("المحتوى ١", "Content 1"), t("المحتوى ٢", "Content 2"), t("المحتوى ٣", "Content 3")]} rows={storyRows(f, ar)} sample={sample} brand={brand} note={t("توثيق لحالات جمعتها بنفسك خارج الأداة. الطريقة: الحالة الناجحة لبرينكرهوف (2003) حسب صفحة BetterEvaluation.", "Documentation of cases you gathered outside the tool. Method: Brinkerhoff's Success Case Method (2003) per the BetterEvaluation page.")} />}
    </div>
  );
}
