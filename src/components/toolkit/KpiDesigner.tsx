import { useEffect, useMemo, useState } from "react";
import TwoStepGrid from "./TwoStepGrid";
import { Copy, FileSpreadsheet, Printer, RotateCcw, AlertTriangle, CircleCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { EMPTY_KPI, FREQ_LABELS, achievement, milestonePath, pathStatus, MAX_PERIODS, hasErrors, kpiCardText, parseNum, validateKpi, type KpiForm } from "@/lib/toolkit/kpi";
import { AREAS, METRICS, SOURCES, unit as metricUnit } from "@/lib/toolkit/kpiLibrary";

const KPI_EXAMPLE: KpiForm = { ...EMPTY_KPI, goal: "رفع تطبيق المهارات المكتسبة في العمل", name: "نسبة تطبيق التدريب بعد ٩٠ يومًا", definition: "نسبة المتدربين الذين يطبقون المهارة في عملهم بعد ٩٠ يومًا من انتهاء البرنامج، حسب تقييم المدير المباشر", numerator: "المتدربون الذين طبقوا المهارة", denominator: "إجمالي المتدربين", baseline: "40", target: "70", owner: "مدير التدريب", source: "استبيان متابعة المدير بعد ٩٠ يومًا" };
const KPI_EXAMPLE_EN: KpiForm = { ...KPI_EXAMPLE, goal: "Raise on-the-job use of trained skills", name: "Training application rate after 90 days", definition: "Share of trainees who apply the skill in their work 90 days after the program, as rated by their line manager", numerator: "Trainees who applied the skill", denominator: "All trainees", owner: "Training manager", source: "Manager follow-up survey at 90 days" };
const Seg = <T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) => (
  <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
    {options.map(([v, text]) => (
      <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
        className={`rounded-full border px-3 py-1.5 text-[13px] font-bold transition ${value === v ? "border-accent bg-accent/15 text-foreground" : "border-foreground/15 text-foreground/70 hover:bg-foreground/5"}`}>{text}</button>
    ))}
  </div>
);

