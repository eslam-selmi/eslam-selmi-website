import { useState } from "react";
import { FileSpreadsheet, Printer, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { PROGRAMS, OTHER_NAMES_AR, OTHER_NAMES_EN, HOME_URL, GUIDE_URL, tamheerCheck, type Sector, type Nitaqat } from "@/lib/toolkit/saudiPrograms";
import PrintSheet from "./PrintSheet";

/** Tool 42. Static guide plus a small Tamheer ceiling check. Nothing is saved or sent. Facts come from two official HRDF sources we read; the check applies only the stated 10% and 100 rule. */
export default function SaudiPrograms() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [sector, setSector] = useState<Sector>("private"); const [emp, setEmp] = useState("40"); const [plan, setPlan] = useState("3"); const [nit, setNit] = useState<Nitaqat>("unknown"); const [months, setMonths] = useState("3");
  const [busy, setBusy] = useState(false);
  const lab = "block space-y-1 text-xs font-semibold"; const sel = "h-10 w-full rounded-md border border-input bg-background px-2 text-sm";
  const r = tamheerCheck(sector, Number(emp), Number(plan), nit, Number(months));
  const num = (n: number) => <bdi dir="ltr">{n.toLocaleString("en-US")}</bdi>;
  const nitTxt = !r ? "" : r.nitaqat === "ok" ? t("نطاق المنشأة يطابق الشرط المذكور.", "The Nitaqat category matches the stated condition.") : r.nitaqat === "fail" ? t("نطاق المنشأة أدنى من الشرط المذكور.", "The Nitaqat category is below the stated condition.") : r.nitaqat === "na" ? t("شرط النطاق مذكور للقطاع الخاص وغير الربحي فقط.", "The Nitaqat condition is stated for private and non-profit establishments only.") : t("لم تحدد النطاق، تحقق منه.", "Category not chosen, please check it.");
  const sumTxt = !r ? t("أدخل عدد الموظفين (1 أو أكثر) وأعدادًا صحيحة غير سالبة.", "Enter employees (1 or more) and non-negative numbers.") :
    t(`الحد الأعلى للمتدربين بحسب القاعدة المذكورة: 10% من ${emp} موظفًا (المتدربون الحاليون مع الشواغر) = ${r.raw.toLocaleString("en-US")}${r.hit100 ? "، ويُقيَّد بحد أقصى 100" : ""}. ${r.over ? "عدد المتدربين المخطط يتجاوز هذا الحد." : "عدد المتدربين المخطط ضمن هذا الحد."} الصفحات الرسمية لا تذكر كيفية تقريب الكسور، فأكّد ذلك مع الصندوق.`,
      `Maximum trainees under the stated rule: 10% of ${emp} employees (current trainees plus vacancies) = ${r.raw.toLocaleString("en-US")}${r.hit100 ? ", capped at 100" : ""}. ${r.over ? "Your planned number is above this limit." : "Your planned number is within this limit."} The official pages do not say how fractions are rounded, so confirm with the Fund.`);
  const stipTxt = r && r.stipend != null ? t(`المكافأة المذكورة (3000 ريال شهريًا للمتدرب) لـ ${plan} متدرب خلال ${months} أشهر تساوي ${r.stipend.toLocaleString("en-US")} ريالًا. هذا حساب حسابي للرقم المنشور وليس موافقة ولا مبلغًا مضمونًا.`, `The stated stipend (3000 riyals a month per trainee) for ${plan} trainees over ${months} months is ${r.stipend.toLocaleString("en-US")} riyals. This is arithmetic on the published figure, not an approval or a guaranteed amount.`) : t("المدة المذكورة للمكافأة من 3 إلى 6 أشهر، فلم يُحسب المبلغ.", "The stated stipend period is 3 to 6 months, so no amount was computed.");
  const head = [t("البرنامج", "Program"), t("الفئة المستهدفة", "Target group"), t("ما قرأناه في المصدر الرسمي", "What we read in the official source")];
  const rows = () => PROGRAMS.map((p) => [ar ? p.ar : p.en, ar ? p.whoAr : p.whoEn, (ar ? p.ar_f : p.en_f).map((x) => "- " + x).join("\n") + "\n" + p.url + " (" + p.updated + ")"]);
  const checkRows = () => (r ? [[t("القطاع", "Sector"), sector === "private" ? t("خاص", "Private") : sector === "gov" ? t("حكومي", "Government") : t("غير ربحي", "Non-profit")], [t("إجمالي الموظفين", "Total employees"), emp], [t("المتدربون الحاليون مع الشواغر المخطط نشرها", "Current trainees plus planned vacancies"), plan], [t("النتيجة", "Result"), sumTxt], [t("النطاق", "Nitaqat"), nitTxt], [t("المكافأة", "Stipend"), stipTxt]] : []);
  const srcNote = t("المصدر: الصفحة الرسمية لكل منتج في موقع صندوق تنمية الموارد البشرية (هدف) بتاريخ آخر تحديث لها المذكور في كل بطاقة، قرأنا نصها؛ ودليل المنشآت (PDF، يونيو 2025) للخلفية فقط. عند الاختلاف اعتمدنا صفحة المنتج. الملخصات بصياغتنا وليست قرار أهلية، والجهة الرسمية هي صاحبة القرار: \u2066hrdf.org.sa\u2069", "Sources: the official product page of each program on the Human Resources Development Fund (Hadaf) site, with the last-updated date of each page shown on its card, whose text we read; and the establishments guide (PDF, June 2025) for background only. Where they differ we used the product page. Summaries are our wording and not an eligibility decision. The official body decides: hrdf.org.sa");
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const sheets = [{ name: t("البرامج", "Programs"), rtl: ar, title: t("برامج دعم التدريب (هدف)", "Training support programs (Hadaf)"), header: head, rows: rows(), widths: [30, 34, 90] }];
      if (r) sheets.push({ name: t("فحص تمهير", "Tamheer check"), rtl: ar, title: t("فحص مبدئي لتمهير", "Preliminary Tamheer check"), header: [t("البند", "Item"), t("القيمة", "Value")], rows: checkRows(), widths: [28, 90] });
      sheets.push({ name: t("المصدر", "Source"), rtl: ar, title: t("المصدر", "Source"), header: [t("ملاحظة", "Note")], rows: [[srcNote]], widths: [110] });
      const buf = await buildWorkbook({ company: "" }, sheets);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "training-support-programs.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("ملخص لسبعة منتجات من صندوق تنمية الموارد البشرية (هدف) ذات صلة بالتدريب، مع فحص مبدئي لسقف المتدربين في «تمهير». تُراجع الشروط والمبالغ دائمًا لدى الجهة الرسمية قبل أي تقديم.", "A summary of seven training-related products from the Human Resources Development Fund (Hadaf), with a preliminary trainee ceiling check for Tamheer. Always confirm conditions and amounts with the official body before applying.")}</p>
        <div className="flex flex-wrap gap-2">
          <a className="inline-flex items-center gap-1 rounded-md border border-foreground/20 px-3 py-2 text-sm underline" href={GUIDE_URL} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" />{t("دليل المنشآت (PDF، يونيو 2025)", "Establishments guide (PDF, June 2025)")}</a>
          <a className="inline-flex items-center gap-1 rounded-md border border-foreground/20 px-3 py-2 text-sm underline" href={HOME_URL} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" />{t("موقع الصندوق", "Fund website")}</a>
        </div>
        <section className="rounded-2xl border border-foreground/15 p-4 space-y-3" aria-label={t("فحص تمهير", "Tamheer check")}>
          <h2 className="text-lg font-bold">{t("فحص مبدئي: سقف المتدربين في تمهير", "Preliminary check: Tamheer trainee ceiling")}</h2>
          <div className="grid gap-3 md:grid-cols-5">
            <label className={lab}>{t("قطاع المنشأة", "Sector")}<select className={sel} value={sector} onChange={(e) => setSector(e.target.value as Sector)}><option value="private">{t("خاص", "Private")}</option><option value="gov">{t("حكومي أو شبه حكومي", "Government or semi-government")}</option><option value="nonprofit">{t("غير ربحي", "Non-profit")}</option></select></label>
            <label className={lab}>{t("إجمالي الموظفين (سعوديون وغير سعوديين)", "Total employees (Saudi and non-Saudi)")}<Input type="number" min={1} inputMode="numeric" value={emp} onChange={(e) => setEmp(e.target.value)} /></label>
            <label className={lab}>{t("المتدربون الحاليون مع الشواغر المخطط نشرها", "Current trainees plus vacancies you plan to publish")}<Input type="number" min={0} inputMode="numeric" value={plan} onChange={(e) => setPlan(e.target.value)} /></label>
            <label className={lab}>{t("مدة التدريب (أشهر)", "Training months")}<Input type="number" min={1} inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value)} /></label>
            <label className={lab}>{t("نطاق نطاقات", "Nitaqat category")}<select className={sel} value={nit} onChange={(e) => setNit(e.target.value as Nitaqat)}><option value="unknown">{t("لم أحدده", "Not chosen")}</option><option value="medium-green-up">{t("أخضر متوسط فأعلى", "Medium green or above")}</option><option value="below">{t("أدنى من ذلك", "Below that")}</option></select></label>
          </div>
          <div className="rounded-xl bg-muted/40 p-3 text-sm space-y-1" aria-live="polite"><p>{sumTxt}</p>{r && <p>{nitTxt}</p>}{r && <p>{stipTxt}</p>}</div>
        </section>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>
        <ul className="grid gap-3 md:grid-cols-2">{PROGRAMS.map((p) => (
          <li key={p.id} className="rounded-2xl border border-foreground/15 p-4">
            <p className="text-base font-bold">{ar ? p.ar : p.en}</p>
            <p className="text-xs text-foreground/70">{t("الفئة: ", "Target: ")}{ar ? p.whoAr : p.whoEn}</p>
            <p className="text-xs"><a className="underline" href={p.url} target="_blank" rel="noopener noreferrer">{t("الصفحة الرسمية للمنتج", "Official product page")}</a> · {t("آخر تحديث للصفحة: ", "Page last updated: ")}<bdi dir="ltr">{p.updated}</bdi></p>
            <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">{(ar ? p.ar_f : p.en_f).map((x, i) => <li key={i}>{x}</li>)}</ul>
          </li>))}</ul>
        <p className="text-sm">{t("منتجات أخرى مذكورة في الدليل ولم نلخصها: ", "Other products named in the guide that we did not summarize: ")}{(ar ? OTHER_NAMES_AR : OTHER_NAMES_EN).join(ar ? "، " : ", ")}.</p>
        <p className="text-xs text-foreground/70">{srcNote} {t("قرأنا صفحات المنتجات السبعة في نوفمبر 2026. لم نقرأ صفحات المنتجات الأخرى المذكورة، ولم نتحقق من منتجات أحدث. الشروط والمبالغ تتغير، فراجع الصفحة الرسمية قبل أي تقديم.", "We read the seven product pages in November 2026. We did not read the pages of the other named products or check for newer products. Conditions and amounts change, so check the official page before applying.")}</p>
      </div>
      <PrintSheet title={t("برامج دعم التدريب (هدف)", "Training support programs (Hadaf)")} head={head} rows={rows()} extra={r ? [sumTxt, nitTxt, stipTxt] : undefined} note={srcNote} />
    </div>
  );
}
