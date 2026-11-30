import { useState } from "react";
import { FileSpreadsheet, Printer, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { enpsFromCounts, ENPS_MIN_RESPONSES } from "@/lib/toolkit/enps";
import PrintSheet from "./PrintSheet";

/** Tool 32, partial. Calculator over counts you already collected elsewhere. It does not run a survey, collect answers or save anything. Rule from Bain, netpromotersystem.com pages we read. */
export default function EnpsCalculator() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [c, setC] = useState<string[]>(Array(11).fill("")); const [busy, setBusy] = useState(false);
  const nums = c.map((x) => (x.trim() === "" ? 0 : Number(x)));
  const r = enpsFromCounts(nums);
  const f = (n: number | null) => (n == null ? "-" : n.toLocaleString("en-US"));
  const msg = r.n === 0 ? t("أدخل عدد من اختار كل درجة.", "Enter how many people chose each score.") : r.tooFew ? t(`عدد الإجابات ${r.n}، أقل من ${ENPS_MIN_RESPONSES}. لا نعرض النتيجة بأقل من هذا العدد. هذا اصطلاح عرض من وضعنا وليس حدًّا علميًّا ولا ضمانًا لإخفاء هوية أحد.`, `There are ${r.n} answers, fewer than ${ENPS_MIN_RESPONSES}. We do not show a score below this count. This is our own display convention, not a scientific threshold and not a guarantee that anyone stays anonymous.`) : "";
  const show = r.n >= ENPS_MIN_RESPONSES;
  const head = [t("البند", "Item"), t("العدد", "Count"), t("النسبة", "Share")];
  const rows = () => [[t("المروّجون (9 إلى 10)", "Promoters (9 to 10)"), f(r.promoters), (r.pctP ?? "-") + "%"], [t("المحايدون (7 إلى 8)", "Passives (7 or 8)"), f(r.passives), (r.pctPa ?? "-") + "%"], [t("المنتقدون (0 إلى 6)", "Detractors (0 to 6)"), f(r.detractors), (r.pctD ?? "-") + "%"], [t("إجمالي الإجابات", "Total answers"), f(r.n), ""], [t("نتيجة eNPS", "eNPS"), show ? f(r.score) : t("غير معروضة", "not shown"), ""]];
  const note = t("القاعدة: النسبة المئوية للمروّجين (9 أو 10) ناقص النسبة المئوية للمنتقدين (0 إلى 6) على مقياس من صفر إلى عشرة، من صفحات «Measuring Your Net Promoter Score» و«Employee NPS» على موقع Net Promoter System التابع لـ \u2066Bain\u2069، قرأنا نصيهما. حد 5 إجابات للعرض اصطلاح من وضعنا وليس عتبة علمية ولا ضمانًا لإخفاء الهوية. الأداة تحسب أعدادًا جمعتَها بنفسك ولا تجري استبيانًا ولا تحفظ شيئًا. الصياغة العربية للسؤال ترجمتنا.", "Rule: percentage of promoters (9 or 10) minus percentage of detractors (0 to 6) on a zero to ten scale, from the Measuring Your Net Promoter Score and Employee NPS pages of Bain's Net Promoter System site, whose text we read. The 5-answer display minimum is our own convention, not a scientific threshold or an anonymity guarantee. The tool calculates counts you collected yourself, runs no survey and saves nothing. The Arabic question wording is our translation.");
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook({ company: "" }, [{ name: "eNPS", rtl: ar, title: t("حساب eNPS", "eNPS calculation"), header: head, rows: rows(), widths: [34, 14, 14] }, { name: t("الإجابات", "Answers"), rtl: ar, title: t("عدد الإجابات لكل درجة", "Answers per score"), header: [t("الدرجة", "Score"), t("العدد", "Count")], rows: nums.map((n, i) => [String(i), String(n)]), widths: [14, 14] }, { name: t("ملاحظة", "Note"), rtl: ar, title: t("ملاحظة", "Note"), header: [t("المصدر", "Source")], rows: [[note]], widths: [110] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "enps.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("هذه آلة حاسبة لنتيجة eNPS من أعداد جمعتَها أنت خارج الأداة. لا تجمع الإجابات من الفريق ولا تحفظ شيئًا، فجمع الإجابات وإخفاء هوية أصحابها يحتاجان إلى تخزين وإعداد منفصلين لم يُنفَّذا بعد.", "This calculates an eNPS from counts you collected outside the tool. It does not collect answers from your team and saves nothing. Collecting answers while keeping people anonymous needs storage and setup that is not built yet.")}</p>
        <section className="rounded-2xl border border-foreground/15 p-4 space-y-2">
          <p className="text-sm font-semibold">{t("السؤال المقترح (من وصف \u2066Bain\u2069 لـ \u2066eNPS\u2069، ترجمتنا):", "Suggested question (from Bain's eNPS description):")}</p>
          <p className="text-sm">{t("«ما مدى احتمال أن توصي بهذه الجهة مكانًا للعمل؟» (من صفر إلى عشرة)", "\"How likely would you recommend this company as a place to work?\" (0 to 10)")}</p>
          <p className="text-xs text-foreground/70">{t("تذكر \u2066Bain\u2069 أن الملاحظات يجب أن تبقى سرية، وأن eNPS «علم ناشئ».", "Bain says feedback must be kept confidential and that eNPS is an emerging science.")}</p>
        </section>
        <div className="grid gap-3 grid-cols-3 sm:grid-cols-4 md:grid-cols-6">
          {c.map((v, i) => (
            <label key={i} className="block space-y-1 text-xs font-semibold">{t("عدد من اختار", "People who chose")} <bdi dir="ltr">{i}</bdi>
              <Input type="number" min={0} inputMode="numeric" value={v} onChange={(e) => setC((p) => p.map((x, k) => (k === i ? e.target.value : x)))} /></label>))}
        </div>
        <div className="rounded-xl bg-muted/40 p-3 text-sm space-y-1" aria-live="polite">
          {msg && <p>{msg}</p>}
          {r.invalid > 0 && <p className="text-amber-700 dark:text-amber-300">{t(`يوجد ${r.invalid} خانة غير صالحة (سالبة أو كسرية) تم تجاهلها.`, `${r.invalid} invalid field(s) (negative or fractional) were ignored.`)}</p>}
          {show && <><p className="text-lg font-bold">eNPS: <bdi dir="ltr">{f(r.score)}</bdi></p><p>{t(`المروّجون ${r.pctP}% والمحايدون ${r.pctPa}% والمنتقدون ${r.pctD}% من ${r.n} إجابة.`, `Promoters ${r.pctP}%, passives ${r.pctPa}%, detractors ${r.pctD}% of ${r.n} answers.`)}</p></>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" disabled={busy || r.n === 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" disabled={r.n === 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setC(Array(11).fill(""))}><RotateCcw className="size-4" />{t("مسح", "Clear")}</Button>
        </div>
        <p className="text-xs text-foreground/70">{note}</p>
      </div>
      <PrintSheet title={t("حساب eNPS", "eNPS calculation")} head={head} rows={rows()} note={note} />
    </div>
  );
}
