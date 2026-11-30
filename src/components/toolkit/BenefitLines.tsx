import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { MAX_BENEFIT_LINES, sumBenefitLines, type BenefitLine } from "@/lib/toolkit/roiAnalysis";

/** Optional helper for the t14 benefit field: type the monetary value of each kind of improvement and copy the total into the field. It changes nothing until the button is pressed. Lines are not saved and are not exported. */
export default function BenefitLines({ onUse }: { onUse: (total: string) => void }) {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [lines, setLines] = useState<BenefitLine[]>([{ label: "", amount: "" }, { label: "", amount: "" }]);
  const s = sumBenefitLines(lines);
  const set = (i: number, k: keyof BenefitLine, v: string) => setLines((x) => x.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  return (
    <details className="rounded-xl border border-foreground/10 p-3 text-sm" data-testid="benefit-lines">
      <summary className="cursor-pointer font-bold">{t("ابنِ القيمة من عدة بنود (اختياري)", "Build the value from several lines (optional)")}</summary>
      <p className="mt-2 text-xs text-foreground/60">{t("اكتب قيمة كل نوع من التحسن (مثل وقت موفَّر أو أخطاء أقل). لا يتغير الحقل أعلاه إلا حين تضغط الزر. البنود لا تُحفظ ولا تدخل في Excel أو الطباعة.", "Enter the value of each kind of improvement (for example time saved or fewer errors). The field above changes only when you press the button. The lines are not saved and are not in the Excel or print output.")}</p>
      <div className="mt-2 space-y-2">
        {lines.map((l, i) => (
          <div key={i} className="flex gap-2">
            <Input aria-label={t(`وصف البند ${i + 1}`, `Line ${i + 1} label`)} className="min-w-0 flex-1" value={l.label} maxLength={80} onChange={(e) => set(i, "label", e.target.value)} />
            <Input aria-label={t(`قيمة البند ${i + 1}`, `Line ${i + 1} amount`)} dir="ltr" inputMode="decimal" className="w-28" value={l.amount} onChange={(e) => set(i, "amount", e.target.value)} />
            <Button type="button" variant="ghost" size="icon" aria-label={t("حذف البند", "Remove line")} disabled={lines.length <= 1} onClick={() => setLines((x) => x.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
          </div>))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" disabled={lines.length >= MAX_BENEFIT_LINES} onClick={() => setLines((x) => [...x, { label: "", amount: "" }])}><Plus className="size-4" />{t("بند", "Line")}</Button>
        <span data-testid="benefit-total" className="font-bold">{t("المجموع: ", "Total: ")}<bdi dir="ltr">{s.total === null ? "-" : s.total.toLocaleString(ar ? "ar-SA-u-nu-latn" : "en-US", { maximumFractionDigits: 2 })}</bdi></span>
        <Button type="button" size="sm" disabled={s.total === null || s.invalid > 0} onClick={() => onUse(String(s.total))}>{t("استخدم المجموع كقيمة التحسن", "Use the total as the improvement value")}</Button>
      </div>
      {s.invalid > 0 && <p role="status" className="mt-2 text-xs text-amber-700 dark:text-amber-400">{t(`${s.invalid} بند بقيمة غير صالحة (رقم غير سالب مطلوب) لم يُحتسب. صحّحه لتفعيل الزر.`, `${s.invalid} line(s) have an invalid amount (a non-negative number is needed) and are left out. Fix them to enable the button.`)}</p>}
    </details>
  );
}
