import { useState } from "react";
import { FileSpreadsheet, Plus, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { BSC_SAMPLE, PERSPECTIVES, blank, cardRows, checkCard, emptyCard, type Card, type Line, type Persp } from "@/lib/toolkit/bsc";

/** Tool 10. Four perspectives from Kaplan and Norton (HBR, 1992). Nothing is saved or sent; files are built in the browser. */
export default function BalancedScorecard() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [c, setC] = useState<Card>(emptyCard); const [name, setName] = useState(""); const [busy, setBusy] = useState(false);
  const set = (p: Persp, i: number, k: keyof Line, v: string) => setC((x) => ({ ...x, [p]: x[p].map((l, j) => (j === i ? { ...l, [k]: v } : l)) }));
  const r = checkCard(c); const touched = r.goals + r.measures > 0;
  const issueTxt = (i: (typeof r.issues)[number]) => { const pn = PERSPECTIVES.find((p) => p.id === i.persp)!; const P = ar ? pn.ar : pn.en; return i.kind === "empty" ? t(`${P}: لا يوجد هدف بعد.`, `${P}: no goal yet.`) : i.kind === "no-measure" ? t(`${P}، السطر ${i.n}: هدف بلا مؤشر.`, `${P}, line ${i.n}: a goal with no measure.`) : t(`${P}، السطر ${i.n}: مؤشر بلا هدف.`, `${P}, line ${i.n}: a measure with no goal.`); };
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const buf = await buildWorkbook({ company: name }, [{ name: t("بطاقة الأداء المتوازن", "Balanced scorecard"), rtl: ar, title: t("بطاقة الأداء المتوازن", "Balanced scorecard"), header: [t("المنظور", "Perspective"), t("الهدف", "Goal"), t("المؤشر", "Measure"), t("المستهدف", "Target")], rows: cardRows(c, ar), widths: [24, 36, 36, 24] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "balanced-scorecard.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <div className="space-y-6" dir={ar ? "rtl" : "ltr"}>
      <p className="max-w-3xl text-sm text-foreground/80">{t("املأ أربعة منظورات، لكل منها أهداف ومؤشرات ومستهدف. المنظورات وأسئلتها من مقال كابلان ونورتون (هارفارد بزنس ريفيو، 1992).", "Fill four perspectives, each with goals, measures and a target. The perspectives and their questions come from Kaplan and Norton (Harvard Business Review, 1992).")}</p>
      <label className="block max-w-sm text-sm font-semibold">{t("اسم الجهة (يظهر في ملف Excel)", "Organization name (shown in the Excel file)")}<Input value={name} onChange={(e) => setName(e.target.value)} /></label>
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
                  <Button type="button" variant="ghost" size="icon" className="col-span-2 justify-self-end" aria-label={t("حذف السطر", "Remove line")} onClick={() => setC((x) => ({ ...x, [p.id]: x[p.id].length > 1 ? x[p.id].filter((_, j) => j !== i) : x[p.id] }))}><Trash2 className="size-4" /></Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => setC((x) => ({ ...x, [p.id]: [...x[p.id], blank()] }))}><Plus className="size-4" />{t("إضافة سطر", "Add line")}</Button>
          </section>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 print:hidden">
        <Button type="button" variant="outline" size="sm" onClick={() => setC(ar ? BSC_SAMPLE.ar : BSC_SAMPLE.en)}>{t("جرّب مثالًا", "Try an example")}</Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setC(emptyCard())}>{t("مسح", "Clear")}</Button>
        <Button type="button" size="sm" disabled={busy || !touched} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
        <Button type="button" size="sm" disabled={!touched} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
      </div>
      <div className="rounded-2xl border border-foreground/15 p-4" aria-live="polite">
        <div className="text-sm font-bold">{t("الفحص", "Check")}: <span dir="ltr">{r.goals}</span> {t("أهداف", "goals")}, <span dir="ltr">{r.measures}</span> {t("مؤشرات", "measures")}</div>
        {touched && r.complete && <p className="mt-1 text-sm">{t("كل منظور فيه هدف ومؤشر.", "Every perspective has a goal and a measure.")}</p>}
        {r.issues.map((i, k) => <p key={k} className="mt-1 text-sm text-amber-700 dark:text-amber-300">{issueTxt(i)}</p>)}
      </div>
      <table className="hidden w-full border-collapse text-sm print:table" aria-hidden="true">
        <caption className="mb-2 text-start text-xl font-extrabold">{name} {t("بطاقة الأداء المتوازن", "Balanced scorecard")}</caption>
        <thead><tr>{[t("المنظور", "Perspective"), t("الهدف", "Goal"), t("المؤشر", "Measure"), t("المستهدف", "Target")].map((h) => <th key={h} className="border border-foreground/40 bg-foreground/10 px-2 py-1 text-start">{h}</th>)}</tr></thead>
        <tbody>{cardRows(c, ar).map((row, i) => <tr key={i}>{row.map((x, j) => <td key={j} className="border border-foreground/40 px-2 py-1">{x}</td>)}</tr>)}</tbody>
      </table>
      <p className="text-xs text-foreground/70">{t("المصدر: Kaplan & Norton, Harvard Business Review، يناير-فبراير 1992. الأمثلة تجريبية وليست بياناتك. ما تكتبه لا يُحفظ ولا يُرسل.", "Source: Kaplan and Norton, Harvard Business Review, Jan-Feb 1992. Examples are sample data, not yours. What you type is not saved or sent.")}</p>
    </div>
  );
}
