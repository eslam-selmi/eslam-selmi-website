import { useState } from "react";
import TwoStepGrid from "./TwoStepGrid";
import { FileSpreadsheet, Plus, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { checkOkr, type KR, type Okr, type OkrNote } from "@/lib/toolkit/okr";

const kr = (): KR => ({ text: "", start: "", target: "", current: "" });
const EX: { ar: Okr; en: Okr } = {
  ar: { objective: "إطلاق تهيئة جديدة للمدربين", krs: [{ text: "خفض مدة التهيئة من 10 إلى 6 أيام", start: "10", target: "6", current: "8" }, { text: "رضا المدربين الجدد 4 من 5", start: "0", target: "4", current: "3" }, { text: "إكمال 3 نماذج تدريب", start: "0", target: "3", current: "2" }] },
  en: { objective: "Launch a new trainer onboarding", krs: [{ text: "Cut onboarding time from 10 to 6 days", start: "10", target: "6", current: "8" }, { text: "New trainer satisfaction 4 of 5", start: "0", target: "4", current: "3" }, { text: "Complete 3 training forms", start: "0", target: "3", current: "2" }] },
};
/** OKR branch of tool 8. Rules from the Google re:Work OKR guide; the word checks are signals, not a verdict on quality. */
export default function OkrChecker() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [o, setO] = useState<Okr>({ objective: "", krs: [kr(), kr(), kr()] });
  const setK = (i: number, k: keyof KR, v: string) => setO((x) => ({ ...x, krs: x.krs.map((y, j) => (j === i ? { ...y, [k]: v } : y)) }));
  const r = checkOkr(o); const touched = o.objective.trim() || o.krs.some((k) => k.text.trim());
  const txt = (n: OkrNote) => ({
    maint: t("الهدف يبدأ بصيغة استمرار أو حفاظ. الدليل ينصح بصيغ تدفع لإنجاز جديد.", "The objective starts with a keep or maintain style. The guide advises wording that pushes for a new achievement."),
    activity: t(`النتيجة ${n.n} تبدو وصف نشاط (كلمة مثل استشارة أو تحليل). الدليل يريد نتيجة قابلة للقياس لا نشاطًا.`, `Key result ${n.n} looks like an activity (a word such as consult or analyze). The guide wants a measurable outcome, not an activity.`),
    "no-number": t(`النتيجة ${n.n} بلا رقم. الدليل يريد نتائج يسهل تقييمها برقم.`, `Key result ${n.n} has no number. The guide wants key results that are easy to grade with a number.`),
    few: t("الدليل يقترح نحو ثلاث نتائج رئيسية لكل هدف. هذه ملاحظة وليست خطأ.", "The guide suggests about three key results per objective. This is a note, not an error."),
    many: t("أكثر من خمس نتائج. الدليل يقترح نحو ثلاث.", "More than five key results. The guide suggests about three."),
    "no-objective": t("اكتب الهدف.", "Write the objective."), "no-kr": t("اكتب نتيجة رئيسية واحدة على الأقل.", "Write at least one key result."),
  })[n.kind];
  const [busy, setBusy] = useState(false);
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const title = t("فاحص جودة الهدف (OKR)", "Goal quality check (OKR)"); const buf = await buildWorkbook({ company: "" }, [{ name: "OKR", rtl: ar, title, header: [t("البند", "Item"), t("القيمة", "Value")], rows: [[t("الهدف", "Objective"), o.objective], [t("متوسط الدرجة (من 1.0)", "Average grade (of 1.0)"), r.grade === null ? "" : r.grade.toFixed(2)], ...r.notes.map((n, i) => [t(`ملاحظة ${i + 1}`, `Note ${i + 1}`), txt(n)])], widths: [28, 100] }, { name: t("النتائج الرئيسية", "Key results"), rtl: ar, title, header: [t("النتيجة الرئيسية", "Key result"), t("البداية", "Start"), t("المستهدف", "Target"), t("الحالية", "Current")], rows: o.krs.filter((k) => k.text.trim()).map((k) => [k.text, k.start, k.target, k.current]), widths: [60, 14, 14, 14] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "okr-check.xlsx"; a.click(); } finally { setBusy(false); } };
  const zoneTxt = { none: "", below: t("أقل من 0.6. نطاق 0.6 إلى 0.7 في الدليل يخص أهداف الطموح (stretch) فقط، وليس معيار نجاح لكل هدف.", "Below 0.6. The guide's 0.6 to 0.7 range applies to ambitious (stretch) objectives only, not as a pass mark for every objective."), sweet: t("داخل 0.6 إلى 0.7. يعني هذا شيئًا جيدًا فقط إن كان الهدف طموحًا (stretch) بحسب الدليل.", "Inside 0.6 to 0.7. Per the guide this is a good sign only if the objective is an ambitious (stretch) one."), above: t("أعلى من 0.7. إن كان الهدف طموحًا (stretch) فقد لا يكون طموحًا بما يكفي بحسب الدليل. إن لم يكن هدفًا طموحًا فلا ينطبق هذا التفسير.", "Above 0.7. If this is a stretch objective, the guide says it may not be ambitious enough. If it is not a stretch objective, this reading does not apply.") }[r.zone];
  return (
    <TwoStepGrid className="" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-3">
        <p className="text-sm text-foreground/80">{t("اكتب هدفًا ونحو ثلاث نتائج رئيسية. للتقييم، اكتب لكل نتيجة قيمة البداية والمستهدف والحالية.", "Write an objective and about three key results. To grade, enter start, target and current values for each key result.")}</p>
        <label className="block text-sm font-semibold">{t("الهدف (Objective)", "Objective")}<Input value={o.objective} onChange={(e) => setO({ ...o, objective: e.target.value })} /></label>
        {o.krs.map((k, i) => (
          <div key={i} className="grid grid-cols-3 gap-2 rounded-lg border border-foreground/10 p-2">
            <label className="col-span-3 text-xs font-semibold">{t(`النتيجة الرئيسية ${i + 1}`, `Key result ${i + 1}`)}<Input value={k.text} onChange={(e) => setK(i, "text", e.target.value)} /></label>
            {(["start", "target", "current"] as const).map((f) => <label key={f} className="text-xs font-semibold">{f === "start" ? t("البداية", "Start") : f === "target" ? t("المستهدف", "Target") : t("الحالية", "Current")}<Input dir="ltr" inputMode="decimal" value={k[f]} onChange={(e) => setK(i, f, e.target.value)} /></label>)}
            <Button type="button" variant="ghost" size="icon" className="col-span-3 justify-self-end" aria-label={t("حذف", "Remove")} onClick={() => setO((x) => ({ ...x, krs: x.krs.length > 1 ? x.krs.filter((_, j) => j !== i) : x.krs }))}><Trash2 className="size-4" /></Button>
          </div>
        ))}
        <div className="flex gap-2"><Button type="button" variant="outline" size="sm" onClick={() => setO((x) => ({ ...x, krs: [...x.krs, kr()] }))}><Plus className="size-4" />{t("نتيجة", "Key result")}</Button><Button type="button" variant="outline" size="sm" onClick={() => setO(ar ? EX.ar : EX.en)}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => setO({ objective: "", krs: [kr(), kr(), kr()] })}>{t("مسح", "Clear")}</Button></div>
      </div>
      <div className="space-y-3 self-start rounded-2xl border border-foreground/15 p-5" aria-live="polite">
        <div className="text-xs font-bold text-foreground/70">{t("النتيجة", "Result")}</div>
        {!touched ? <p className="text-sm">{t("اكتب الهدف والنتائج لتظهر الملاحظات.", "Write the objective and key results to see notes.")}</p> : (<>
          <div className="text-4xl font-extrabold" dir="ltr">{r.grade === null ? "-" : r.grade.toFixed(2)}<span className="text-base font-bold"> / 1.0</span></div>
          <p className="text-sm">{t("متوسط تقريبي لدرجات النتائج التي أُدخلت قيمها. القيمة الحالية من إدخالك أنت.", "A rough average of the key results that have values. The current value is your input.")}</p>
          {zoneTxt && <p className="text-sm font-semibold">{zoneTxt}</p>}
          {r.notes.map((n, i) => <p key={i} className="text-sm text-amber-700 dark:text-amber-300">{txt(n)}</p>)}
          <div className="flex gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
        </>)}
        <p className="text-xs text-foreground/70">{t("المصدر: دليل Google re:Work «Set goals with OKRs». قوائم الكلمات إشارات نصية وليست حكمًا على الجودة، والكلمات العربية ترجمتنا لأمثلة الدليل. ما تكتبه لا يُحفظ ولا يُرسل.", "Source: Google re:Work guide \"Set goals with OKRs\". The word lists are text signals, not a verdict on quality, and the Arabic words are our translation of the guide's examples. What you type is not saved or sent.")}</p>
      </div>
    </TwoStepGrid>
  );
}
