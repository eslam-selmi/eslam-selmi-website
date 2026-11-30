import { useMemo, useState } from "react";
import { RotateCcw, FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { AXES, ckey, evaluateCoverage, type Cov } from "@/lib/toolkit/coverage";
import type { Ans } from "@/lib/toolkit/maturity";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";

const KEY = "toolkit.t6c.v1";
const SAMPLE: Cov = { "analysis:0": "yes", "analysis:1": "partly", "analysis:2": "no", "design:0": "yes", "design:1": "yes", "design:2": "partly", "design:3": "yes", "delivery:0": "yes", "delivery:1": "yes", "delivery:2": "yes", "delivery:3": "partly", "measurement:0": "no", "measurement:1": "no", "measurement:2": "partly" };
const valid = (v: unknown): v is Cov => !!v && typeof v === "object" && !Array.isArray(v) && Object.values(v as object).every((x) => x === "yes" || x === "partly" || x === "no" || x === "");

/** Tool 6, axes view. Device-only persistence. Axis names, items' wording and the scoring are ours; items condense ATD's Talent Development Capability Model definitions. */
export default function CoverageView() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample";
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const [a, setA, clear] = usePersisted<Cov>(KEY, () => ({}), valid, prov !== null);
  const [busy, setBusy] = useState(false);
  const res = useMemo(() => evaluateCoverage(a), [a]);
  const set = (k: string, v: Ans) => { if (prov) setProv("adapted"); setA((x) => ({ ...x, [k]: x[k] === v ? "" : v })); };
  const L: Record<string, string> = { yes: t("نعم", "Yes"), partly: t("جزئيًا", "Partly"), no: t("لا", "No"), "": "-" };
  const an = (id: string) => { const x = AXES.find((y) => y.id === id)!; return ar ? x.ar : x.en; };
  const title = t("تغطية وظيفة التدريب على أربعة محاور", "Training function coverage on four axes");
  const head = [t("المحور", "Axis"), t("البند", "Item"), t("الإجابة", "Answer")];
  const rows = () => AXES.flatMap((x) => x.items.map((it, i) => [ar ? x.ar : x.en, ar ? it.ar : it.en, L[a[ckey(x.id, i)] ?? ""]]));
  const pc = (p: number | null) => (p === null ? t("بلا إجابة", "no answer") : `${p}%`);
  const sum = res.axes.map((x) => `${an(x.id)}: ${pc(x.pct)}`);
  const weak = res.weakest ? t("أقل المحاور تغطية: ", "Lowest coverage axis: ") + an(res.weakest) : "";
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook({ company: "" }, [
        { name: t("الإجابات", "Answers"), rtl: ar, title: title + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark), header: head, rows: rows(), widths: [18, 70, 12] },
        { name: t("الملخص", "Summary"), rtl: ar, title: weak || title, header: [t("المحور", "Axis"), t("نعم", "Yes"), t("جزئيًا", "Partly"), t("لا", "No"), t("بلا إجابة", "Blank"), t("البنود", "Items"), t("التغطية %", "Coverage %")], rows: res.axes.map((x, i) => [an(x.id), x.yes, x.partly, x.no, x.blank, x.total, { formula: `IF(B${4 + i}+C${4 + i}+D${4 + i}=0,"",ROUND((B${4 + i}+C${4 + i}/2)/(B${4 + i}+C${4 + i}+D${4 + i})*100,0))` }]), widths: [18, 8, 10, 8, 12, 10, 14] },
      ]);
      const l = document.createElement("a"); l.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); l.download = "training-coverage.xlsx"; l.click();
    } finally { setBusy(false); }
  };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("أجب عن بنود المحاور الأربعة (التحليل والتصميم والتنفيذ والقياس) بـ نعم أو جزئيًا أو لا بحسب ما تمارسه وظيفة التدريب في منشأتك اليوم. تعرف بعدها أي محور أقل تغطية.", "Answer the items on the four axes (analysis, design, delivery, measurement) with Yes, Partly or No for what your training function does today. You then see which axis is least covered.")}</p>
        <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("بياناتك تُحفظ في هذا المتصفح وهذا الجهاز فقط، ولا تُرسل. هذا العرض منفصل عن مراحل النضج ولا يغيّر نتيجتها.", "Your data is saved in this browser on this device only and is not sent anywhere. This view is separate from the maturity phases and does not change their result.")}</p>
        {AXES.map((x, xi) => (
          <section key={x.id} className="rounded-2xl border border-foreground/15 p-4">
            <h3 className="mb-3 text-base font-bold">{xi + 1}. {ar ? x.ar : x.en} <span className="text-xs font-normal text-foreground/60" dir="ltr">{res.axes[xi].pct === null ? "" : `${res.axes[xi].pct}%`}</span></h3>
            <ul className="space-y-2">{x.items.map((it, i) => { const k = ckey(x.id, i); return (
              <li key={k} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="min-w-0 flex-1">{ar ? it.ar : it.en}</span>
                <span className="flex gap-1" role="group" aria-label={ar ? it.ar : it.en}>{(["yes", "partly", "no"] as const).map((v) => (<Button key={v} type="button" size="sm" variant={a[k] === v ? "default" : "outline"} aria-pressed={a[k] === v} onClick={() => set(k, v)}>{L[v]}</Button>))}</span>
              </li>); })}</ul>
          </section>))}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => { setA(SAMPLE); setProv("sample"); }}>{t("جرّب مثالًا (لا يحفظ)", "Try an example (not saved)")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => { clear(); setProv(null); }}><RotateCcw className="size-4" />{t("مسح بيانات هذا العرض", "Clear this view's data")}</Button>
          <Button type="button" size="sm" disabled={busy || res.answered === 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" disabled={res.answered === 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>
        {prov && <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">{prov === "sample" ? t("هذا مثال تجريبي وليس بياناتك. لا يُحفظ ما دمت لم تعدّله.", "This is sample data, not yours. It is not saved until you edit it.") : t("هذه بيانات معدَّلة من مثال تجريبي وقد يبقى فيها شيء منه. لا تُحفظ حتى تبدأ من جديد.", "This content was adapted from a sample and may still contain parts of it. It is not saved until you start fresh.")}</p>}
        <div className="space-y-2 rounded-2xl border border-foreground/15 p-5" aria-live="polite">
          <div className="text-xs font-bold text-foreground/70">{t("النتيجة", "Result")}</div>
          {res.answered === 0 ? <p className="text-sm">{t("أجب عن بند واحد على الأقل لتظهر النتيجة.", "Answer at least one item to see the result.")}</p> : (<>
            {weak && <p className="text-sm font-bold">{weak}</p>}
            <ul className="text-sm">{res.axes.map((x) => <li key={x.id}>{an(x.id)}: <bdi dir="ltr">{pc(x.pct)}</bdi>{x.blank > 0 && x.pct !== null ? ` (${t("بلا إجابة", "unanswered")} ${x.blank})` : ""}</li>)}</ul>
          </>)}
          <p className="text-xs text-foreground/70">{t("أسماء المحاور الأربعة وصياغة البنود والدرجة من وضعنا. البنود مختصرة من تعريفات نموذج القدرات في التطوير المهني الصادر عن ATD (الإصدار نوفمبر 2024) تحت «التصميم التعليمي» و«تنفيذ التدريب والتيسير» و«تقييم الأثر»، وقرأنا نص الوثيقة. الوثيقة نموذج قدرات للعاملين في التطوير المهني وليست أداة تدقيق لوظيفة التدريب، ولا تنشر محاور أو درجات. الدرجة: نعم نقطة وجزئيًا نصف نقطة ولا صفر، على البنود المجاب عنها فقط. هذه أداة تأمل ذاتي غير معتمدة علميًا.", "The four axis names, the item wording and the score are ours. The items condense the definitions in ATD's Talent Development Capability Model (November 2024 edition) under Instructional Design, Training Delivery and Facilitation, and Evaluating Impact, whose text we read. That document is a capability model for talent development professionals, not an audit tool for a training function, and it publishes no axes or scores. Score: Yes is one point, Partly half, No zero, over answered items only. This is a self-reflection aid, not a validated instrument.")}</p>
        </div>
      </div>
      <PrintSheet title={title} head={head} rows={rows()} sample={sample} adapted={prov === "adapted"} extra={[weak, ...sum].filter(Boolean)} />
    </div>
  );
}
