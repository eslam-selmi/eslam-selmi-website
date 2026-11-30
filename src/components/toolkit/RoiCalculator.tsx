import { useMemo, useState } from "react";
import { Copy, RotateCcw, AlertTriangle, FileSpreadsheet, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { parseNum } from "@/lib/toolkit/kpi";
import RoiDecision from "./RoiDecision";
import { COST_KEYS, EMPTY_ROI, computeRoi, type CostKey, type RoiForm } from "@/lib/toolkit/roi";

const COST_LABELS: Record<CostKey, [string, string]> = {
  design: ["التصميم والتطوير", "Design and development"],
  delivery: ["التنفيذ (المدرب والتنسيق)", "Delivery (trainer, coordination)"],
  materials: ["المواد والأدوات", "Materials and tools"],
  facilities: ["القاعة والتجهيزات", "Facilities and equipment"],
  participantTime: ["وقت المتدربين (قيمة الساعات)", "Participant time (value of hours)"],
  evaluation: ["التقييم وقياس الأثر", "Evaluation and impact measurement"],
  other: ["تكاليف أخرى", "Other costs"],
};
const EXAMPLE: RoiForm = { ...EMPTY_ROI, participants: "25", costs: { ...EMPTY_ROI.costs, other: "88000" }, benefits: "230000", isolation: "100" };
const fmt = (n: number | null, lang: string) => (n === null ? "-" : n.toLocaleString(lang === "ar" ? "ar-SA-u-nu-latn" : "en-US", { maximumFractionDigits: 2 }));

/** Tool 14. Runs in the browser; nothing is saved or sent. */
export default function RoiCalculator() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const [f, setF] = useState<RoiForm>(EMPTY_ROI);
  const [cur, setCur] = useState("");
  const untouched = JSON.stringify(f) === JSON.stringify(EMPTY_ROI);
  const unit = cur.trim() ? ` ${cur.trim()}` : "";
  const { result: r, issues } = useMemo(() => computeRoi(f), [f]);
  const issueFor = (k: string) => (untouched ? undefined : issues.find((i) => i.field === k));
  const hasValues = r.bcr !== null && r.roiPct !== null;
  const shownIssues = untouched ? [] : issues;
  const text = [
    `${t("حاسبة تكلفة وعائد البرنامج التدريبي", "Training cost and ROI")}`,
    `${t("إجمالي التكلفة", "Total cost")}: ${fmt(r.totalCost, lang)}${r.totalCost === null ? "" : unit}`,
    `${t("تكلفة المتدرب الواحد", "Cost per trainee")}: ${fmt(r.costPerTrainee, lang)}${r.costPerTrainee === null ? "" : unit}`,
    `${t("العائد المنسوب للبرنامج", "Benefits attributed to the program")}: ${fmt(r.attributedBenefits, lang)}${r.attributedBenefits === null ? "" : unit}`,
    `${t("صافي العائد", "Net benefits")}: ${fmt(r.netBenefits, lang)}${r.netBenefits === null ? "" : unit}`,
    `${t("نسبة العائد إلى التكلفة (BCR)", "Benefit-cost ratio (BCR)")}: ${fmt(r.bcr, lang)}`,
    `${t("العائد على الاستثمار (ROI)", "ROI")}: ${r.roiPct === null ? "-" : fmt(r.roiPct, lang) + "%"}`,
  ].join("\n");
  const setCost = (k: CostKey, v: string) => setF((x) => ({ ...x, costs: { ...x.costs, [k]: v } }));
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<"in" | "out">("in");
  async function xlsx() {
    if (!hasValues) return toast.error(t("أدخل التكاليف والعائد أولًا", "Enter costs and benefits first"));
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const num = (v: string): number | string => { const n = v.trim() ? parseNum(v) : null; return n === null ? "" : n; };
      const sample = JSON.stringify(f) === JSON.stringify(EXAMPLE);
      const cu = cur.trim();
      const rows = [
        ...COST_KEYS.map((k) => [COST_LABELS[k][ar ? 0 : 1], num(f.costs[k]), t("تكلفة (أدخلتها أنت)", "Cost (your input)")]),
        [t("إجمالي التكلفة", "Total cost"), { formula: "SUM(B4:B10)" }, t("مجموع التكاليف أعلاه", "Sum of the costs above")],
        [t("عدد المتدربين", "Number of trainees"), num(f.participants), t("من إدخالك", "Your input")],
        [t("تكلفة المتدرب الواحد", "Cost per trainee"), { formula: 'IF(N(B12)>0,B11/B12,"")' }, t("التكلفة ÷ المتدربين", "Total cost / trainees")],
        [t("القيمة المالية للتحسن", "Monetary value of the improvement"), num(f.benefits), t("تقديرك بعد التدريب", "Your estimate after training")],
        [t("نسبة العزل %", "Isolation %"), f.isolation.trim() ? num(f.isolation) : 100, t("الجزء الذي يعود للبرنامج وحده (تقديرك)", "Share caused by the program alone (your estimate)")],
        [t("العائد المنسوب للبرنامج", "Benefits attributed to the program"), { formula: "B14*B15/100" }, t("القيمة × العزل", "Value x isolation")],
        [t("صافي العائد", "Net benefits"), { formula: "B16-B11" }, t("العائد - التكلفة", "Benefits - costs")],
        [t("نسبة العائد إلى التكلفة (BCR)", "Benefit-cost ratio (BCR)"), { formula: 'IF(B11>0,B16/B11,"")' }, t("العائد ÷ التكلفة", "Benefits / costs")],
        [t("العائد على الاستثمار ROI %", "ROI %"), { formula: 'IF(B11>0,(B16-B11)/B11*100,"")' }, t("(العائد - التكلفة) ÷ التكلفة × 100", "(benefits - costs) / costs x 100")],
      ];
      const buf = await buildWorkbook({ company: "" }, [{ name: "ROI", rtl: ar, title: t("حاسبة تكلفة وعائد البرنامج التدريبي", "Training cost and ROI") + (sample ? t(" (مثال معهد ROI)", " (ROI Institute example)") : "") + (cu ? ` - ${cu}` : ""), header: [t("البند", "Item"), cu ? `${t("القيمة", "Value")} (${cu})` : t("القيمة", "Value"), t("ملاحظة", "Note")], rows, widths: [38, 18, 46] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "training-roi.xlsx"; a.click();
    } finally { setBusy(false); }
  }
  async function copy() {
    if (!hasValues) return toast.error(t("أدخل التكاليف والعائد أولًا", "Enter costs and benefits first"));
    try { await navigator.clipboard.writeText(text); toast.success(t("تم النسخ", "Copied")); } catch { toast.error(t("تعذر النسخ، حدد النص يدويًا", "Copy failed, select the text manually")); }
  }
  const Err = ({ k }: { k: string }) => { const i = issueFor(k); return i ? <p className="mt-1 text-xs text-amber-600">{ar ? i.ar : i.en}</p> : null; };
  return (
    <div className="grid gap-6 lg:grid-cols-2" dir={ar ? "rtl" : "ltr"}>
      <div role="tablist" aria-label={t("الخطوات", "Steps")} className="print:hidden grid grid-cols-2 gap-1 rounded-2xl bg-foreground/[0.06] p-1 lg:hidden" data-testid="roi-steps">
        {([["in", t("١ المدخلات", "1 Inputs")], ["out", t("٢ النتيجة والقرار", "2 Result and decision")]] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={step === k} onClick={() => setStep(k)} className={`rounded-xl px-3 py-2.5 text-sm font-bold ${step === k ? "bg-card shadow-sm" : "text-foreground/70"}`}>{l}</button>))}
      </div>
      <div className={`space-y-4 ${step === "out" ? "hidden lg:block print:block" : ""}`}>
        <label className="block text-sm font-semibold space-y-1">{t("العملة (اختياري، اكتب نفس العملة لكل المبالغ)", "Currency (optional, use the same currency for every amount)")}
          <Input value={cur} onChange={(e) => setCur(e.target.value)} placeholder={t("مثال: ريال", "e.g. SAR")} maxLength={12} />
          <span className="block text-xs font-normal text-foreground/60">{t("الأداة لا تحوّل بين العملات: التكاليف والعائد يجب أن تكون بنفس العملة.", "The tool does not convert currencies: costs and benefits must be in the same currency.")}</span></label>
        <label className="block text-sm font-semibold space-y-1">{t("عدد المتدربين", "Number of trainees")}
          <Input inputMode="numeric" dir="ltr" value={f.participants} onChange={(e) => setF({ ...f, participants: e.target.value })} /><Err k="participants" /></label>
        <fieldset className="space-y-3"><legend className="text-sm font-extrabold">{t("تكاليف البرنامج (كل التكاليف، مباشرة وغير مباشرة)", "Program costs (all costs, direct and indirect)")}</legend>
          <div className="grid grid-cols-2 gap-3">
            {COST_KEYS.map((k) => (
              <label key={k} className="block text-sm font-semibold space-y-1">{COST_LABELS[k][ar ? 0 : 1]}
                <Input inputMode="decimal" dir="ltr" value={f.costs[k]} onChange={(e) => setCost(k, e.target.value)} /><Err k={`cost.${k}`} /></label>
            ))}
          </div><Err k="costs" /></fieldset>
        <label className="block text-sm font-semibold space-y-1">{t("القيمة المالية للتحسن الناتج (بعد التدريب)", "Monetary value of the improvement (after training)")}
          <Input inputMode="decimal" dir="ltr" value={f.benefits} onChange={(e) => setF({ ...f, benefits: e.target.value })} /><Err k="benefits" /></label>
        <label className="block text-sm font-semibold space-y-1">{t("نسبة التحسن التي يعود سببها للبرنامج وحده %", "Share of the improvement caused by the program alone, %")}
          <Input inputMode="decimal" dir="ltr" value={f.isolation} onChange={(e) => setF({ ...f, isolation: e.target.value })} />
          <span className="block text-xs font-normal text-foreground/60">{t("استبعد أثر عوامل أخرى (سوق، أدوات، إدارة) حتى لا تُحتسب القيمة مرتين. هذه تقدير منك، والأداة لا تعرفه.", "Remove the effect of other factors (market, tools, management) to avoid overstating. This is your estimate; the tool cannot know it.")}</span><Err k="isolation" /></label>
        <div className="flex flex-wrap gap-2">
          <Button className="lg:hidden" disabled={untouched} onClick={() => { setStep("out"); window.scrollTo({ top: 0 }); }}>{t("اعرض النتيجة", "See the result")}</Button>
          <Button onClick={copy}><Copy className="size-4" />{t("نسخ النتيجة", "Copy result")}</Button>
          <Button type="button" variant="outline" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" variant="outline" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
          <Button variant="outline" onClick={() => { setF(EXAMPLE); setCur(""); }}>{t("جرّب مثال معهد ROI", "Load the ROI Institute example")}</Button>
          <Button variant="ghost" onClick={() => { setF(EMPTY_ROI); setCur(""); }}><RotateCcw className="size-4" />{t("مسح", "Clear")}</Button>
        </div>
      </div>
      <div className={`space-y-4 ${step === "in" ? "hidden lg:block print:block" : ""}`}>
        <div className="rounded-2xl border border-foreground/10 bg-card p-5">
          <h3 className="font-extrabold">{t("النتيجة", "Result")}</h3>
          {untouched ? <p className="mt-3 text-sm leading-7 text-foreground/60" data-testid="roi-empty">{t("أدخل التكاليف والعائد وستظهر النتيجة هنا، أو اضغط «جرّب مثال معهد ROI».", "Enter costs and benefits and the result appears here, or press \"Load the ROI Institute example\".")}</p> : (
            <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm" data-testid="roi-result">
              <dt>{t("إجمالي التكلفة", "Total cost")}</dt><dd className="font-bold" dir="ltr">{fmt(r.totalCost, lang)}{r.totalCost === null ? "" : unit}</dd>
              <dt>{t("تكلفة المتدرب الواحد", "Cost per trainee")}</dt><dd className="font-bold" dir="ltr">{fmt(r.costPerTrainee, lang)}{r.costPerTrainee === null ? "" : unit}</dd>
              <dt>{t("العائد المنسوب للبرنامج", "Benefits attributed to the program")}</dt><dd className="font-bold" dir="ltr">{fmt(r.attributedBenefits, lang)}{r.attributedBenefits === null ? "" : unit}</dd>
              <dt>{t("صافي العائد", "Net benefits")}</dt><dd className="font-bold" dir="ltr">{fmt(r.netBenefits, lang)}{r.netBenefits === null ? "" : unit}</dd>
              <dt>{t("نسبة العائد إلى التكلفة (BCR)", "Benefit-cost ratio (BCR)")}</dt><dd className="font-bold" dir="ltr" data-testid="roi-bcr">{fmt(r.bcr, lang)}</dd>
              <dt>{t("العائد على الاستثمار (ROI)", "ROI")}</dt><dd className="font-extrabold" dir="ltr" data-testid="roi-pct">{r.roiPct === null ? "-" : `${fmt(r.roiPct, lang)}%`}</dd>
            </dl>)}
        </div>
        {!untouched && <RoiDecision f={f} cur={cur} />}
        {shownIssues.length > 0 && <div className="rounded-2xl border border-foreground/10 p-4 text-sm space-y-1.5" aria-live="polite">
          {shownIssues.map((i, n) => <p key={n} className="flex items-start gap-2"><AlertTriangle className="size-4 mt-0.5 shrink-0 text-amber-600" />{ar ? i.ar : i.en}</p>)}</div>}
        <p className="text-xs text-foreground/55">{t("الصيغة: ROI = (العائد - التكلفة) ÷ التكلفة × ١٠٠، وBCR = العائد ÷ التكلفة، حسب منهج معهد ROI (جاك فيليبس). تعمل الأداة داخل المتصفح ولا تحفظ ما تكتبه ولا ترسله.", "Formula: ROI = (benefits - costs) / costs x 100 and BCR = benefits / costs, per the ROI Institute (Jack Phillips) method. Runs in your browser; nothing is saved or sent.")}</p>
      </div>
    </div>
  );
}
