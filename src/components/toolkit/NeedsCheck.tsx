import { useMemo, useState } from "react";
import { Plus, Trash2, RotateCcw, FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { rank, planLines, blankNeed, MAX_NEEDS, WHEN_LABEL, type Need } from "@/lib/toolkit/needsCheck";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";
import ProvBanner from "./ProvBanner";
import TwoStepGrid from "./TwoStepGrid";

const KEY = "toolkit.t5.v1";
const blank = (): Need => ({ rows: [blankNeed(), blankNeed(), blankNeed()], evalMethod: "", evalWhen: "", evalCriteria: "" });
const SAMPLE: { ar: Need; en: Need } = {
  ar: { rows: [{ name: "تحليل البيانات", cur: "1", tgt: "3", why: "أحتاجه لإعداد تقارير الأداء الشهرية.", train: "دورة إلكترونية في الجداول المحورية", when: "short" }, { name: "التواصل مع أصحاب المصلحة", cur: "2", tgt: "3", why: "لأقدّم نتائج الفريق للإدارة بوضوح.", train: "ورشة عرض النتائج", when: "medium" }, { name: "إدارة الوقت", cur: "3", tgt: "3", why: "", train: "", when: "" }], evalMethod: "مراجعة مع المدير وملاحظات الفريق", evalWhen: "بعد 3 أشهر من انتهاء التدريب", evalCriteria: "تقرير شهري يُسلَّم في موعده بالتحليل المطلوب (مثال)" },
  en: { rows: [{ name: "Data analysis", cur: "1", tgt: "3", why: "I need it for the monthly performance reports.", train: "Online course on pivot tables", when: "short" }, { name: "Stakeholder communication", cur: "2", tgt: "3", why: "To present team results to management clearly.", train: "Workshop on presenting results", when: "medium" }, { name: "Time management", cur: "3", tgt: "3", why: "", train: "", when: "" }], evalMethod: "Review with my manager and team feedback", evalWhen: "3 months after the training ends", evalCriteria: "Monthly report delivered on time with the required analysis (sample)" },
};
const valid = (v: unknown): v is Need => !!v && typeof v === "object" && Array.isArray((v as Need).rows) && typeof (v as Need).evalMethod === "string" && typeof (v as Need).evalWhen === "string" && typeof (v as Need).evalCriteria === "string" && (v as Need).rows.every((r) => r && ["name", "cur", "tgt", "why", "train", "when"].every((k) => typeof (r as unknown as Record<string, unknown>)[k] === "string"));

/** Tool 5. Device-only persistence. Structure follows the UCC individual training needs analysis; the 0 to 4 scale and ordering by gap are ours. */
export default function NeedsCheck() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample";
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const [n, setN, clear] = usePersisted<Need>(KEY, blank, valid, prov !== null);
  const [busy, setBusy] = useState(false); const [copied, setCopied] = useState(false);
  const res = useMemo(() => rank(n.rows), [n.rows]);
  const edit = (f: (x: Need) => Need) => { if (prov) setProv("adapted"); setN(f); };
  const setR = (i: number, patch: Partial<Need["rows"][0]>) => edit((x) => ({ ...x, rows: x.rows.map((r, j) => (j === i ? { ...r, ...patch } : r)) }));
  const wl = (w: string) => (w ? WHEN_LABEL[w as keyof typeof WHEN_LABEL][ar ? "ar" : "en"] : "-");
  const touched = n.rows.some((r) => r.name.trim());
  const title = t("تشخيص احتياج فردي", "Personal needs check");
  const gapTxt = (g: number) => (g > 0 ? String(g) : "0");
  const head = [t("الأولوية", "Priority"), t("الكفاءة", "Competency"), t("الحالي", "Current"), t("المستهدف", "Target"), t("الفجوة", "Gap"), t("سبب التدريب", "Why"), t("نشاط التدريب", "Training"), t("الموعد", "Timeline")];
  const body = () => res.ranked.map((r, i) => [r.gap > 0 ? String(i + 1) : t("لا حاجة", "none"), r.name, r.cur, r.tgt, gapTxt(r.gap), r.why || "-", r.train || "-", wl(r.when)]);
  const evalLines = [n.evalMethod && `${t("طريقة التقييم", "Evaluation method")}: ${n.evalMethod}`, n.evalWhen && `${t("موعد التقييم", "Evaluation timing")}: ${n.evalWhen}`, n.evalCriteria && `${t("معيار النجاح", "Criteria for success")}: ${n.evalCriteria}`].filter(Boolean) as string[];
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const rows = res.ranked.map((r, i) => [r.gap > 0 ? i + 1 : t("لا حاجة", "none"), r.name, Number(r.cur), Number(r.tgt), { formula: `MAX(0,D${4 + i}-C${4 + i})` }, r.why, r.train, wl(r.when)] as (string | number | { formula: string })[]);
      const buf = await buildWorkbook({ company: "" }, [{ name: t("الاحتياج", "Needs"), rtl: ar, title: title + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark), header: head, rows: [...rows, ...evalLines.map((l) => [l] as (string | number | { formula: string })[])], widths: [10, 26, 10, 12, 10, 36, 32, 26] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "personal-needs-check.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <TwoStepGrid className="print:block" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("أضف الكفاءات التي تهمك في عملك. قيّم مستواك الحالي والمستهدف من 0 إلى 4 (0 لا مهارة، 4 خبير)، ثم اكتب سبب التدريب ونشاطه وموعده. ترى الكفاءات مرتبة بحسب الفجوة.", "Add the competencies that matter in your work. Rate your current and target level from 0 to 4 (0 none, 4 expert), then write why, the training activity and when. You get them ordered by gap.")}</p>
        <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("بياناتك تُحفظ في هذا المتصفح وهذا الجهاز فقط، ولا تُرسل ولا تظهر على جهاز آخر. إن مسحت بيانات المتصفح تضيع.", "Your data is saved in this browser on this device only. It is not sent anywhere and does not appear on another device. Clearing browser data removes it.")}</p>
        {n.rows.map((r, i) => (
          <section key={i} className="space-y-2 rounded-2xl border border-foreground/15 p-3">
            <div className="grid gap-2 sm:grid-cols-[1fr_90px_90px_auto]">
              <label className="text-xs font-semibold">{t("الكفاءة", "Competency")}<Input value={r.name} onChange={(e) => setR(i, { name: e.target.value })} /></label>
              <label className="text-xs font-semibold">{t("الحالي (0-4)", "Current (0-4)")}<Input dir="ltr" inputMode="numeric" maxLength={1} value={r.cur} onChange={(e) => setR(i, { cur: e.target.value })} /></label>
              <label className="text-xs font-semibold">{t("المستهدف (0-4)", "Target (0-4)")}<Input dir="ltr" inputMode="numeric" maxLength={1} value={r.tgt} onChange={(e) => setR(i, { tgt: e.target.value })} /></label>
              <Button type="button" variant="ghost" size="icon" className="self-end" aria-label={t("حذف", "Remove")} onClick={() => edit((x) => ({ ...x, rows: x.rows.length > 1 ? x.rows.filter((_, j) => j !== i) : x.rows }))}><Trash2 className="size-4" /></Button>
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              <label className="text-xs font-semibold">{t("لماذا تحتاجه؟", "Why do you need it?")}<Input value={r.why} onChange={(e) => setR(i, { why: e.target.value })} /></label>
              <label className="text-xs font-semibold">{t("نشاط التدريب", "Training activity")}<Input value={r.train} onChange={(e) => setR(i, { train: e.target.value })} /></label>
              <label className="text-xs font-semibold">{t("الموعد", "Timeline")}<select className="mt-1 block h-10 w-full rounded-md border border-input bg-background px-2 text-sm" value={r.when} onChange={(e) => setR(i, { when: e.target.value as typeof r.when })}><option value="">-</option>{(["short", "medium", "long"] as const).map((w) => <option key={w} value={w}>{wl(w)}</option>)}</select></label>
            </div>
          </section>))}
        <div className="grid gap-2 md:grid-cols-3">
          <label className="text-xs font-semibold">{t("كيف ستقيّم التقدم؟", "How will you evaluate?")}<Input value={n.evalMethod} onChange={(e) => edit((x) => ({ ...x, evalMethod: e.target.value }))} /></label>
          <label className="text-xs font-semibold">{t("متى؟", "When?")}<Input value={n.evalWhen} onChange={(e) => edit((x) => ({ ...x, evalWhen: e.target.value }))} /></label>
          <label className="text-xs font-semibold">{t("معيار النجاح", "Criteria for success")}<Input value={n.evalCriteria} onChange={(e) => edit((x) => ({ ...x, evalCriteria: e.target.value }))} /></label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={n.rows.length >= MAX_NEEDS} onClick={() => edit((x) => ({ ...x, rows: [...x.rows, blankNeed()] }))}><Plus className="size-4" />{t("كفاءة", "Competency")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => { setN(ar ? SAMPLE.ar : SAMPLE.en); setProv("sample"); }}>{t("جرّب مثالًا (لا يحفظ)", "Try an example (not saved)")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => { clear(); setProv(null); }}><RotateCcw className="size-4" />{t("مسح كل بياناتي", "Clear all my data")}</Button>
        </div>
      </div>
      <div className="space-y-4 print:hidden" data-testid="t5-result">
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" disabled={busy || res.ranked.length === 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" disabled={res.ranked.length === 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>
        <div className="space-y-2 rounded-2xl border border-foreground/15 p-5" aria-live="polite">
          <div className="text-xs font-bold text-foreground/70">{t("الأولويات", "Priorities")}</div>
          {!touched ? <p className="text-sm">{t("اكتب كفاءة وقيّمها لتظهر الأولويات.", "Enter and rate a competency to see priorities.")}</p> : (<>
            <p className="text-sm font-bold">{t(`تحت المستهدف: ${res.belowTarget} من ${res.ranked.length}`, `Below target: ${res.belowTarget} of ${res.ranked.length}`)}</p>
            <ol className="list-decimal space-y-1 ps-5 text-sm">{res.ranked.filter((r) => r.gap > 0).map((r) => <li key={r.name}>{r.name}: {t("من", "from")} <bdi dir="ltr">{r.cur}</bdi> {t("إلى", "to")} <bdi dir="ltr">{r.tgt}</bdi>, {t("الفجوة", "gap")} <bdi dir="ltr">{gapTxt(r.gap)}</bdi></li>)}</ol>
            {res.ranked.some((r) => r.gap <= 0) && <p className="text-sm text-foreground/80">{t("عند المستهدف أو فوقه (لا حاجة لتدريب الآن): ", "At or above target (no training need now): ")}{res.ranked.filter((r) => r.gap <= 0).map((r) => r.name).join(t("، ", ", "))}</p>}
            {res.belowTarget > 0 && <div className="flex flex-wrap gap-2 pt-1 print:hidden" data-testid="needs-next"><Button type="button" variant="outline" size="sm" onClick={async () => { try { await navigator.clipboard.writeText(planLines(res.ranked, ar ? "ar" : "en").join("\n")); setCopied(true); } catch { setCopied(false); } }}>{t("انسخ الأولويات لخطة التطوير", "Copy the priorities for a development plan")}</Button><Button asChild variant="outline" size="sm"><a href="/toolkit/individual-development-plan" target="_blank" rel="noopener">{t("افتح خطة التطوير الفردي", "Open the individual development plan")}</a></Button></div>}
            {copied && <p role="status" className="text-xs font-bold">{t("نُسخ. تُفتح أداة الخطة في تبويب جديد فتبقى بياناتك هنا؛ الصق فيها، فلا يُنقل شيء تلقائيًا.", "Copied. The plan tool opens in a new tab so your entries stay here; paste into it, nothing is passed automatically.")}</p>}
            {res.skipped.length > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">{t("لم تُرتَّب لأن مستواها ليس رقمًا من 0 إلى 4: ", "Not ranked because a level is not a number from 0 to 4: ")}{res.skipped.join(t("، ", ", "))}</p>}
          </>)}
          <p className="text-xs text-foreground/70">{t("هيكل الخطوات (التقييم الذاتي، تحديد الكفاءات التي تحتاج تطويرًا، تفصيل التدريب، المواعيد القصيرة والمتوسطة والطويلة، ثم طريقة التقييم ومعيار النجاح) مأخوذ من نموذج تحليل الاحتياج التدريبي الفردي لجامعة كورك (UCC) ضمن مشروع CARDEA. مقياس 0 إلى 4 وترتيب الأولويات بحسب الفجوة من وضعنا. الأرقام تقديرك أنت وليست اختبارًا.", "The steps (self-assessment, pick the competencies to develop, detail the training, short, medium and long timelines, then evaluation method and criteria for success) follow the individual training needs analysis form from University College Cork (UCC), CARDEA project. The 0 to 4 scale and the ordering by gap are our own. The numbers are your own judgement, not a test.")}</p>
        </div>
      </div>
      </TwoStepGrid>
      <PrintSheet title={title} head={head} rows={body()} sample={sample} adapted={prov === "adapted"} extra={evalLines} />
    </div>
  );
}
