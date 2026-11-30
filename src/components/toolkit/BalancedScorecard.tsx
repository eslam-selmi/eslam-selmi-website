import { useState } from "react";
import { FileSpreadsheet, Plus, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import PrintSheet from "./PrintSheet";
import { BSC_SAMPLE, PERSPECTIVES, blank, cardRows, checkCard, emptyCard, linkTargets, type Card, type Line, type Persp } from "@/lib/toolkit/bsc";
import ProvBanner from "./ProvBanner";

/** Tool 10. Four perspectives from Kaplan and Norton (HBR, 1992). Nothing is saved or sent; files are built in the browser. */
export default function BalancedScorecard() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [c, setC] = useState<Card>(emptyCard); const [name, setName] = useState(""); const [busy, setBusy] = useState(false); const [prov, setProv] = useState<null | "sample" | "adapted">(null); const isSample = prov === "sample";
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const set = (p: Persp, i: number, k: keyof Line, v: string) => { if (prov) setProv("adapted"); setC((x) => ({ ...x, [p]: x[p].map((l, j) => (j === i ? { ...l, [k]: v } : l)) })); };
  const r = checkCard(c); const touched = r.goals + r.measures > 0;
  const issueTxt = (i: (typeof r.issues)[number]) => { const pn = PERSPECTIVES.find((p) => p.id === i.persp)!; const P = ar ? pn.ar : pn.en; return i.kind === "empty" ? t(`${P}: لا يوجد هدف بعد.`, `${P}: no goal yet.`) : i.kind === "no-measure" ? t(`${P}، السطر ${i.n}: هدف بلا مؤشر.`, `${P}, line ${i.n}: a goal with no measure.`) : i.kind === "no-link" ? t(`${P}، السطر ${i.n}: لا يوجد رابط إلى هدف في منظور أعلى (ملاحظة).`, `${P}, line ${i.n}: no link to a goal in a higher perspective (a note).`) : t(`${P}، السطر ${i.n}: مؤشر بلا هدف.`, `${P}, line ${i.n}: a measure with no goal.`); };
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const buf = await buildWorkbook({ company: name }, [{ name: t("بطاقة الأداء المتوازن", "Balanced scorecard"), rtl: ar, title: t("بطاقة الأداء المتوازن", "Balanced scorecard") + (isSample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark), header: [t("المنظور", "Perspective"), t("الهدف", "Goal"), t("المؤشر", "Measure"), t("المستهدف", "Target"), t("يقود إلى", "Leads to")], rows: cardRows(c, ar), widths: [24, 36, 36, 24, 36] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "balanced-scorecard.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <div className="space-y-6" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <p className="max-w-3xl text-sm text-foreground/80 print:hidden">{t("املأ أربعة منظورات، لكل منها أهداف ومؤشرات ومستهدف، واربط كل هدف بالهدف الأعلى الذي يُفترض أن يدعمه. المنظورات وأسئلتها من مقال كابلان ونورتون (هارفارد بزنس ريفيو، 1992).", "Fill four perspectives, each with goals, measures and a target, and link each goal to the higher goal it should help. The perspectives and their questions come from Kaplan and Norton (Harvard Business Review, 1992).")}</p>
      <label className="block max-w-sm text-sm font-semibold print:hidden">{t("اسم الجهة (يظهر في ملف Excel)", "Organization name (shown in the Excel file)")}<Input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <div className="grid gap-4 lg:grid-cols-2 print:hidden">
        {PERSPECTIVES.map((p) => (
          <section key={p.id} className="rounded-2xl border border-foreground/15 p-4">
            <h2 className="text-lg font-extrabold">{ar ? p.ar : p.en}</h2><p className="text-sm text-foreground/75">{ar ? p.qAr : p.qEn}</p>
            <div className="mt-3 space-y-3">
              {c[p.id].map((l, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 rounded-lg border border-foreground/10 p-2">
                  <label className="col-span-2 text-xs font-semibold">{t("الهدف", "Goal")}<Input value={l.goal} onChange={(e) => set(p.id, i, "goal", e.target.value)} /></label>
                  <label className="text-xs font-semibold">{t("المؤشر", "Measure")}<Input value={l.measure} onChange={(e) => set(p.id, i, "measure", e.target.value)} /></label>
                  <label className="text-xs font-semibold">{t("المستهدف", "Target")}<Input value={l.target} onChange={(e) => set(p.id, i, "target", e.target.value)} /></label>
                  {p.id !== "fin" && <label className="col-span-2 text-xs font-semibold">{t("يقود هذا الهدف إلى (هدف في منظور أعلى)", "This goal leads to (a goal in a higher perspective)")}
                    <select className="mt-1 h-10 w-full rounded-md border border-input bg-background px-2 text-sm" value={l.leads} onChange={(e) => set(p.id, i, "leads", e.target.value)}><option value="">{t("بلا رابط", "No link")}</option>{linkTargets(c, p.id).map((o) => <option key={o.id} value={o.id}>{ar ? PERSPECTIVES.find((x) => x.id === o.persp)!.ar : PERSPECTIVES.find((x) => x.id === o.persp)!.en}: {o.goal}</option>)}</select></label>}
                  <Button type="button" variant="ghost" size="icon" className="col-span-2 justify-self-end" aria-label={t("حذف السطر", "Remove line")} onClick={() => { if (prov) setProv("adapted"); setC((x) => ({ ...x, [p.id]: x[p.id].length > 1 ? x[p.id].filter((_, j) => j !== i) : x[p.id] })); }}><Trash2 className="size-4" /></Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => { if (prov) setProv("adapted"); setC((x) => ({ ...x, [p.id]: [...x[p.id], blank()] })); }}><Plus className="size-4" />{t("إضافة سطر", "Add line")}</Button>
          </section>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 print:hidden">
        <Button type="button" variant="outline" size="sm" onClick={() => { setC(ar ? BSC_SAMPLE.ar : BSC_SAMPLE.en); setProv("sample"); }}>{t("جرّب مثالًا", "Try an example")}</Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => { setC(emptyCard()); setProv(null); }}>{t("مسح", "Clear")}</Button>
        <Button type="button" size="sm" disabled={busy || !touched} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
        <Button type="button" size="sm" disabled={!touched} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
      </div>
      <div className="rounded-2xl border border-foreground/15 p-4" aria-live="polite">
        <div className="text-sm font-bold">{t("الفحص", "Check")}: <span dir="ltr">{r.goals}</span> {t("أهداف", "goals")}, <span dir="ltr">{r.measures}</span> {t("مؤشرات", "measures")}, <span dir="ltr">{r.links}</span> {t("روابط", "links")}</div>
        {touched && r.complete && <p className="mt-1 text-sm">{t("كل منظور فيه هدف ومؤشر، وكل هدف غير مالي مربوط بهدف أعلى.", "Every perspective has a goal and a measure, and every non-financial goal is linked to a higher goal.")}</p>}
        {r.issues.map((i, k) => <p key={k} className="mt-1 text-sm text-amber-700 dark:text-amber-300">{issueTxt(i)}</p>)}
      </div>
      {touched && <PrintSheet title={`${name} ${t("بطاقة الأداء المتوازن", "Balanced scorecard")}`.trim() + (isSample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark)} head={[t("المنظور", "Perspective"), t("الهدف", "Goal"), t("المؤشر", "Measure"), t("المستهدف", "Target"), t("يقود إلى", "Leads to")]} rows={cardRows(c, ar)} note={t("المصدر: Kaplan and Norton, Harvard Business Review، يناير وفبراير 1992. الروابط تقدير منك ولا تختبرها الأداة.", "Source: Kaplan and Norton, Harvard Business Review, Jan-Feb 1992. Links are your own judgment; the tool does not test them.")} />}
      <p className="text-xs text-foreground/70 print:hidden">{t("المصدر: Kaplan & Norton, Harvard Business Review، يناير-فبراير 1992. الأمثلة تجريبية وليست بياناتك. الروابط ادعاء منك ولا تختبرها الأداة. ما تكتبه لا يُحفظ ولا يُرسل.", "Source: Kaplan and Norton, Harvard Business Review, Jan-Feb 1992. Examples are sample data, not yours. Links are your own claim; the tool does not test them. What you type is not saved or sent.")}</p>
    </div>
  );
}
