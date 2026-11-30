import { useState } from "react";
import TwoStepGrid from "./TwoStepGrid";
import { FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { EMPTY_PRICE, PRICE_SAMPLE, computePrice, type PriceForm } from "@/lib/toolkit/costcalc";
import ProvBanner from "./ProvBanner";

/** Tool 38. Floor price from hours, hourly rate, direct costs and a margin that is a share of the price. Nothing is saved or sent. */
export default function PricingCalculator() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [f, setF] = useState<PriceForm>(EMPTY_PRICE); const [cur, setCur] = useState(""); const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [busy, setBusy] = useState(false);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const set = (k: keyof PriceForm, v: string) => { if (prov) setProv("adapted"); setF((x) => ({ ...x, [k]: v })); };
  const r = computePrice(f); const touched = Object.values(f).some((v) => v.trim()); const u = cur.trim() ? ` ${cur.trim()}` : "";
  const num = (x: number | null) => (x === null ? "-" : x.toLocaleString("en-US", { maximumFractionDigits: 2 }));
  const fields: [keyof PriceForm, string, string][] = [["prep", "ساعات التحضير", "Preparation hours"], ["delivery", "ساعات التنفيذ", "Delivery hours"], ["followup", "ساعات المتابعة (اختياري)", "Follow-up hours (optional)"], ["rate", "قيمة ساعتك", "Your hourly rate"], ["direct", "تكاليف مباشرة (قاعة، مواد، تنقل)", "Direct costs (venue, materials, travel)"], ["margin", "هامش الربح % من السعر", "Margin % of the price"], ["people", "عدد المتدربين (اختياري)", "Number of trainees (optional)"]];
  const title = t("حاسبة تسعير برنامج", "Program pricing") + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark);
  const lines = (): [string, string][] => [[t("الساعات", "Hours"), num(r.hours)], [t("تكلفة الوقت", "Time cost"), num(r.labour) + u], [t("التكاليف المباشرة", "Direct costs"), num(r.direct) + u], [t("التكلفة الأساسية", "Base cost"), num(r.base) + u], [t("السعر الأدنى", "Floor price"), r.price === null ? "-" : num(r.price) + u], [t("لكل متدرب", "Per trainee"), r.perPerson === null ? "-" : num(r.perPerson) + u]];
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const nv = (s: string) => Number(s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(",", ".")) || 0; const buf = await buildWorkbook({ company: "" }, [{ name: t("التسعير", "Pricing"), rtl: ar, title: title + (cur.trim() ? ` (${cur.trim()})` : ""), header: [t("البند", "Item"), t("القيمة", "Value")], rows: [[t("ساعات التحضير", "Preparation hours"), nv(f.prep)], [t("ساعات التنفيذ", "Delivery hours"), nv(f.delivery)], [t("ساعات المتابعة", "Follow-up hours"), nv(f.followup)], [t("قيمة الساعة", "Hourly rate"), nv(f.rate)], [t("تكاليف مباشرة", "Direct costs"), nv(f.direct)], [t("هامش الربح (كسر من السعر)", "Margin (fraction of price)"), nv(f.margin) / 100], [t("عدد المتدربين", "Trainees"), nv(f.people)], [t("التكلفة الأساسية", "Base cost"), { formula: "ROUND((B4+B5+B6)*B7+B8,2)" }], [t("السعر الأدنى", "Floor price"), { formula: "ROUND(B11/(1-B9),2)" }], [t("لكل متدرب", "Per trainee"), { formula: "IF(B10>0,ROUND(B12/B10,2),\"\")" }]], widths: [38, 18] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "program-pricing.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <TwoStepGrid className="" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <div className="space-y-3 print:hidden">
        <p className="text-sm text-foreground/80">{t("أدخل ساعاتك وقيمة ساعتك وتكاليفك والهامش الذي تريده. الناتج سعر أدنى لا يقل عنه عرضك، وليس سعر السوق.", "Enter your hours, hourly rate, costs and the margin you want. The result is a floor your quote should not go under, not a market price.")}</p>
        <label className="block text-sm font-semibold">{t("العملة (اختياري، تظهر في النتيجة)", "Currency (optional, shown in the result)")}<Input value={cur} onChange={(e) => setCur(e.target.value)} /></label>
        {fields.map(([k, a, e]) => <label key={k} className="block text-sm font-semibold">{t(a, e)}<Input dir="ltr" inputMode="decimal" value={f[k]} onChange={(ev) => set(k, ev.target.value)} aria-invalid={r.issues.includes(k)} /></label>)}
        <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={() => { setF(PRICE_SAMPLE); setProv("sample"); }}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => { setF(EMPTY_PRICE); setProv(null); }}>{t("مسح", "Clear")}</Button></div>
      </div>
      <div className="space-y-3 self-start rounded-2xl border border-foreground/15 p-5" aria-live="polite">
        <h2 className="text-lg font-extrabold">{title}</h2>
        {!touched ? <p className="text-sm">{t("أدخل أرقامك لتظهر النتيجة.", "Enter your numbers to see the result.")}</p> : (<>
          <dl className="space-y-1 text-sm">{lines().map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt>{k}</dt><dd className="font-bold" dir="ltr">{v}</dd></div>)}</dl>
          {r.issues.includes("margin-100") && <p className="text-sm text-amber-700 dark:text-amber-300">{t("الهامش 100% أو أكثر لا يعطي سعرًا. اكتب رقمًا أقل من 100.", "A margin of 100% or more gives no price. Enter a number under 100.")}</p>}
          {r.issues.filter((i) => i !== "margin-100").length > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">{t("بعض القيم ليست أرقامًا موجبة، وتم تجاهلها.", "Some values are not non-negative numbers and were ignored.")}</p>}
          {r.price === null && !r.issues.length && <p className="text-sm text-amber-700 dark:text-amber-300">{t("السعر يحتاج ساعات وقيمة ساعة وهامشًا.", "The price needs hours, an hourly rate and a margin.")}</p>}
          <div className="flex gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
        </>)}
        <p className="text-xs text-foreground/70">{t("المعادلة: السعر الأدنى = (الساعات × قيمة الساعة + التكاليف المباشرة) ÷ (1 − الهامش). الهامش هنا نسبة من السعر وليس زيادة على التكلفة: تكلفة 800 بهامش 20% تعطي 1000. هذه معادلة حسابية بسيطة من هذا الموقع، لا أرقام سوق ولا ضريبة. الأمثلة تجريبية ولا تُحفظ.", "Formula: floor price = (hours × hourly rate + direct costs) ÷ (1 − margin). The margin here is a share of the price, not a markup on cost: a cost of 800 at 20% gives 1000. This is simple arithmetic from this site, with no market figures and no tax. Examples are sample data and nothing is saved.")}</p>
      </div>
    </TwoStepGrid>
  );
}
