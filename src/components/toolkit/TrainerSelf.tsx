import { useMemo, useState } from "react";
import { RotateCcw, FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { AREAS, SCALE, akey, evaluateSelf, type Ratings } from "@/lib/toolkit/trainerSelf";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";

const KEY = "toolkit.t34.v1";
const SAMPLE: Ratings = { "analysis:0": 3, "analysis:1": 3, "analysis:2": 2, "design:0": 3, "design:1": 3, "design:2": 4, "design:3": 3, "delivery:0": 4, "delivery:1": 3, "delivery:2": 3, "delivery:3": 4, "measurement:0": 1, "measurement:1": 2, "measurement:2": 2, "measurement:3": 1 };
const valid = (v: unknown): v is Ratings => !!v && typeof v === "object" && !Array.isArray(v) && Object.values(v as object).every((x) => typeof x === "number" && x >= 1 && x <= 4);

/** Tool 34. Device-only persistence. Items condense ATD's Talent Development Capability Model definitions; area names, the 1 to 4 scale and the priority rule are ours. */
export default function TrainerSelf() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample";
  const [r, setR, clear] = usePersisted<Ratings>(KEY, () => ({}), valid, prov !== null);
  const [busy, setBusy] = useState(false);
  const res = useMemo(() => evaluateSelf(r), [r]);
  const set = (k: string, v: number) => { if (prov) setProv("adapted"); setR((x) => { const n = { ...x }; if (n[k] === v) delete n[k]; else n[k] = v; return n; }); };
  const sc = (v: number | undefined) => { const s = SCALE.find((x) => x.v === v); return s ? `${s.v} ${ar ? s.ar : s.en}` : "-"; };
  const an = (id: string) => { const x = AREAS.find((y) => y.id === id)!; return ar ? x.ar : x.en; };
  const mark = prov === "sample" ? t(" (مثال تجريبي)", " (sample data)") : prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const title = t("تقييم مهارات المدرب الذاتي", "Trainer skills self-assessment");
  const head = [t("المحور", "Area"), t("البند", "Item"), t("التقييم", "Rating")];
  const rows = () => AREAS.flatMap((x) => x.items.map((it, i) => [ar ? x.ar : x.en, ar ? it.ar : it.en, sc(r[akey(x.id, i)])]));
  const avg = (v: number | null) => (v === null ? t("بلا تقييم", "not rated") : String(v));
  const low = res.lowest ? t("أقل المحاور متوسطًا: ", "Lowest average area: ") + an(res.lowest) : "";
  const sum = res.areas.map((x) => `${an(x.id)}: ${avg(x.avg)}`);
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook({ company: "" }, [
        { name: t("التقييم", "Ratings"), rtl: ar, title: title + mark, header: head, rows: rows(), widths: [18, 70, 28] },
        { name: t("الملخص", "Summary"), rtl: ar, title: low || title, header: [t("المحور", "Area"), t("البنود المقيَّمة", "Items rated"), t("البنود", "Items"), t("المتوسط", "Average")], rows: res.areas.map((x) => [an(x.id), x.rated, x.total, x.avg ?? ""]), widths: [18, 16, 10, 12] },
      ]);
      const l = document.createElement("a"); l.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); l.download = "trainer-self-assessment.xlsx"; l.click();
    } finally { setBusy(false); }
  };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("قيّم نفسك في كل بند من 1 إلى 4 في محاور التحليل والتصميم والتنفيذ والتيسير والقياس. تعرف بعدها أي محور أقل متوسطًا وأي البنود تحتاج تطويرًا.", "Rate yourself from 1 to 4 on each item in the analysis, design, delivery and facilitation, and measurement areas. You then see which area has the lowest average and which items need development.")}</p>
        <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("تقييمك يُحفظ في هذا المتصفح وهذا الجهاز فقط، ولا يُرسل. التقييم الذاتي رأيك أنت وليس شهادة ولا اختبارًا.", "Your ratings are saved in this browser on this device only and are not sent anywhere. A self-assessment is your own opinion, not a certificate or a test.")}</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-foreground/70">{SCALE.map((s) => <li key={s.v}><bdi dir="ltr">{s.v}</bdi> {ar ? s.ar : s.en}</li>)}</ul>
        {AREAS.map((x, xi) => (
          <section key={x.id} className="rounded-2xl border border-foreground/15 p-4">
            <h3 className="mb-3 text-base font-bold">{xi + 1}. {ar ? x.ar : x.en} <span className="text-xs font-normal text-foreground/60" dir="ltr">{res.areas[xi].avg === null ? "" : res.areas[xi].avg}</span></h3>
            <ul className="space-y-2">{x.items.map((it, i) => { const k = akey(x.id, i); return (
              <li key={k} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="min-w-0 flex-1">{ar ? it.ar : it.en}</span>
                <span className="flex gap-1" role="group" aria-label={ar ? it.ar : it.en}>{SCALE.map((s) => (<Button key={s.v} type="button" size="sm" title={ar ? s.ar : s.en} variant={r[k] === s.v ? "default" : "outline"} aria-pressed={r[k] === s.v} onClick={() => set(k, s.v)}><bdi dir="ltr">{s.v}</bdi></Button>))}</span>
              </li>); })}</ul>
          </section>))}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => { setR(SAMPLE); setProv("sample"); }}>{t("جرّب مثالًا (لا يحفظ)", "Try an example (not saved)")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => { clear(); setProv(null); }}><RotateCcw className="size-4" />{t("مسح بياناتي", "Clear my data")}</Button>
          <Button type="button" size="sm" disabled={busy || res.rated === 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" disabled={res.rated === 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>
        {prov && <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">{prov === "sample" ? t("هذا مثال تجريبي وليس بياناتك. لا يُحفظ.", "This is sample data, not yours. It is not saved.") : t("هذه إجابات معدَّلة من مثال تجريبي وقد يبقى فيها شيء منه. لا تُحفظ حتى تبدأ من جديد.", "These answers were adapted from a sample and may still contain parts of it. They are not saved until you start fresh.")}</p>}
        <div className="space-y-2 rounded-2xl border border-foreground/15 p-5" aria-live="polite">
          <div className="text-xs font-bold text-foreground/70">{t("النتيجة", "Result")}</div>
          {res.rated === 0 ? <p className="text-sm">{t("قيّم بندًا واحدًا على الأقل لتظهر النتيجة.", "Rate at least one item to see the result.")}</p> : (<>
            {low && <p className="text-sm font-bold">{low}</p>}
            <ul className="text-sm">{res.areas.map((x) => <li key={x.id}>{an(x.id)}: <bdi dir="ltr">{avg(x.avg)}</bdi>{x.rated < x.total && x.avg !== null ? ` (${t("مقيَّم", "rated")} ${x.rated}/${x.total})` : ""}</li>)}</ul>
            {res.priorities.length > 0 && (<div className="text-sm"><b>{t("بنود للتطوير (تقييمها 1 أو 2):", "Items to develop (rated 1 or 2):")}</b><ul className="list-disc ps-5">{res.priorities.map((p) => <li key={`${p.area}${p.index}`}>{ar ? p.it.ar : p.it.en} ({an(p.area)}، <bdi dir="ltr">{p.v}</bdi>)</li>)}</ul></div>)}
          </>)}
          <p className="text-xs text-foreground/70">{t("صياغة البنود مختصرة من تعريفات نموذج القدرات في التطوير المهني الصادر عن ATD (نوفمبر 2024) تحت «التصميم التعليمي» و«تنفيذ التدريب والتيسير» و«تقييم الأثر»، وقرأنا نص الوثيقة. أسماء المحاور الأربعة وسلّم التقييم من 1 إلى 4 وقاعدة البنود ذات الأولوية (التقييم 1 أو 2) من وضعنا، فالوثيقة لا تنشر سلّم تقييم. الأداة لا تمنح رخصة ولا تقيس كفاءتك فعليًا.", "The item wording condenses the definitions in ATD's Talent Development Capability Model (November 2024) under Instructional Design, Training Delivery and Facilitation, and Evaluating Impact, whose text we read. The four area names, the 1 to 4 scale and the rule for priority items (rated 1 or 2) are ours: the document publishes no rating scale. The tool grants no licence and does not measure your actual competence.")}</p>
        </div>
      </div>
      <PrintSheet title={title + mark} head={head} rows={rows()} sample={sample} extra={[low, ...sum].filter(Boolean)} />
    </div>
  );
}
