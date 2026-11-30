import PrintSheet from "./PrintSheet";
import { useEffect, useState } from "react";
import { FileSpreadsheet, Plus, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { DEFAULT_AMBER, FIELD_MAX, KEY, MAX_KPIS, overLimits, TRACKER_SAMPLE, cleanEntries, newKpi, parseSaved, serialize, summarize, type Status, type Trend, type Tracked } from "@/lib/toolkit/tracker";
import ProvBanner from "./ProvBanner";

const uid = () => Math.random().toString(36).slice(2, 9);
const COLOR: Record<Status, string> = { green: "bg-emerald-600", amber: "bg-amber-500", red: "bg-red-600", unknown: "bg-foreground/40" };

function Spark({ k }: { k: Tracked }) {
  const e = cleanEntries(k); const tg = Number(k.target.replace(",", "."));
  if (e.length < 2) return null;
  const vals = e.map((x) => x.value).concat(Number.isFinite(tg) && k.target.trim() ? [tg] : []);
  const lo = Math.min(...vals), hi = Math.max(...vals), span = hi - lo || 1, W = 240, H = 70;
  const x = (i: number) => 8 + (i * (W - 16)) / (e.length - 1), y = (v: number) => H - 8 - ((v - lo) / span) * (H - 16);
  return (
    <div dir="ltr"><svg viewBox={`0 0 ${W} ${H}`} className="h-20 w-full max-w-xs" role="img" aria-label={`${k.name}: ${e.map((p) => `${p.month} ${p.value}`).join(", ")}`}>
      {Number.isFinite(tg) && k.target.trim() && <line x1="0" x2={W} y1={y(tg)} y2={y(tg)} stroke="currentColor" strokeDasharray="4 3" opacity="0.5" />}
      <polyline fill="none" stroke="currentColor" strokeWidth="2" points={e.map((p, i) => `${x(i)},${y(p.value)}`).join(" ")} />
      {e.map((p, i) => <circle key={p.month} cx={x(i)} cy={y(p.value)} r="3" fill="currentColor" />)}
    </svg></div>
  );
}

/** Tool 12. Monthly values per indicator, achievement against target, red/amber/green and trend. Data stays in this browser only. */
export default function KpiTracker() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [kpis, setKpis] = useState<Tracked[]>([]); const [amber, setAmber] = useState(DEFAULT_AMBER); const [ready, setReady] = useState(false); const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [busy, setBusy] = useState(false);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  useEffect(() => { try { const s = parseSaved(localStorage.getItem(KEY)); setKpis(s.kpis.length ? s.kpis : [newKpi(uid())]); setAmber(s.amber); } catch { setKpis([newKpi(uid())]); } setReady(true); }, []);
  useEffect(() => { if (!ready || sample || overLimits(kpis).length > 0) return; try { localStorage.setItem(KEY, serialize(kpis, amber)); } catch { /* storage blocked: tool still works for this visit */ } }, [kpis, amber, ready, sample]);
  const edit = (f: (x: Tracked[]) => Tracked[]) => { if (prov) setProv("adapted"); setKpis(f); };
  const setK = (id: string, p: Partial<Tracked>) => edit((x) => x.map((k) => (k.id === id ? { ...k, ...p } : k)));
  const setE = (id: string, i: number, f: "month" | "value", v: string) => edit((x) => x.map((k) => (k.id === id ? { ...k, entries: k.entries.map((e, j) => (j === i ? { ...e, [f]: v } : e)) } : k)));
  const bad = overLimits(kpis); const fieldName = (f: string) => ({ name: t("اسم المؤشر", "Indicator name"), unit: t("الوحدة", "Unit"), baseline: t("خط الأساس", "Baseline"), target: t("المستهدف", "Target"), month: t("الشهر", "Month"), value: t("القيمة", "Value"), entries: t("عدد الأشهر", "Month rows") })[f];
  const flag = (v: string) => (v.length > FIELD_MAX ? "border-destructive ring-1 ring-destructive" : "");
  const sums = kpis.map((k) => ({ k, s: summarize(k, amber) })); const any = sums.some(({ k }) => k.name.trim() || k.entries.some((e) => e.value.trim()));
  const sLabel = (s: Status) => ({ green: t("أخضر: على المستهدف", "Green: on target"), amber: t("أصفر: قريب من المستهدف", "Amber: close to target"), red: t("أحمر: بعيد عن المستهدف", "Red: far from target"), unknown: t("لا نتيجة: أكمل المستهدف والقيم", "No result: complete target and values") })[s];
  const tLabel = (x: Trend) => ({ better: t("يتحسن", "Improving"), worse: t("يتراجع", "Getting worse"), flat: t("ثابت", "Flat"), none: t("يحتاج قيمتين", "Needs two values") })[x];
  const rows = () => sums.filter(({ k }) => k.name.trim()).map(({ k, s }) => [k.name, k.unit, k.direction === "higher" ? t("الأعلى أفضل", "Higher is better") : t("الأقل أفضل", "Lower is better"), k.baseline, k.target, s.latest ? `${s.latest.month}: ${s.latest.value}` : "", s.ach === null ? "" : `${s.ach}%`, sLabel(s.status), tLabel(s.trend)]);
  const head = [t("المؤشر", "Indicator"), t("الوحدة", "Unit"), t("الاتجاه", "Direction"), t("خط الأساس", "Baseline"), t("المستهدف", "Target"), t("آخر قيمة", "Latest value"), t("نسبة التحقق", "Achievement"), t("الحالة", "Status"), t("الاتجاه العام", "Trend")];
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const title = t("متابعة المؤشرات", "KPI tracker") + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark); const all = sums.filter(({ k }) => k.name.trim()).flatMap(({ k }) => cleanEntries(k).map((e) => [k.name, e.month, e.value])); const buf = await buildWorkbook({ company: "" }, [{ name: t("الملخص", "Summary"), rtl: ar, title, header: head, rows: rows(), widths: [30, 10, 16, 12, 12, 18, 14, 30, 16] }, { name: t("القيم الشهرية", "Monthly values"), rtl: ar, title, header: [t("المؤشر", "Indicator"), t("الشهر", "Month"), t("القيمة", "Value")], rows: all, widths: [30, 12, 12] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "kpi-tracker.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <div className="space-y-6" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <p className="print:hidden max-w-3xl text-sm text-foreground/80">{t("أضف مؤشراتك وسجّل قيمة كل شهر. تظهر نسبة التحقق مقابل المستهدف، والحالة بالألوان، واتجاه آخر قيمتين.", "Add your indicators and log a value each month. You get achievement against target, a colour status, and the direction of the last two values.")}</p>
      <p className="print:hidden max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("بياناتك تُحفظ في هذا المتصفح وهذا الجهاز فقط، ولا تُرسل ولا تظهر على جهاز آخر. إن مسحت بيانات المتصفح تضيع.", "Your data is saved in this browser on this device only. It is not sent anywhere and does not appear on another device. Clearing browser data removes it.")}</p>
      <label className="print:hidden block max-w-xs text-sm font-semibold">{t("الأصفر عند: ضمن كم % من المستهدف", "Amber when within this % of target")}<Input dir="ltr" inputMode="numeric" value={String(amber)} onChange={(e) => { if (prov) setProv("adapted"); const v = Number(e.target.value.replace(/[^0-9.]/g, "")); setAmber(Number.isFinite(v) ? Math.min(100, v) : DEFAULT_AMBER); }} /></label>
      <p className="print:hidden max-w-3xl text-xs text-foreground/70">{t("القيمة الافتراضية 10 مأخوذة من اقتراح مدونة ClearPoint Strategy «ابدأ بالأصفر عند 10% من المستهدف ثم عدّل». هذا اقتراح من شركة برمجيات وليس معيارًا. غيّره حسب مؤشرك.", "The default of 10 comes from a ClearPoint Strategy blog suggestion: start amber at within 10% of target, then adjust. That is a software vendor's suggestion, not a standard. Change it to fit your indicator.")}</p>
      <p className="print:hidden max-w-3xl text-xs text-foreground/70">{t("الحدود: 200 حرفًا لكل حقل نصي، و120 شهرًا لكل مؤشر، و10 مؤشرات.", "Limits: 200 characters per text field, 120 months per indicator, 10 indicators.")}</p>
      {bad.length > 0 && <div role="alert" className="print:hidden max-w-3xl rounded-lg border border-destructive p-3 text-sm text-destructive"><p className="font-bold">{t("مسودتك لم تُحفظ ولا يمكن تصديرها بعد. لم يُقطع شيء من نصك، وآخر نسخة صالحة محفوظة على هذا الجهاز بقيت كما هي. إن أعدت تحميل الصفحة قبل التصحيح فستضيع هذه المسودة وتعود النسخة الصالحة.", "Your draft is not saved and cannot be exported yet. Nothing you typed was cut, and the last valid copy saved on this device is unchanged. If you reload the page before fixing it, this draft is lost and the last valid copy comes back.")}</p><ul className="mt-1 list-disc ps-5">{bad.map((o, i) => <li key={i}>{t(`المؤشر ${o.kpi}، ${fieldName(o.field)}: ${o.n} ${o.field === "entries" ? "صفًا" : "حرفًا"} والحد ${o.field === "entries" ? 120 : 200}.`, `Indicator ${o.kpi}, ${fieldName(o.field)}: ${o.n} ${o.field === "entries" ? "rows" : "characters"}, limit ${o.field === "entries" ? 120 : 200}.`)}</li>)}</ul></div>}
      <div className="space-y-5 print:hidden">
        {kpis.map((k) => { const s = summarize(k, amber); return (
          <section key={k.id} className="rounded-2xl border border-foreground/15 p-4">
            <div className="grid gap-2 sm:grid-cols-6">
              <label className="text-xs font-semibold sm:col-span-3">{t("اسم المؤشر", "Indicator name")}<Input className={flag(k.name)} aria-invalid={k.name.length > FIELD_MAX} value={k.name} onChange={(e) => setK(k.id, { name: e.target.value })} /></label>
              <label className="text-xs font-semibold">{t("الوحدة", "Unit")}<Input className={flag(k.unit)} aria-invalid={k.unit.length > FIELD_MAX} value={k.unit} onChange={(e) => setK(k.id, { unit: e.target.value })} /></label>
              <label className="text-xs font-semibold sm:col-span-2">{t("الاتجاه", "Direction")}<select className="mt-1 h-10 w-full rounded-md border border-input bg-background px-2 text-sm" value={k.direction} onChange={(e) => setK(k.id, { direction: e.target.value as "higher" | "lower" })}><option value="higher">{t("الأعلى أفضل", "Higher is better")}</option><option value="lower">{t("الأقل أفضل", "Lower is better")}</option></select></label>
              <label className="text-xs font-semibold sm:col-span-3">{t("خط الأساس (اختياري)", "Baseline (optional)")}<Input dir="ltr" inputMode="decimal" className={flag(k.baseline)} aria-invalid={k.baseline.length > FIELD_MAX} value={k.baseline} onChange={(e) => setK(k.id, { baseline: e.target.value })} /></label>
              <label className="text-xs font-semibold sm:col-span-3">{t("المستهدف", "Target")}<Input dir="ltr" inputMode="decimal" className={flag(k.target)} aria-invalid={k.target.length > FIELD_MAX} value={k.target} onChange={(e) => setK(k.id, { target: e.target.value })} /></label>
            </div>
            <div className="mt-3 space-y-2">
              {k.entries.map((e, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                  <label className="text-xs font-semibold">{t("الشهر (مثل 2026-03)", "Month (like 2026-03)")}<Input dir="ltr" placeholder="YYYY-MM" className={flag(e.month)} aria-invalid={e.month.length > FIELD_MAX} value={e.month} onChange={(ev) => setE(k.id, i, "month", ev.target.value)} /></label>
                  <label className="text-xs font-semibold">{t("القيمة", "Value")}<Input dir="ltr" inputMode="decimal" className={flag(e.value)} aria-invalid={e.value.length > FIELD_MAX} value={e.value} onChange={(ev) => setE(k.id, i, "value", ev.target.value)} /></label>
                  <Button type="button" variant="ghost" size="icon" aria-label={t("حذف القيمة", "Remove value")} onClick={() => setK(k.id, { entries: k.entries.length > 1 ? k.entries.filter((_, j) => j !== i) : k.entries })}><Trash2 className="size-4" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" disabled={k.entries.length >= 120} onClick={() => setK(k.id, { entries: [...k.entries, { month: "", value: "" }] })}><Plus className="size-4" />{t("شهر", "Month")}</Button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-foreground/10 pt-3" aria-live="polite">
              <span className={`inline-block size-4 rounded-full ${COLOR[s.status]}`} aria-hidden="true" />
              <div className="text-sm"><b>{sLabel(s.status)}</b>{s.ach !== null && <> · {t("التحقق", "Achievement")} <bdi dir="ltr">{s.ach}%</bdi></>} · {tLabel(s.trend)}
                {s.latest && <div className="text-xs text-foreground/70">{t("آخر قيمة", "Latest value")}: <bdi dir="ltr">{s.latest.month} / {s.latest.value}</bdi></div>}</div>
              <Spark k={k} />
              <Button type="button" variant="ghost" size="sm" className="ms-auto" onClick={() => edit((x) => (x.length > 1 ? x.filter((y) => y.id !== k.id) : [newKpi(uid())]))}><Trash2 className="size-4" />{t("حذف المؤشر", "Delete indicator")}</Button>
            </div>
          </section>); })}
      </div>
      <div className="flex flex-wrap gap-2 print:hidden">
        <Button type="button" variant="outline" size="sm" disabled={kpis.length >= MAX_KPIS} onClick={() => edit((x) => [...x, newKpi(uid())])}><Plus className="size-4" />{t("مؤشر", "Indicator")}</Button>
        <Button type="button" variant="outline" size="sm" onClick={() => { setKpis(ar ? TRACKER_SAMPLE.ar : TRACKER_SAMPLE.en); setProv("sample"); }}>{t("جرّب مثالًا (لا يحفظ)", "Try an example (not saved)")}</Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } setProv(null); setKpis([newKpi(uid())]); setAmber(DEFAULT_AMBER); }}>{t("مسح كل بياناتي", "Clear all my data")}</Button>
        <Button type="button" size="sm" disabled={busy || !any || bad.length > 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
        <Button type="button" size="sm" disabled={!any || bad.length > 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
      </div>
      {bad.length > 0 ? (
        <div className="hidden print:block" dir={ar ? "rtl" : "ltr"}>
          <h1 className="text-2xl font-bold">{t("لا يمكن طباعة هذه اللوحة الآن", "This tracker cannot be printed yet")}</h1>
          <p className="mt-3 text-base">{t("البيانات غير مكتملة في الطباعة: في المسودة حقول أطول من الحد المسموح. صحّحها على الشاشة ثم اطبع من جديد. لم يُقطع شيء من نصك.", "The data is incomplete for print: the draft has fields over the allowed length. Fix them on screen, then print again. Nothing you typed was cut.")}</p>
        </div>
      ) : (
      <PrintSheet title={t("متابعة المؤشرات", "KPI tracker")} head={head} rows={rows()} sample={sample} adapted={prov === "adapted"} />
      )}
      <p className="text-xs text-foreground/70">{t("نسبة التحقق طريقة هذا الموقع: مع خط الأساس هي نسبة المسافة المقطوعة من خط الأساس إلى المستهدف، وبدونه قيمة ÷ مستهدف (أو العكس إن كان الأقل أفضل). الاتجاه يقارن آخر قيمتين فقط ولا يثبت سببًا. الألوان تتبع نسبة التحقق فقط.", "Achievement is this site's convention: with a baseline it is the share of the distance from baseline to target covered; without one it is value ÷ target (or the reverse when lower is better). Trend compares only the last two values and does not show a cause. Colours follow achievement only.")}</p>
    </div>
  );
}
