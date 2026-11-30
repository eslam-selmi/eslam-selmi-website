import { useState } from "react";
import TwoStepGrid from "./TwoStepGrid";
import { FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { EMPTY_TURNOVER, TURNOVER_KEYS, TURNOVER_SAMPLE, computeTurnover, type TKey, type TurnoverForm } from "@/lib/toolkit/costcalc";
import ProvBanner from "./ProvBanner";

const L: Record<TKey, [string, string]> = { recruit: ["الإعلان والاستقطاب", "Advertising and recruiting"], interview: ["وقت المقابلات والاختيار (بقيمته)", "Interview and selection time (valued)"], onboard: ["التهيئة والتدريب الأولي", "Onboarding and initial training"], vacancy: ["أثر شغور المنصب (بقيمة الناتج الضائع)", "Cost of the vacancy (value of lost output)"], ramp: ["فقد الإنتاجية حتى يبلغ الجديد المستوى المطلوب", "Lost productivity until the new hire is up to speed"], exit: ["إجراءات الخروج والإدارة", "Exit and admin"] };
/** Tool 18. Sum of the cost lines the user estimates for one departure, times departures per year. No benchmark percentages are built in. */
export default function TurnoverCost() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [f, setF] = useState<TurnoverForm>(EMPTY_TURNOVER); const [cur, setCur] = useState(""); const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [busy, setBusy] = useState(false);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const r = computeTurnover(f); const touched = TURNOVER_KEYS.some((k) => f.costs[k].trim()) || f.departures.trim() || f.headcount.trim(); const u = cur.trim() ? ` ${cur.trim()}` : "";
  const num = (x: number | null) => (x === null ? "-" : x.toLocaleString("en-US", { maximumFractionDigits: 2 }));
  const title = t("تكلفة دوران الموظفين", "Employee turnover cost") + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark);
  const setC = (k: TKey, v: string) => { if (prov) setProv("adapted"); setF((x) => ({ ...x, costs: { ...x.costs, [k]: v } })); };
  const setN = (k: "departures" | "headcount", v: string) => { if (prov) setProv("adapted"); setF((x) => ({ ...x, [k]: v })); };
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const nv = (s: string) => Number(s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(",", ".")) || 0; const buf = await buildWorkbook({ company: "" }, [{ name: t("الدوران", "Turnover"), rtl: ar, title: title + (cur.trim() ? ` (${cur.trim()})` : ""), header: [t("البند", "Item"), t("القيمة", "Value")], rows: [...TURNOVER_KEYS.map((k): [string, number] => [t(L[k][0], L[k][1]), nv(f.costs[k])]), [t("عدد المغادرين سنويًا", "Departures per year"), nv(f.departures)], [t("متوسط عدد الموظفين", "Average headcount"), nv(f.headcount)], [t("تكلفة مغادرة واحدة", "Cost of one departure"), { formula: "SUM(B4:B9)" }], [t("التكلفة السنوية", "Yearly cost"), { formula: "B12*B10" }], [t("نسبة الدوران %", "Turnover rate %"), { formula: "IF(B11>0,ROUND(B10/B11*100,1),\"\")" }]], widths: [48, 18] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "turnover-cost.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <TwoStepGrid className="" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <div className="space-y-3 print:hidden">
        <p className="text-sm text-foreground/80">{t("قدّر بنفسك كل بند لمغادرة موظف واحد. الأداة تجمعها وتضربها في عدد المغادرين سنويًا. لا توجد نسب جاهزة، فكل رقم منك.", "Estimate each line yourself for one departure. The tool adds them and multiplies by departures per year. No ready-made percentages are used, every number is yours.")}</p>
        <label className="block text-sm font-semibold">{t("العملة (اختياري)", "Currency (optional)")}<Input value={cur} onChange={(e) => setCur(e.target.value)} /></label>
        {TURNOVER_KEYS.map((k) => <label key={k} className="block text-sm font-semibold">{t(L[k][0], L[k][1])}<Input dir="ltr" inputMode="decimal" value={f.costs[k]} onChange={(e) => setC(k, e.target.value)} aria-invalid={r.issues.includes(k)} /></label>)}
        <label className="block text-sm font-semibold">{t("عدد المغادرين في السنة", "Departures per year")}<Input dir="ltr" inputMode="decimal" value={f.departures} onChange={(e) => setN("departures", e.target.value)} /></label>
        <label className="block text-sm font-semibold">{t("متوسط عدد الموظفين (اختياري، لنسبة الدوران)", "Average headcount (optional, for the turnover rate)")}<Input dir="ltr" inputMode="decimal" value={f.headcount} onChange={(e) => setN("headcount", e.target.value)} /></label>
        <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={() => { setF(TURNOVER_SAMPLE); setProv("sample"); }}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => { setF(EMPTY_TURNOVER); setProv(null); }}>{t("مسح", "Clear")}</Button></div>
      </div>
      <div className="space-y-3 self-start rounded-2xl border border-foreground/15 p-5" aria-live="polite">
        <h2 className="text-lg font-extrabold">{title}</h2>
        {!touched ? <p className="text-sm">{t("أدخل أرقامك لتظهر النتيجة.", "Enter your numbers to see the result.")}</p> : (<>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between gap-3"><dt>{t("تكلفة مغادرة واحدة", "Cost of one departure")}</dt><dd className="font-bold" dir="ltr">{num(r.perDeparture)}{u}</dd></div>
            <div className="flex justify-between gap-3"><dt>{t("التكلفة السنوية", "Yearly cost")}</dt><dd className="font-bold" dir="ltr">{r.annual === null ? "-" : num(r.annual) + u}</dd></div>
            <div className="flex justify-between gap-3"><dt>{t("نسبة الدوران", "Turnover rate")}</dt><dd className="font-bold" dir="ltr">{r.ratePct === null ? "-" : `${r.ratePct}%`}</dd></div>
          </dl>
          {r.issues.length > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">{t("بعض القيم ليست أرقامًا موجبة، وتم تجاهلها.", "Some values are not non-negative numbers and were ignored.")}</p>}
          <div className="flex gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
        </>)}
        <p className="text-xs text-foreground/70">{t("الأداة تجمع تقديراتك ولا تتحقق منها. نسبة الدوران = المغادرون ÷ متوسط عدد الموظفين × 100. هذا ليس رقمًا مرجعيًا لقطاعك. الأمثلة تجريبية ولا يُحفظ شيء.", "The tool adds up your estimates and does not check them. Turnover rate = departures ÷ average headcount × 100. It is not a benchmark for your sector. Examples are sample data and nothing is saved.")}</p>
      </div>
    </TwoStepGrid>
  );
}
