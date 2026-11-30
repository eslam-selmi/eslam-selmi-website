import { useEffect, useMemo, useState } from "react";
import TwoStepGrid from "./TwoStepGrid";
import { Copy, RotateCcw, AlertTriangle, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { EMPTY_PLAN, LEVELS, METHOD_HINTS, planHasErrors, planText, timeline, validatePlan, type Level, type LevelPlan, type PlanForm } from "@/lib/toolkit/impactPlan";

const EXAMPLE_AR: PlanForm = { program: "مهارات التوجيه للمديرين", outcome: "خفض الشكاوى المتكررة", support: "جلسة متابعة فردية من المدير كل أسبوعين", levels: {
  1: { measure: "مدى ارتباط التدريب بعملهم", method: "استمارة تقييم نهاية الجلسة", baseline: "", days: "0", owner: "المدرب" },
  2: { measure: "درجة اختبار مهارات التوجيه", method: "اختبار قبلي وبعدي", baseline: "نفس الاختبار في أول يوم من التدريب", days: "0", owner: "المدرب" },
  3: { measure: "عدد جلسات التوجيه التي أجراها المدير", method: "ملاحظة المدير المباشر", baseline: "عدد الجلسات في الـ٣٠ يومًا قبل التدريب", days: "60", owner: "المدير المباشر" },
  4: { measure: "عدد الشكاوى المتكررة شهريًا", method: "تقرير خدمة العملاء", baseline: "متوسط شهري لآخر ٣ أشهر قبل التدريب", days: "120", owner: "مسؤول العمليات" } } };
const EXAMPLE_EN: PlanForm = { program: "Coaching skills for managers", outcome: "Fewer repeat complaints", support: "One-to-one follow-up from the manager every two weeks", levels: {
  1: { measure: "How relevant the training was to their work", method: "End-of-session feedback form", baseline: "", days: "0", owner: "Trainer" },
  2: { measure: "Coaching skills test score", method: "Pre and post test", baseline: "Same test on day 1 of training", days: "0", owner: "Trainer" },
  3: { measure: "Coaching conversations the manager held", method: "Line manager observation", baseline: "Count for the 30 days before training", days: "60", owner: "Line manager" },
  4: { measure: "Repeat complaints per month", method: "Customer service report", baseline: "Monthly average, last 3 months before training", days: "120", owner: "Operations lead" } } };

/** Tool 15. Runs in the browser; nothing is saved or sent. */
export default function ImpactPlanner() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const [f, setF] = useState<PlanForm>(EMPTY_PLAN);
  const [brand, setBrand] = useState<{ company: string; logoDataUrl?: string }>({ company: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem("tpl-brand-v1") || "{}"); setBrand({ company: typeof b.company === "string" ? b.company : "", logoDataUrl: typeof b.logo === "string" ? b.logo : undefined }); } catch { /* ignore */ } }, []);
  const [shown, setShown] = useState(false);
  const issues = useMemo(() => validatePlan(f), [f]);
  const blocked = planHasErrors(issues);
  const setLv = (n: Level, k: keyof LevelPlan, v: string) => setF((x) => ({ ...x, levels: { ...x.levels, [n]: { ...x.levels[n], [k]: v } } }));
  const msg = (field: string) => { const i = issues.find((x) => x.field === field); return i && shown ? <p className={`mt-1 text-xs ${i.level === "error" ? "text-destructive" : "text-amber-600"}`}>{ar ? i.ar : i.en}</p> : null; };
  const text = planText(f, ar ? "ar" : "en");
  const line = timeline(f);
  const max = Math.max(1, ...line.map((x) => x.days));
  const [busy, setBusy] = useState(false);
  async function xlsx() {
    setShown(true);
    if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first"));
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const rows = [
        ...LEVELS.map((L) => { const p = f.levels[L.n]; const d = Number(p.days); return [`${L.n}. ${ar ? L.ar : L.en}`, p.measure, p.method, L.n > 1 ? p.baseline : "", Number.isFinite(d) && p.days.trim() ? d : "", p.owner]; }),
        [t("الدعم بعد التدريب", "Support after training"), f.support, "", "", "", ""],
        ...issues.filter((i) => i.level === "warn").map((i) => [t("تنبيه", "Warning"), ar ? i.ar : i.en, "", "", "", ""]),
      ];
      const sample = JSON.stringify(f) === JSON.stringify(ar ? EXAMPLE_AR : EXAMPLE_EN);
      const title = `${t("خطة قياس الأثر", "Impact measurement plan")}: ${f.program} | ${t("النتيجة المستهدفة", "Target result")}: ${f.outcome}` + (sample ? t(" (مثال تجريبي)", " (sample data)") : "");
      const buf = await buildWorkbook(brand, [{ name: t("الخطة", "Plan"), rtl: ar, title, header: [t("المستوى", "Level"), t("ما يُقاس", "What is measured"), t("الأداة", "Tool"), t("المرجع قبل التدريب", "Before-training reference"), t("بعد كم يومًا", "Days after training"), t("المسؤول", "Owner")], rows, widths: [18, 36, 28, 32, 14, 20] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "impact-plan.xlsx"; a.click();
    } finally { setBusy(false); }
  }
  async function copy() {
    setShown(true);
    if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first"));
    try { await navigator.clipboard.writeText(text); toast.success(t("تم نسخ الخطة", "Plan copied")); } catch { toast.error(t("تعذر النسخ، حدد النص يدويًا", "Copy failed, select the text manually")); }
  }
  return (
    <TwoStepGrid className="" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-4">
        <label className="block text-sm font-semibold space-y-1">{t("اسم البرنامج", "Program name")}<Input value={f.program} onChange={(e) => setF({ ...f, program: e.target.value })} />{msg("program")}</label>
        <label className="block text-sm font-semibold space-y-1">{t("النتيجة التي يُراد أن يسهم فيها التدريب", "Result the training should contribute to")}<Input value={f.outcome} onChange={(e) => setF({ ...f, outcome: e.target.value })} />{msg("outcome")}</label>
        {LEVELS.map((L) => { const p = f.levels[L.n]; const k = `l${L.n}`; return (
          <fieldset key={L.n} className="rounded-2xl border border-foreground/15 p-4 space-y-3">
            <legend className="px-2 text-sm font-extrabold">{t("المستوى", "Level")} {L.n}: {ar ? L.ar : L.en}</legend>
            <p className="text-xs text-foreground/75">{ar ? L.defAr : L.defEn}</p>
            <label className="block text-sm font-semibold space-y-1">{t("ما الذي سيُقاس", "What will be measured")}<Input value={p.measure} onChange={(e) => setLv(L.n, "measure", e.target.value)} />{msg(`${k}.measure`)}</label>
            <label className="block text-sm font-semibold space-y-1">{t("الأداة", "Tool")}<Input value={p.method} onChange={(e) => setLv(L.n, "method", e.target.value)} list={`m${L.n}`} />
              <datalist id={`m${L.n}`}>{(ar ? METHOD_HINTS[L.n].ar : METHOD_HINTS[L.n].en).map((m) => <option key={m} value={m} />)}</datalist>{msg(`${k}.method`)}</label>
            {L.n > 1 && <label className="block text-sm font-semibold space-y-1">{t("المرجع قبل التدريب (كيف ومتى يُقاس)", "Before-training reference (how and when)")}<Input value={p.baseline} onChange={(e) => setLv(L.n, "baseline", e.target.value)} />{msg(`${k}.baseline`)}</label>}
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold space-y-1">{t("بعد كم يومًا من انتهاء التدريب", "Days after training ends")}<Input inputMode="numeric" value={p.days} onChange={(e) => setLv(L.n, "days", e.target.value)} />{msg(`${k}.days`)}</label>
              <label className="block text-sm font-semibold space-y-1">{t("من يجمع البيانات", "Who collects it")}<Input value={p.owner} onChange={(e) => setLv(L.n, "owner", e.target.value)} />{msg(`${k}.owner`)}</label>
            </div>
          </fieldset>); })}
        <label className="block text-sm font-semibold space-y-1">{t("الدعم بعد التدريب لتطبيق السلوك", "Support after training to apply the behavior")}<Textarea rows={2} value={f.support} onChange={(e) => setF({ ...f, support: e.target.value })} placeholder={t("مثال: متابعة المدير، أدوات مساعدة، تذكيرات", "e.g. manager follow-up, job aids, reminders")} />{msg("support")}</label>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => { setF(ar ? EXAMPLE_AR : EXAMPLE_EN); setShown(true); }}>{t("جرّب مثالًا", "Load an example")}</Button>
          <Button type="button" onClick={copy}><Copy className="size-4" />{t("نسخ الخطة", "Copy plan")}</Button>
          <Button type="button" variant="outline" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" variant="ghost" onClick={() => { setF(EMPTY_PLAN); setShown(false); }}><RotateCcw className="size-4" />{t("مسح", "Clear")}</Button>
        </div>
        {brand.company ? <p className="text-xs text-foreground/60">{t("يحمل التصدير اسم منشأتك وشعارها المحفوظين في صفحة القوالب.", "Exports carry the company name and logo saved on the templates page.")}</p> : null}
      </div>
      <div className="space-y-4">
        <section aria-label={t("الجدول الزمني", "Timeline")} className="rounded-2xl border border-foreground/15 p-4">
          <h2 className="font-extrabold">{t("متى يُقاس كل مستوى", "When each level is measured")}</h2>
          <p className="text-xs text-foreground/75">{t("الشريط يمثل عدد الأيام بعد انتهاء التدريب، وليس مدة القياس.", "Each bar is the number of days after training ends, not how long the measure takes.")}</p>
          {line.length === 0 ? <p data-testid="plan-empty" className="mt-2 text-sm text-foreground/75">{t("أدخل عدد الأيام لكل مستوى لتظهر الخطة هنا.", "Enter days for each level to see the plan here.")}</p> : (
            <ol className="mt-3 space-y-2">
              {line.map((x) => { const L = LEVELS[x.n - 1]!; return (
                <li key={x.n} className="flex items-center gap-3 text-sm">
                  <span className="w-28 shrink-0 font-bold">{x.n}. {ar ? L.ar : L.en}</span>
                  <span className="h-2 flex-1 rounded-full bg-foreground/10"><span className="block h-2 rounded-full bg-accent" style={{ width: `${Math.max(4, (x.days / max) * 100)}%` }} /></span>
                  <span className="w-32 shrink-0 text-end tabular-nums" dir="ltr">{x.days} {t("يوم بعد التدريب", "days after")}</span>
                </li>); })}
            </ol>
          )}
        </section>
        {shown && issues.length > 0 && (
          <section className="rounded-2xl border border-gold/50 p-4 text-sm" role="status">
            <h2 className="font-extrabold flex items-center gap-2"><AlertTriangle className="size-4" />{t("للمراجعة", "To review")}</h2>
            <ul className="mt-2 list-disc ps-5 space-y-1">{issues.map((i) => <li key={i.field}>{ar ? i.ar : i.en}</li>)}</ul>
          </section>
        )}
        <section className="rounded-2xl border border-foreground/15 p-4">
          <h2 className="font-extrabold">{t("الخطة", "The plan")}</h2>
          <pre data-testid="plan-text" className="mt-2 whitespace-pre-wrap text-sm leading-7 font-sans">{blocked ? t("تظهر الخطة هنا بعد استكمال الحقول المطلوبة.", "The plan appears here once the required fields are complete.") : text}</pre>
        </section>
        <p className="text-xs text-foreground/75">{t("أسماء المستويات الأربعة وتعريفاتها وفق وصف Kirkpatrick Partners. أسئلة المراجعة من تصميم الأداة وليست قواعد من ذلك المصدر. تعمل داخل المتصفح ولا تحفظ ما تكتبه ولا ترسله.", "The four level names and definitions follow the Kirkpatrick Partners description. The review prompts are this tool's own design, not rules from that source. Runs in your browser; nothing is saved or sent.")}</p>
      </div>
    </TwoStepGrid>
  );
}
