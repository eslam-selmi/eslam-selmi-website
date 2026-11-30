import { useMemo, useState } from "react";
import { FileSpreadsheet, Printer, Plus, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { METRICS, AREAS, ROLES, SOURCES, search, compute, unit, type Metric } from "@/lib/toolkit/kpiLibrary";
import { parseNum } from "@/lib/toolkit/kpi";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";
import TwoStepGrid from "./TwoStepGrid";

const srcName = (k: Metric["src"]) => ({ WB: "World Bank", APS: "APS Commission", IBM: "IBM", HS: "HubSpot", ATL: "Atlassian" })[k];
const KEY = "toolkit.t9.v1";
const valid = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

/** Tool 9. The list of chosen metrics is saved on this device only. Entries come from two documents we read; area and role tags are ours. */
const MAX_LIST = 12;
export default function KpiLibrary() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [q, setQ] = useState(""); const [area, setArea] = useState(""); const [role, setRole] = useState("");
  const [vals, setVals] = useState<Record<string, [string, string]>>({});
  const [mine, setMine, clear] = usePersisted<string[]>(KEY, () => [], valid);
  const [busy, setBusy] = useState(false);
  const list = useMemo(() => search(q, area, role), [q, area, role]);
  const chosen = METRICS.filter((m) => mine.includes(m.id));
  const nm = (m: Metric) => (ar ? m.ar : m.en);
  const toggle = (id: string) => setMine((x) => (x.includes(id) ? x.filter((y) => y !== id) : x.length >= MAX_LIST ? x : [...x, id]));
  const head = [t("المؤشر", "Metric"), t("المجال", "Area"), t("التعريف", "Definition"), t("المعادلة", "Formula"), t("المصدر", "Source")];
  const srcNote = [...new Set(chosen.map((m) => m.src))].map((k) => ar ? `\u2066${srcName(k)}\u2069` : SOURCES[k].name).join(ar ? "، " : "; ") + ".";
  const rows = () => chosen.map((m) => [nm(m), AREAS[m.area][ar ? "ar" : "en"], ar ? m.defAr : m.defEn, ar ? m.fAr : m.fEn, srcName(m.src)]);
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook({ company: "" }, [{ name: t("مؤشراتي", "My metrics"), rtl: ar, title: t("قائمة تعريفات المؤشرات", "Metric definitions list"), header: head, rows: rows(), widths: [30, 18, 44, 50, 18] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "metrics-list.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  const sel = "h-10 rounded-md border border-input bg-background px-3 text-sm";
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <TwoStepGrid className="print:block" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("ابحث عن مؤشر بالاسم أو المجال أو الدور، واقرأ تعريفه ومعادلته، وجرّب الحساب بأرقامك، ثم أضفه إلى قائمتك لتصدّرها.", "Search a metric by name, area or role, read its definition and formula, try the calculation with your numbers, then add it to your list and export it.")}</p>
        <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("قائمتك المختارة تُحفظ في هذا المتصفح وهذا الجهاز فقط، ولا تُرسل ولا تظهر على جهاز آخر. الأرقام التي تكتبها في الحاسبة لا تُحفظ.", "Your chosen list is saved in this browser on this device only. It is not sent anywhere and does not appear on another device. The numbers you type into the calculators are not saved.")}</p>
        <div className="flex flex-wrap gap-3">
          <Input className="max-w-xs" placeholder={t("ابحث", "Search")} aria-label={t("ابحث", "Search")} value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={sel} aria-label={t("المجال", "Area")} value={area} onChange={(e) => setArea(e.target.value)}><option value="">{t("كل المجالات", "All areas")}</option>{Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>{ar ? v.ar : v.en}</option>)}</select>
          <select className={sel} aria-label={t("الدور", "Role")} value={role} onChange={(e) => setRole(e.target.value)}><option value="">{t("كل الأدوار", "All roles")}</option>{Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{ar ? v.ar : v.en}</option>)}</select>
        </div>
        <p className="text-sm" aria-live="polite">{t(`المعروض: ${list.length} من ${METRICS.length}`, `Showing ${list.length} of ${METRICS.length}`)}</p>
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((m) => { const v = vals[m.id] ?? ["", ""]; const a = parseNum(v[0]), b = parseNum(v[1]); const r = a !== null && b !== null ? compute(m, a, b) : null; const on = mine.includes(m.id); return (
            <section key={m.id} className="space-y-2 rounded-2xl border border-foreground/15 p-4">
              <div className="flex items-start justify-between gap-2"><h3 className="text-base font-bold">{nm(m)}</h3><span className="shrink-0 rounded-full bg-foreground/10 px-2 py-0.5 text-xs">{AREAS[m.area][ar ? "ar" : "en"]}</span></div>
              <p className="text-sm">{ar ? m.defAr : m.defEn}</p>
              <p className="text-sm"><b>{t("المعادلة: ", "Formula: ")}</b>{ar ? m.fAr : m.fEn}</p>
              <div className="grid grid-cols-2 gap-2">
                {[0, 1].map((k) => (<label key={k} className="text-xs font-semibold">{(ar ? m.inAr : m.inEn)[k]}<Input dir="ltr" inputMode="decimal" value={v[k]} onChange={(e) => setVals((x) => ({ ...x, [m.id]: k === 0 ? [e.target.value, v[1]] : [v[0], e.target.value] }))} /></label>))}
              </div>
              <div className="min-h-6 text-sm font-bold" aria-live="polite">{r !== null ? <>{t("النتيجة: ", "Result: ")}<bdi dir="ltr">{r}{unit(m, ar)}</bdi></> : b === 0 ? <span className="font-normal text-amber-700 dark:text-amber-300">{t("المقام صفر.", "The divisor is zero.")}</span> : null}</div>
              <div className="flex flex-wrap gap-2">
                {m.ex && <Button type="button" variant="outline" size="sm" onClick={() => setVals((x) => ({ ...x, [m.id]: [String(m.ex![0]), String(m.ex![1])] }))}>{t("أرقام مثال المصدر", "Use the source's example numbers")}</Button>}
                <Button type="button" size="sm" variant={on ? "default" : "outline"} aria-pressed={on} disabled={!on && chosen.length >= MAX_LIST} onClick={() => toggle(m.id)}>{on ? <Check className="size-4" /> : <Plus className="size-4" />}{on ? t("في قائمتي", "In my list") : t("أضف إلى قائمتي", "Add to my list")}</Button>
              </div>
              <p className="text-xs text-foreground/60">{t("المصدر: ", "Source: ")}<a className="underline" href={SOURCES[m.src].url} target="_blank" rel="noreferrer">{srcName(m.src)}</a></p>
            </section>); })}
        </div>
        {list.length === 0 && <p className="text-sm">{t("لا نتائج. غيّر البحث أو الفلتر.", "No results. Change the search or filter.")}</p>}
      </div>
      <div className="space-y-4 print:hidden" data-testid="t9-result">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold">{t(`قائمتي: ${chosen.length} (الحد 12)`, `My list: ${chosen.length} (max 12)`)}</span>
          <Button type="button" size="sm" disabled={busy || chosen.length === 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" disabled={chosen.length === 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => clear()}><RotateCcw className="size-4" />{t("مسح قائمتي", "Clear my list")}</Button>
        </div>
        {chosen.length >= MAX_LIST && <p role="status" className="text-sm font-semibold text-amber-800">{t("وصلت إلى الحد (12 مؤشرًا). أزل مؤشرًا من قائمتي لتضيف غيره. لم يُحذف شيء.", "You reached the limit (12 metrics). Remove one from my list to add another. Nothing was deleted.")}</p>}
        <p className="text-xs text-foreground/70">{t("مؤشرات الموارد البشرية والتدريب (ستة عشر) من وثيقتين قرأناهما: دليل البنك الدولي «Essential HR Metrics» وفهرس مفوضية الخدمة العامة الأسترالية «APS HR Metrics Catalogue». مؤشرات المبيعات والخدمة (ثلاثة: رضا العملاء، ونسبة الفوز بالصفقات، والحل من أول تواصل) مأخوذة من صفحات IBM وHubSpot وAtlassian، وهي مقالات شركات وليست معايير رسمية، وتختلف تعريفات هذه المؤشرات بين المنشآت فاكتب تعريفك قبل القياس. هذه تسعة عشر مؤشرًا فقط، وليست مكتبة شاملة. تصنيف المجال والدور وصياغة العربية من وضعنا. لا نعرض مستهدفات أو معايير مرجعية.", "The HR and training metrics (sixteen) come from two documents we read: the World Bank guide Essential HR Metrics and the Australian Public Service Commission's APS HR Metrics Catalogue. The sales and service metrics (three: customer satisfaction, sales win rate and first contact resolution) come from pages by IBM, HubSpot and Atlassian. These are company articles, not official standards, and teams define these metrics differently, so write down your own definition before measuring. This is nineteen metrics, not a complete library. The area and role tags and the Arabic wording are ours. We show no targets or benchmarks.")}</p>
      </div>
      </TwoStepGrid>
      <PrintSheet title={t("قائمة تعريفات المؤشرات", "Metric definitions list")} head={head} rows={rows()} note={t("هذه قائمة تعريفات ومعادلات فقط، دون نتائج محسوبة. المصادر: ", "Definitions and formulas only, no calculated results. Sources: ") + srcNote} />
    </div>
  );
}
