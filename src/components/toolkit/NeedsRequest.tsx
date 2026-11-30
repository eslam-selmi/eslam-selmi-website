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
import { EMPTY_REQ, EXAMPLE_REQ_EN, FORMATS, TYPE_LABEL, exampleReq, requestHasErrors, requestRows, requestText, validateRequest, type RequestForm, type RequestType } from "@/lib/toolkit/needsRequest";

const KEY = "toolkit.t37.v1";
const valid = (v: unknown): v is RequestForm => {
  if (typeof v !== "object" || v === null) return false;
  const f = v as RequestForm;
  return typeof f.name === "string" && typeof f.email === "string" && typeof f.situation === "string" && typeof f.outcome === "string" && typeof f.type === "string";
};

/** Tool 37, corporate needs request brief. Saved on this device only; nothing is sent and no notification reaches anyone: the company fills the brief, then copies or exports it and sends it through its own channels. */
export default function NeedsRequest() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [f, setF, clear] = usePersisted<RequestForm>(KEY, () => EMPTY_REQ, valid);
  const [brand, setBrand] = useState<{ company: string; logoDataUrl?: string }>({ company: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem("tpl-brand-v1") || "{}"); setBrand({ company: typeof b.company === "string" ? b.company : "", logoDataUrl: typeof b.logo === "string" ? b.logo : undefined }); } catch { /* ignore */ } }, []);
  const [busy, setBusy] = useState(false);
  const issues = useMemo(() => validateRequest(f), [f]);
  const blocked = requestHasErrors(issues);
  const untouched = JSON.stringify(f) === JSON.stringify(EMPTY_REQ);
  const sample = JSON.stringify(f) === JSON.stringify(exampleReq(true)) || JSON.stringify(f) === JSON.stringify(EXAMPLE_REQ_EN);
  const title = t("نموذج طلب احتياج من الشركات", "Corporate needs request form");
  const set = (k: keyof RequestForm, v: string) => setF((x) => ({ ...x, [k]: v }));
  const msg = (field: string) => { const i = issues.find((x) => x.field === field); return i && !untouched ? <p className={`mt-1 text-xs ${i.level === "error" ? "text-destructive" : "text-amber-600"}`}>{ar ? i.ar : i.en}</p> : null; };
  async function copy() {
    if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first"));
    try { await navigator.clipboard.writeText(requestText(f, ar)); toast.success(t("تم النسخ", "Copied")); } catch { toast.error(t("تعذر النسخ، حدد النص يدويًا", "Copy failed, select the text manually")); }
  }
  async function xlsx() {
    if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first"));
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook(brand, [{ name: t("طلب احتياج", "Needs request"), rtl: ar, title: `${title}: ${f.dept || f.name}` + (sample ? t(" (مثال تجريبي)", " (sample data)") : ""), header: [t("القسم", "Section"), t("البند", "Item"), t("الإجابة", "Answer")], rows: requestRows(f, ar), widths: [18, 28, 60] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "needs-request.xlsx"; a.click();
    } finally { setBusy(false); }
  }
  const selCls = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <TwoStepGrid className="print:block" dir={ar ? "rtl" : "ltr"}>
        <div className="space-y-4 print:hidden">
          <p className="max-w-3xl text-sm text-foreground/80">{t("نموذج موحّد بثلاثة أقسام: بيانات مقدم الطلب، ثم تفاصيل الطلب، ثم الأثر العملي المطلوب. عبّئه باسم شركتك وصنّف الطلب (تدريب، قياس، تصميم)، ثم انسخ الملخص أو صدّره وأرسله لمقدم الخدمة.", "A standardized three-part form: requester details, request details, then the desired business impact. Fill it for your company, class the request (training, measurement, design), then copy or export the brief and send it to the provider.")}</p>
          <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("ما تكتبه يُحفظ في هذا المتصفح وهذا الجهاز فقط. لا يصل الطلب إلى أحد تلقائيًا ولا يوجد إشعار: بعد التعبئة انسخ الملخص أو صدّره وأرسله بنفسك بقنواتك.", "What you write is saved in this browser on this device only. The request reaches no one automatically and there is no notification: after filling it, copy or export the brief and send it yourself through your own channels.")}</p>
          <fieldset className="space-y-3">
            <legend className="text-sm font-extrabold">{t("١. بيانات مقدم الطلب", "1. Requester details")}</legend>
            <div className="grid gap-2 md:grid-cols-2">
              <label className="text-sm font-semibold">{t("الاسم", "Name")}<Input value={f.name} onChange={(e) => set("name", e.target.value)} />{msg("name")}</label>
              <label className="text-sm font-semibold">{t("المسمى الوظيفي", "Job title")}<Input value={f.title} onChange={(e) => set("title", e.target.value)} /></label>
              <label className="text-sm font-semibold">{t("القسم", "Department")}<Input value={f.dept} onChange={(e) => set("dept", e.target.value)} /></label>
              <label className="text-sm font-semibold">{t("البريد الإلكتروني", "Email")}<Input dir="ltr" value={f.email} onChange={(e) => set("email", e.target.value)} />{msg("email")}</label>
            </div>
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="text-sm font-extrabold">{t("٢. تفاصيل الطلب", "2. Request details")}</legend>
            <label className="block text-sm font-semibold space-y-1">{t("نوع الطلب", "Request type")}
              <select className={selCls} value={f.type} onChange={(e) => set("type", e.target.value as RequestType)}>
                {(Object.keys(TYPE_LABEL) as RequestType[]).map((k) => <option key={k} value={k}>{TYPE_LABEL[k][ar ? "ar" : "en"]}</option>)}
              </select></label>
            <label className="block text-sm font-semibold space-y-1">{t("ما الموقف أو التحدي الذي دفع لهذا الطلب؟", "What situation or challenge is prompting this request?")}<Textarea rows={2} value={f.situation} onChange={(e) => set("situation", e.target.value)} placeholder={t("صف موقفًا واقعًا أظهر الفجوة", "Describe a real situation that showed the gap")} />{msg("situation")}</label>
            <label className="block text-sm font-semibold space-y-1">{t("الموضوعات والمهارات المطلوبة", "Topics and skills needed")}<Textarea rows={2} value={f.topics} onChange={(e) => set("topics", e.target.value)} />{msg("topics")}</label>
            <div className="grid gap-2 md:grid-cols-2">
              <label className="text-sm font-semibold">{t("الصيغة المفضلة", "Preferred format")}
                <select className={selCls} value={f.format} onChange={(e) => set("format", e.target.value)}><option value="">{t("اختر", "Pick")}</option>{FORMATS.map((o) => <option key={o.key} value={o.key}>{ar ? o.ar : o.en}</option>)}</select></label>
              <label className="text-sm font-semibold">{t("لمن هذا الحل؟", "Who is it for?")}<Input value={f.audience} onChange={(e) => set("audience", e.target.value)} placeholder={t("فرد، قسم، الشركة كاملة", "Individual, department, whole company")} /></label>
              <label className="text-sm font-semibold">{t("هل يوجد حل قائم حاليًا؟", "Does a solution already exist?")}<Input value={f.exists} onChange={(e) => set("exists", e.target.value)} placeholder={t("نعم، لا، تعلم ذاتي", "Yes, no, informal learning")} /></label>
              <label className="text-sm font-semibold">{t("محاولات سابقة لاكتساب المهارة", "Earlier actions to build the skill")}<Input value={f.actions} onChange={(e) => set("actions", e.target.value)} /></label>
            </div>
            <label className="block text-sm font-semibold space-y-1">{t("مواد قائمة يمكن البناء عليها", "Existing materials to build on")}<Input value={f.materials} onChange={(e) => set("materials", e.target.value)} /></label>
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="text-sm font-extrabold">{t("٣. الأثر العملي", "3. Business impact")}</legend>
            <div className="grid gap-2 md:grid-cols-2">
              <label className="text-sm font-semibold">{t("عدد المستفيدين المتوقع", "Expected learners")}<Input inputMode="numeric" dir="ltr" value={f.learners} onChange={(e) => set("learners", e.target.value)} />{msg("learners")}</label>
              <label className="text-sm font-semibold">{t("الميزانية إن وجدت (اختياري)", "Budget if any (optional)")}<Input value={f.budget} onChange={(e) => set("budget", e.target.value)} /></label>
            </div>
            <label className="block text-sm font-semibold space-y-1">{t("المهارات التي سيكتسبها المتعلمون", "Skills learners will gain")}<Textarea rows={2} value={f.skills} onChange={(e) => set("skills", e.target.value)} /></label>
            <label className="block text-sm font-semibold space-y-1">{t("النتيجة العملية المطلوبة وعلاقتها بأهداف الشركة", "Desired business outcome and its link to company goals")}<Textarea rows={2} value={f.outcome} onChange={(e) => set("outcome", e.target.value)} />{msg("outcome")}</label>
            <label className="block text-sm font-semibold space-y-1">{t("ما الذي تتوقعون أن يفعله المتعلمون بعد الحل ولم يكونوا يفعلونه قبله؟", "What should learners do after the solution that they could not do before?")}<Textarea rows={2} value={f.after} onChange={(e) => set("after", e.target.value)} /></label>
            <label className="block text-sm font-semibold space-y-1">{t("كيف ستقيسون فاعلية الحل؟", "How will you measure the solution's effectiveness?")}<Input value={f.measure} onChange={(e) => set("measure", e.target.value)} placeholder={t("مراجعات أداء، اختبار مهارات، مؤشرات القسم", "Performance reviews, skills checks, department metrics")} />{msg("measure")}</label>
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setF(exampleReq(ar))}>{t("جرّب مثالًا", "Load an example")}</Button>
            <Button type="button" variant="ghost" onClick={() => clear()}><RotateCcw className="size-4" />{t("مسح", "Clear")}</Button>
          </div>
        </div>
        <div className="space-y-4 print:hidden" data-testid="t37-result">
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={copy}><Copy className="size-4" />{t("نسخ الملخص", "Copy brief")}</Button>
            <Button type="button" variant="outline" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
            <Button type="button" variant="outline" onClick={() => { if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first")); window.print(); }}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
          </div>
          {brand.company ? <p className="text-xs text-foreground/60">{t("يحمل التصدير اسم منشأتك وشعارها المحفوظين في صفحة القوالب.", "Exports carry the company name and logo saved on the templates page.")}</p> : null}
          {issues.filter((i) => i.level === "warn").length > 0 && <div className="rounded-2xl border border-foreground/10 p-4 text-sm space-y-1.5" aria-live="polite">
            {issues.filter((i) => i.level === "warn").map((i, n) => <p key={n} className="flex items-start gap-2"><AlertTriangle className="size-4 mt-0.5 shrink-0 text-amber-600" />{ar ? i.ar : i.en}</p>)}
          </div>}
          <section className="rounded-2xl border border-foreground/15 p-4">
            <h2 className="font-extrabold">{t("معاينة الملخص", "Brief preview")}</h2>
            <pre data-testid="t37-text" className="mt-2 whitespace-pre-wrap text-sm leading-7 font-sans">{blocked ? t("يظهر الملخص هنا بعد استكمال الحقول المطلوبة.", "The brief appears here once the required fields are complete.") : requestText(f, ar)}</pre>
          </section>
          <p className="text-xs text-foreground/70">{t("البناء: دليل «إدارة استقبال طلبات التدريب» (Synapse/Metrix) الذي قرأناه: نموذج موحّد بثلاثة أقسام، بيانات مقدم الطلب ثم تفاصيل التدريب ثم الأثر العملي، ليسهل تقييم الطلب وأولويته. التصنيف إلى تدريب وقياس وتصميم، والحقول المطلوبة، والصياغة العربية من وضعنا. الطلب لا يصل لأحد تلقائيًا: تنسخه وترسله بنفسك.", "Structure: the Managing Training Intake guide (Synapse/Metrix) we read: a standardized form in three parts, requester details, then training details, then business impact, so the request is easy to assess and prioritize. The classification into training, measurement and design, the required fields and the Arabic wording are ours. The request reaches no one automatically: you copy it and send it yourself.")}</p>
        </div>
      </TwoStepGrid>
      {!blocked && <PrintSheet title={`${title}: ${f.dept || f.name}`} head={[t("القسم", "Section"), t("البند", "Item"), t("الإجابة", "Answer")]} rows={requestRows(f, ar)} sample={sample} brand={brand} note={t("ملخص طلب عبّأته الشركة بنفسها وأرسلته بقنواتها. البناء من دليل إدارة استقبال طلبات التدريب (Synapse/Metrix).", "A request brief the company filled itself and sent through its own channels. Structure from the Managing Training Intake guide (Synapse/Metrix).")} />}
    </div>
  );
}
