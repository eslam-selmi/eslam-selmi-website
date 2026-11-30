import { useMemo, useState } from "react";
import TwoStepGrid from "./TwoStepGrid";
import { Plus, Trash2, RotateCcw, Copy, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { parseNum } from "@/lib/toolkit/kpi";
import { computeWeighted, type GoalRow, type RatingBand } from "@/lib/toolkit/weighted";

const blank = (): GoalRow => ({ name: "", weight: "", achievement: "" });
type Band = { min: string; label: string };
const EX_ROWS: GoalRow[] = [
  { name: "Course delivery quality", weight: "50", achievement: "90" },
  { name: "On-time reports", weight: "30", achievement: "100" },
  { name: "Trainee follow-up", weight: "20", achievement: "60" },
];
const EX_ROWS_AR: GoalRow[] = [
  { name: "جودة تنفيذ الدورات", weight: "50", achievement: "90" },
  { name: "تسليم التقارير في موعدها", weight: "30", achievement: "100" },
  { name: "متابعة المتدربين", weight: "20", achievement: "60" },
];

/** Tool 11. Runs in the browser; nothing is saved or sent. Rating bands are typed by the user, none are built in. */
export default function WeightedScore() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const [rows, setRows] = useState<GoalRow[]>([blank(), blank(), blank()]);
  const [bands, setBands] = useState<Band[]>([]);
  const setRow = (i: number, k: keyof GoalRow, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const parsedBands: RatingBand[] = bands.map((b) => ({ min: Number(b.min.replace(",", ".")), label: b.label })).filter((b) => b.min === b.min);
  const res = useMemo(() => computeWeighted(rows, parsedBands), [rows, bands]);
  const untouched = rows.every((r) => !r.name && !r.weight && !r.achievement);
  const [busy, setBusy] = useState(false);
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const used = rows.filter((r) => r.name.trim() || r.weight.trim() || r.achievement.trim());
      const n = used.length, last = 3 + n;
      const num = (v: string): number | string => { const x = parseNum(v); return x === null ? "" : x; };
      const body = used.map((r) => [r.name || "-", num(r.weight), num(r.achievement), { formula: `IF(AND(ISNUMBER(B${4 + used.indexOf(r)}),ISNUMBER(C${4 + used.indexOf(r)})),B${4 + used.indexOf(r)}*C${4 + used.indexOf(r)}/100,"")` }]);
      const sortedBands = [...parsedBands].sort((a, b) => b.min - a.min).filter((b) => b.label.trim());
      const scoreRef = `D${last + 2}`, firstBand = last + 4;
      const ratingFormula = sortedBands.reduceRight((acc, _b, k) => `IF(AND(ISNUMBER(${scoreRef}),${scoreRef}>=B${firstBand + k}),D${firstBand + k},${acc})`, '""');
      const out = [...body,
        [t("مجموع الأوزان", "Total weight"), { formula: `SUM(B4:B${last})` }, "", ""],
        [t("الدرجة النهائية %", "Final score %"), "", "", { formula: `IF(B${last + 1}>0,SUMPRODUCT(B4:B${last},C4:C${last})/B${last + 1},"")` }],
        ...(parsedBands.length ? [[t("التقدير", "Rating"), "", "", { formula: ratingFormula }]] : []),
        ...sortedBands.map((b) => [t("حد التقدير: من", "Rating cut-off: from"), b.min, "", b.label])];
      const sample = JSON.stringify(rows) === JSON.stringify(ar ? EX_ROWS_AR : EX_ROWS);
      const buf = await buildWorkbook({ company: "" }, [{ name: t("الدرجة", "Score"), rtl: ar, title: t("الدرجة الموزونة للأهداف", "Weighted goal score") + (sample ? t(" (مثال تجريبي)", " (sample data)") : ""), header: [t("الهدف", "Goal"), t("الوزن", "Weight"), t("التحقق %", "Achieved %"), t("الوزن × التحقق ÷ ١٠٠", "Weight x achieved / 100")], rows: out, widths: [40, 14, 14, 30] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "weighted-score.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  const summary = () => {
    const lines = rows.filter((r) => r.name || r.weight || r.achievement).map((r, i) => `${i + 1}. ${r.name || "-"}: ${t("الوزن", "weight")} ${r.weight}, ${t("التحقق", "achievement")} ${r.achievement}%`);
    return [...lines, `${t("الدرجة النهائية", "Final score")}: ${res.score ?? "-"}%`, res.rating ? `${t("التقدير", "Rating")}: ${res.rating}` : ""].filter(Boolean).join("\n");
  };
  return (
    <TwoStepGrid className="" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-4">
        <p className="text-sm text-foreground/80">{t("اكتب كل هدف ووزنه ونسبة تحققه. الدرجة = مجموع (الوزن × التحقق) ÷ مجموع الأوزان.", "Enter each goal, its weight and how much was achieved. Score = sum of (weight × achievement) ÷ sum of weights.")}</p>
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_88px_88px_auto] items-end gap-2">
            <label className="text-xs font-semibold">{i === 0 && t("الهدف", "Goal")}<Input value={r.name} aria-label={t(`الهدف ${i + 1}`, `Goal ${i + 1}`)} onChange={(e) => setRow(i, "name", e.target.value)} /></label>
            <label className="text-xs font-semibold">{i === 0 && t("الوزن", "Weight")}<Input dir="ltr" inputMode="decimal" aria-label={t(`وزن ${i + 1}`, `Weight ${i + 1}`)} value={r.weight} onChange={(e) => setRow(i, "weight", e.target.value)} /></label>
            <label className="text-xs font-semibold">{i === 0 && t("التحقق %", "Achieved %")}<Input dir="ltr" inputMode="decimal" aria-label={t(`تحقق ${i + 1}`, `Achieved ${i + 1}`)} value={r.achievement} onChange={(e) => setRow(i, "achievement", e.target.value)} /></label>
            <Button type="button" variant="ghost" size="icon" aria-label={t("حذف الصف", "Remove row")} onClick={() => setRows((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : x))}><Trash2 className="size-4" /></Button>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setRows((x) => [...x, blank()])}><Plus className="size-4" />{t("إضافة هدف", "Add goal")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => { setRows(ar ? EX_ROWS_AR : EX_ROWS); setBands([{ min: "90", label: ar ? "ممتاز" : "Excellent" }, { min: "70", label: ar ? "جيد" : "Good" }, { min: "0", label: ar ? "يحتاج تحسينًا" : "Needs work" }]); }}>{t("جرّب مثالًا", "Try an example")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => { setRows([blank(), blank(), blank()]); setBands([]); }}><RotateCcw className="size-4" />{t("مسح", "Clear")}</Button>
        </div>
        <div className="space-y-2 rounded-xl border border-foreground/15 p-3">
          <div className="text-sm font-bold">{t("تقدير الدرجة (اختياري)", "Rating scale (optional)")}</div>
          <p className="text-xs text-foreground/70">{t("أنت تحدد الحدود والأسماء. لا يوجد سلّم جاهز.", "You set the cut-offs and names. There is no built-in scale.")}</p>
          {bands.map((b, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs">{t("من", "From")}</span>
              <Input dir="ltr" className="w-20" inputMode="decimal" aria-label={t("الحد الأدنى", "Minimum")} value={b.min} onChange={(e) => setBands((x) => x.map((y, j) => (j === i ? { ...y, min: e.target.value } : y)))} />
              <Input aria-label={t("اسم التقدير", "Rating name")} value={b.label} onChange={(e) => setBands((x) => x.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} />
              <Button type="button" variant="ghost" size="icon" aria-label={t("حذف", "Remove")} onClick={() => setBands((x) => x.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => setBands((x) => [...x, { min: "", label: "" }])}><Plus className="size-4" />{t("إضافة تقدير", "Add rating")}</Button>
        </div>
      </div>
      <div className="space-y-3 self-start rounded-2xl border border-foreground/15 p-5" aria-live="polite">
        <div className="text-xs font-bold text-foreground/70">{t("النتيجة", "Result")}</div>
        {untouched ? <p className="text-sm">{t("اكتب الأهداف والأوزان لتظهر الدرجة.", "Enter goals and weights to see the score.")}</p> : (
          <>
            <div className="text-5xl font-extrabold tabular-nums" dir="ltr">{res.score === null ? "-" : `${res.score}%`}</div>
            {res.rating && <div className="inline-block rounded-full bg-accent/20 px-3 py-1 text-sm font-bold">{res.rating}</div>}
            <div className="text-sm text-foreground/80">{t("مجموع الأوزان", "Total weight")}: <span dir="ltr" className="font-bold">{res.totalWeight}</span></div>
            {res.issues.map((x) => <p key={x.field} className="text-sm text-amber-700 dark:text-amber-300">{ar ? x.ar : x.en}</p>)}
            {res.score !== null && <Button type="button" size="sm" variant="outline" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>}
            {res.score !== null && <Button type="button" size="sm" variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(summary()); toast.success(t("تم النسخ", "Copied")); } catch { toast.error(t("تعذر النسخ", "Could not copy")); } }}><Copy className="size-4" />{t("نسخ الملخص", "Copy summary")}</Button>}
          </>
        )}
        <p className="text-xs text-foreground/70">{t("الحساب متوسط موزون عادي. حدود التقدير من إدخالك. ما تكتبه لا يُحفظ ولا يُرسل.", "Plain weighted average. Rating cut-offs come from you. Nothing you type is saved or sent.")}</p>
      </div>
    </TwoStepGrid>
  );
}