/** Tool 7. Everything runs in the browser; nothing is saved or sent. */
export default function KpiDesigner() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const [f, setF] = useState<KpiForm>(EMPTY_KPI);
  const [libSrc, setLibSrc] = useState("");
  const [brand, setBrand] = useState<{ company: string; logoDataUrl?: string }>({ company: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem("tpl-brand-v1") || "{}"); setBrand({ company: typeof b.company === "string" ? b.company : "", logoDataUrl: typeof b.logo === "string" ? b.logo : undefined }); } catch { /* ignore */ } }, []);
  const [shown, setShown] = useState(false);
  const [measured, setMeasured] = useState("");
  const [periods, setPeriods] = useState(""); const [cur, setCur] = useState("");
  const set = <K extends keyof KpiForm>(k: K, v: KpiForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const issues = useMemo(() => validateKpi(f), [f]);
  const blocked = hasErrors(issues);
  const mv = parseNum(measured);
  const ach = mv !== null ? achievement(f, mv) : null;
  const text = kpiCardText(f, ar ? "ar" : "en");
  const untouched = JSON.stringify(f) === JSON.stringify(EMPTY_KPI);
  const field = (k: keyof KpiForm) => issues.find((i) => i.field === k && shown);
  const Err = ({ k }: { k: keyof KpiForm }) => { const i = field(k); return i ? <p className={`mt-1 text-xs ${i.level === "error" ? "text-destructive" : "text-amber-600"}`}>{ar ? i.ar : i.en}</p> : null; };
  const L = ({ k, ar: a, en, children }: { k: keyof KpiForm; ar: string; en: string; children: React.ReactNode }) => (<label className="block text-sm font-semibold space-y-1">{t(a, en)}{children}<Err k={k} /></label>);
  const [busy, setBusy] = useState(false);
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const { textRows } = await import("@/lib/toolkit/export/textsheet"); const buf = await buildWorkbook(brand, [{ name: t("البطاقة", "Card"), rtl: ar, title: t("بطاقة المؤشر", "KPI card"), header: [t("البند", "Item"), t("القيمة", "Value")], rows: textRows(text), widths: [34, 90] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "kpi-card.xlsx"; a.click(); } finally { setBusy(false); } };
  async function copy() {
    setShown(true);
    if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first"));
    try { await navigator.clipboard.writeText(text); toast.success(t("تم نسخ البطاقة", "Card copied")); } catch { toast.error(t("تعذر النسخ، حدد النص يدويًا", "Copy failed, select the text manually")); }
  }
  const pickMetric = (id: string) => {
    const m = METRICS.find((x) => x.id === id);
    if (!m) { setLibSrc(""); return; }
    setF((x) => ({ ...x,
      name: ar ? m.ar : m.en,
      definition: ar ? m.defAr : m.defEn,
      calc: m.calc === "avg" ? "average" : "ratio",
      numerator: ar ? m.inAr[0] : m.inEn[0],
      denominator: ar ? m.inAr[1] : m.inEn[1],
      unit: metricUnit(m, ar).trim(),
    }));
    setLibSrc(SOURCES[m.src].name);
  };
  return (
    <TwoStepGrid className="print:block" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-4 print:hidden">
        <L k="goal" ar="هدف العمل الذي يخدمه المؤشر" en="Business goal this serves"><Input value={f.goal} onChange={(e) => set("goal", e.target.value)} placeholder={t("مثال: رفع تطبيق التدريب في العمل", "e.g. raise on-the-job use of training")} /></L>
        <div className="space-y-1.5 text-sm font-semibold">{t("ابدأ من مؤشر جاهز (اختياري)", "Start from a ready-made metric (optional)")}
          <select data-testid="kpi-lib-pick" defaultValue="" onChange={(e) => pickMetric(e.target.value)}
            className="w-full rounded-lg border border-foreground/15 bg-card px-3 py-2 text-sm font-normal">
            <option value="">{t("اختر مؤشرًا من المكتبة", "Pick a metric from the library")}</option>
            {(Object.keys(AREAS) as (keyof typeof AREAS)[]).map((ak) => (
              <optgroup key={ak} label={ar ? AREAS[ak].ar : AREAS[ak].en}>
                {METRICS.filter((m) => m.area === ak).map((m) => <option key={m.id} value={m.id}>{ar ? m.ar : m.en}</option>)}
              </optgroup>))}
          </select>
          {libSrc && <p className="text-xs font-normal leading-6 text-foreground/60">{t("المصدر: ", "Source: ")}<bdi dir="ltr">{libSrc}</bdi>{t(". نقطة بداية من مكتبة المؤشرات تعدّلها على قياسك، والاتجاه والمستهدف والمسؤول من عندك. ", ". A starting point from the metrics library to adjust; direction, target and owner are yours. ")}<a target="_blank" rel="noopener" className="underline" href="/toolkit/kpi-library">{t("المكتبة كاملة في تبويب جديد", "Full library in a new tab")}</a></p>}
        </div>
        <L k="name" ar="اسم المؤشر" en="Indicator name"><Input value={f.name} onChange={(e) => set("name", e.target.value)} /></L>
        <L k="definition" ar="التعريف: ماذا يُقاس بالضبط، وما الذي لا يُحتسب؟" en="Definition: what exactly is measured, and what is not counted?"><Textarea rows={3} value={f.definition} onChange={(e) => set("definition", e.target.value)} /></L>
        <div className="space-y-1.5 text-sm font-semibold">{t("طريقة الحساب", "Calculation")}
          <Seg label={t("طريقة الحساب", "Calculation")} value={f.calc} onChange={(v) => set("calc", v)} options={[["ratio", t("نسبة", "Ratio")], ["count", t("عدد", "Count")], ["average", t("متوسط", "Average")], ["sum", t("مجموع", "Sum")]]} /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <L k="numerator" ar={f.calc === "ratio" ? "البسط (ماذا نعدّ؟)" : "ما الذي يُحتسب؟"} en={f.calc === "ratio" ? "Numerator (what is counted)" : "What is counted"}><Input value={f.numerator} onChange={(e) => set("numerator", e.target.value)} /></L>
          {f.calc === "ratio" && <L k="denominator" ar="المقام (من أي عدد؟)" en="Denominator (out of what)"><Input value={f.denominator} onChange={(e) => set("denominator", e.target.value)} /></L>}
          <L k="unit" ar="الوحدة" en="Unit"><Input value={f.unit} onChange={(e) => set("unit", e.target.value)} /></L>
        </div>
        <div className="space-y-1.5 text-sm font-semibold">{t("الاتجاه الأفضل", "Better direction")}
          <Seg label={t("الاتجاه", "Direction")} value={f.direction} onChange={(v) => set("direction", v)} options={[["higher", t("الأعلى أفضل", "Higher is better")], ["lower", t("الأقل أفضل", "Lower is better")]]} /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <L k="baseline" ar="خط الأساس (اختياري)" en="Baseline (optional)"><Input inputMode="decimal" dir="ltr" value={f.baseline} onChange={(e) => set("baseline", e.target.value)} /></L>
          <L k="target" ar="المستهدف" en="Target"><Input inputMode="decimal" dir="ltr" value={f.target} onChange={(e) => set("target", e.target.value)} /></L>
        </div>
        <div className="space-y-1.5 text-sm font-semibold">{t("الدورية", "Frequency")}
          <Seg label={t("الدورية", "Frequency")} value={f.frequency} onChange={(v) => set("frequency", v)} options={(Object.keys(FREQ_LABELS) as KpiForm["frequency"][]).map((k) => [k, FREQ_LABELS[k][ar ? 0 : 1]])} /></div>
        <div className="space-y-1.5 text-sm font-semibold">{t("النوع", "Type")}
          <Seg label={t("النوع", "Type")} value={f.kind} onChange={(v) => set("kind", v)} options={[["lead", t("استباقي (يسبق النتيجة)", "Leading (before the result)")], ["lag", t("متأخر (نتيجة نهائية)", "Lagging (final result)")]]} /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <L k="owner" ar="المسؤول" en="Owner"><Input value={f.owner} onChange={(e) => set("owner", e.target.value)} /></L>
          <L k="source" ar="مصدر البيانات" en="Data source"><Input value={f.source} onChange={(e) => set("source", e.target.value)} /></L>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setShown(true)} variant="outline">{t("افحص المؤشر", "Check the indicator")}</Button>
          <Button onClick={copy}><Copy className="size-4" />{t("نسخ البطاقة", "Copy card")}</Button><Button variant="outline" disabled={busy} onClick={() => { setShown(true); if (blocked) return toast.error(t("أكمل الحقول المطلوبة أولًا", "Complete the required fields first")); xlsx(); }}><FileSpreadsheet className="size-4" />Excel</Button><Button variant="outline" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
          <Button onClick={() => { setF(ar ? KPI_EXAMPLE : KPI_EXAMPLE_EN); setShown(true); setMeasured(""); setPeriods(""); setCur(""); }} variant="outline">{t("جرّب مثالًا", "Load an example")}</Button>
          <Button onClick={() => { setF(EMPTY_KPI); setShown(false); setMeasured(""); setPeriods(""); setCur(""); }} variant="ghost"><RotateCcw className="size-4" />{t("مسح", "Clear")}</Button>
        </div>
        {brand.company ? <p className="text-xs text-foreground/60">{t("يحمل التصدير اسم منشأتك وشعارها المحفوظين في صفحة القوالب.", "Exports carry the company name and logo saved on the templates page.")}</p> : null}
      </div>
      <div className="space-y-4">
        {(brand.company || brand.logoDataUrl) && (
          <div className="hidden print:flex items-center justify-between border-b border-foreground/40 pb-3" data-testid="kpi-print-brand">
            <div><div className="text-xl font-extrabold">{brand.company}</div><div className="text-sm text-foreground/70">{t("بطاقة مؤشر أداء", "KPI card")}</div></div>
            {brand.logoDataUrl && <img src={brand.logoDataUrl} alt="" className="h-12 max-w-[140px] object-contain" />}
          </div>
        )}
        <div className="rounded-2xl border border-foreground/10 bg-card p-5">
          <div className="mb-3 flex items-center justify-between gap-2"><h3 className="font-extrabold">{t("بطاقة المؤشر", "KPI card")}</h3>
            {untouched ? null : <span data-testid="kpi-status" className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${blocked ? "bg-amber-500/15 text-amber-600" : "bg-emerald-500/15 text-emerald-600"}`}>{blocked ? t("مسودة غير مكتملة", "Incomplete draft") : t("جاهزة", "Ready")}</span>}</div>
          {untouched ? <p className="text-sm text-foreground/60" data-testid="kpi-empty">{t("املأ الحقول وستظهر البطاقة هنا.", "Fill in the fields and the card appears here.")}</p>
            : <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm leading-7" data-testid="kpi-card">{text.split("\n").slice(2).map((line, n) => { const k = line.indexOf(": "); return <div key={n} className="contents"><dt className="font-bold text-foreground/70">{line.slice(0, k)}</dt><dd>{line.slice(k + 2)}</dd></div>; })}</dl>}
        </div>
        {shown && (
          <div className="rounded-2xl border border-foreground/10 p-4 text-sm space-y-1.5 print:hidden" aria-live="polite">
            {issues.length === 0 ? <p className="flex items-center gap-2 font-bold text-emerald-600"><CircleCheck className="size-4" />{t("المؤشر مكتمل ولا توجد ملاحظات", "Complete, no issues")}</p>
              : issues.map((i, n) => <p key={n} className="flex items-start gap-2"><AlertTriangle className={`size-4 mt-0.5 shrink-0 ${i.level === "error" ? "text-destructive" : "text-amber-600"}`} />{ar ? i.ar : i.en}</p>)}
          </div>
        )}
        <div className="rounded-2xl border border-foreground/10 p-4 print:hidden">
          <label className="block text-sm font-semibold">{t("جرّب قيمة مقيسة لترى نسبة التحقق", "Try a measured value to see achievement")}
            <Input inputMode="decimal" dir="ltr" className="mt-1" value={measured} onChange={(e) => setMeasured(e.target.value)} /></label>
          {measured.trim() && (mv === null ? <p className="mt-2 text-xs text-destructive">{t("اكتب رقمًا", "Enter a number")}</p>
            : ach === null ? <p className="mt-2 text-xs text-foreground/60" data-testid="kpi-ach-none">{t("لا يمكن حساب نسبة التحقق: تأكد أن المستهدف رقم صحيح، وأنه في الجهة الأفضل من خط الأساس، وأنه (بدون خط أساس) أكبر من صفر، وأن القيمة أكبر من صفر في حالة «الأقل أفضل».", "Achievement cannot be computed: the target must be a number on the better side of the baseline, above zero when there is no baseline, and the value above zero for lower-is-better without a baseline.")}</p>
            : <p className="mt-2 font-extrabold" data-testid="kpi-ach">{t("نسبة التحقق", "Achievement")}: <bdi>{ach}%</bdi></p>)}
          <p className="mt-2 text-xs text-foreground/55">{t("قاعدة الحساب في هذه الأداة: مع خط الأساس تُقاس المسافة المقطوعة من الأساس إلى المستهدف. وبدونه: القيمة ÷ المستهدف (الأعلى أفضل) أو المستهدف ÷ القيمة (الأقل أفضل). هي اصطلاح للأداة وليست معيارًا رسميًا.", "Rule in this tool: with a baseline, achievement is the share of the distance from baseline to target. Without one: value ÷ target (higher is better) or target ÷ value (lower is better). A convention of this tool, not an official standard.")}</p>
        </div>
        <div className="rounded-2xl border border-foreground/10 p-4 print:hidden" data-testid="kpi-path">
          <p className="text-sm font-extrabold">{t("مسار المراحل نحو المستهدف", "Milestone path to the target")}</p>
          <p className="mt-1 text-xs text-foreground/60">{t("يحتاج خط أساس ومستهدفًا في الجهة الأفضل. اكتب عدد فترات المتابعة (من 1 إلى ", "Needs a baseline and a target on the better side. Enter the number of review periods (1 to ") + MAX_PERIODS + t(") لتحصل على قيمة متوقعة لكل فترة.", ") to get a value for each period.")}</p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold">{t("عدد الفترات", "Number of periods")}<Input inputMode="numeric" dir="ltr" className="mt-1" value={periods} onChange={(e) => setPeriods(e.target.value)} /></label>
            <label className="block text-sm font-semibold">{t("الفترة الحالية (اختياري)", "Current period (optional)")}<Input inputMode="numeric" dir="ltr" className="mt-1" value={cur} onChange={(e) => setCur(e.target.value)} /></label>
          </div>
          {(() => { const n = parseNum(periods); if (!periods.trim()) return null; const path = n === null ? null : milestonePath(f, n);
            if (!path) return <p className="mt-2 text-xs text-foreground/60" data-testid="kpi-path-none">{t("لا يمكن رسم المسار: تأكد من خط الأساس، وأن المستهدف في الجهة الأفضل، وأن عدد الفترات عدد صحيح بين 1 و", "Cannot draw the path: check the baseline, that the target is on the better side, and that the periods are a whole number from 1 to ") + MAX_PERIODS}</p>;
            const c = parseNum(cur); const st = c !== null && mv !== null ? pathStatus(f, n!, c, mv) : null;
            const fl = FREQ_LABELS[f.frequency][ar ? 0 : 1];
            return (<>
              <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[260px] text-sm"><thead><tr className="text-start text-xs text-foreground/60"><th className="p-1 text-start">{t("الفترة", "Period")} ({fl})</th><th className="p-1 text-start">{t("القيمة على المسار", "Value on the path")}</th></tr></thead>
                <tbody>{path.map((p) => <tr key={p.period} className={`border-t border-foreground/10 ${c === p.period ? "bg-foreground/5 font-bold" : ""}`}><td className="p-1" dir="ltr">{p.period === 0 ? t("0 (خط الأساس)", "0 (baseline)") : p.period}</td><td className="p-1"><bdi>{p.expected}{f.unit.trim() === "%" ? "%" : ""}</bdi></td></tr>)}</tbody></table></div>
              {st && <p className="mt-2 text-sm font-bold" data-testid="kpi-path-status">{st.diff === 0 ? t("القيمة المقيسة على المسار تمامًا في هذه الفترة.", "The measured value is exactly on the path in this period.") : st.diff > 0 ? t("القيمة المقيسة أفضل من المسار بمقدار ", "The measured value is better than the path by ") : t("القيمة المقيسة أسوأ من المسار بمقدار ", "The measured value is worse than the path by ")}{st.diff !== 0 && <bdi dir="ltr">{Math.abs(st.diff)}</bdi>}{st.diff !== 0 && "."}</p>}
              {c !== null && mv !== null && !st && <p className="mt-2 text-xs text-foreground/60">{t("الفترة الحالية يجب أن تكون بين 0 وعدد الفترات.", "The current period must be between 0 and the number of periods.")}</p>}
              <p className="mt-2 text-xs text-foreground/55">{t("المسار خطوات متساوية من خط الأساس إلى المستهدف، وهو أداة تخطيط حسابية من عندنا وليس توقعًا ولا معيارًا. غيّره إن كان التحسن المتوقع غير متساوٍ.", "The path is even steps from baseline to target. It is an arithmetic planning aid of ours, not a forecast or a standard. Adjust it if you expect uneven progress.")}</p>
            </>); })()}
        </div>
        <p className="text-xs text-foreground/55 print:hidden">{t("تعمل الأداة داخل المتصفح ولا تحفظ ما تكتبه ولا ترسله.", "This tool runs in your browser and does not save or send what you type.")}</p>
      </div>
    </TwoStepGrid>
  );
}
