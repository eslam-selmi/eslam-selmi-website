import { useState } from "react";
import { FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { TERMS, search } from "@/lib/toolkit/glossary";
import PrintSheet from "./PrintSheet";

/** Tool 41. Static list, nothing is saved or sent. Terms checked against the ITOL glossary we read; definitions and Arabic terms are our wording. */
export default function Glossary() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [q, setQ] = useState(""); const [busy, setBusy] = useState(false);
  const hits = search(q);
  const head = [t("المصطلح بالعربية", "Arabic term"), t("المصطلح بالإنجليزية", "English term"), t("التعريف", "Definition")];
  const rows = () => hits.map((x) => [x.ar, x.en, ar ? x.dAr : x.dEn]);
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook({ company: "" }, [{ name: t("المصطلحات", "Terms"), rtl: ar, title: t("دليل مصطلحات التدريب", "Training glossary"), header: head, rows: rows(), widths: [30, 30, 80] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "training-glossary.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t(`ابحث بالعربية أو الإنجليزية في ${TERMS.length} مصطلحًا شائعًا في التدريب، لكل منها تعريف قصير. هذه قائمة مختارة وليست قاموسًا شاملًا.`, `Search ${TERMS.length} common training terms in Arabic or English, each with a short definition. It is a selected list, not a complete dictionary.`)}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Input className="max-w-sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("ابحث عن مصطلح", "Search a term")} aria-label={t("بحث", "Search")} />
          <span className="text-sm" aria-live="polite">{t(`النتائج: ${hits.length}`, `Results: ${hits.length}`)}</span>
          <Button type="button" size="sm" disabled={busy || hits.length === 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" disabled={hits.length === 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>
        {hits.length === 0 && <p className="text-sm text-amber-700 dark:text-amber-300">{t("لا يوجد مصطلح مطابق في هذه القائمة المختارة.", "No matching term in this selected list.")}</p>}
        <ul className="grid gap-3 md:grid-cols-2">{hits.map((x) => (
          <li key={x.en} className="rounded-2xl border border-foreground/15 p-4">
            <p className="text-base font-bold">{ar ? x.ar : x.en}</p>
            <p className="text-xs text-foreground/70" dir={ar ? "ltr" : "rtl"}>{ar ? x.en : x.ar}</p>
            <p className="mt-2 text-sm">{ar ? x.dAr : x.dEn}</p>
          </li>))}</ul>
        <p className="text-xs text-foreground/70">{t("جرى التحقق من المصطلحات بمقابلتها بمداخل في «Glossary of Training and Occupational Learning Terms» الصادر عن ITOL (طبعة 2012)، قرأنا نصها. التعريفات القصيرة بصياغتنا عن تلك المداخل، والمصطلحات العربية ترجمة من وضعنا لم يراجعها مترجم معتمد. تعريف المصطلح لا يعني تأييده طريقةً تدريبية. وفي «أسلوب التعلم» تنبيه مستند إلى مراجعة Pashler وزملائه (2008) التي قرأنا ملخصها، ولم نتحقق من دراسات أحدث. للنقل الرسمي أو التعاقدي راجع مترجمًا.", "Terms were checked against entries in the ITOL Glossary of Training and Occupational Learning Terms (2012 edition), whose text we read. The short definitions are our wording of those entries, and the Arabic terms are our own translation, not reviewed by a certified translator. Defining a term does not endorse it as a training method. The Learning style entry carries a caution based on the review by Pashler and colleagues (2008), whose abstract we read; we did not check newer studies. For official or contractual use, ask a translator.")}</p>
      </div>
      <PrintSheet title={t("دليل مصطلحات التدريب", "Training glossary")} head={head} rows={rows()} note={t("المصدر: \u2066ITOL, Glossary of Training and Occupational Learning Terms, 2012\u2069. التعريفات بصياغتنا والترجمة العربية من وضعنا.", "Source: ITOL, Glossary of Training and Occupational Learning Terms, 2012. Definitions are our wording and the Arabic is our translation.")} />
    </div>
  );
}
