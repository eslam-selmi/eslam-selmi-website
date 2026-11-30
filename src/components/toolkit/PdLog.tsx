import { useEffect, useMemo, useState } from "react";
import { Copy, FileSpreadsheet, Plus, Printer, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";
import { KIND_LABEL, SAMPLE_LOG_AR, SAMPLE_LOG_EN, logRows, newEntry, num, totals, validateLog, type PdEntry } from "@/lib/toolkit/pdLog";

const KEY = "toolkit.t40.v1";
const valid = (v: unknown): v is PdEntry[] => Array.isArray(v) && v.every((e) => e && typeof e === "object" && typeof (e as PdEntry).id === "string" && typeof (e as PdEntry).name === "string" && typeof (e as PdEntry).hours === "string" && ((e as PdEntry).kind === "delivery" || (e as PdEntry).kind === "development"));

/** Tool 40: trainer PD log. Saved on this device and browser only; the statement is exported or printed by the user, nothing is sent. */
export default function PdLog() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [entries, setEntries, clear] = usePersisted<PdEntry[]>(KEY, () => [], valid);
  const [brand, setBrand] = useState<{ company: string; logoDataUrl?: string }>({ company: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem("tpl-brand-v1") || "{}"); setBrand({ company: typeof b.company === "string" ? b.company : "", logoDataUrl: typeof b.logo === "string" ? b.logo : undefined }); } catch { /* ignore */ } }, []);
  const [busy, setBusy] = useState(false);
  const issues = useMemo(() => validateLog(entries), [entries]);
  const tot = useMemo(() => totals(entries), [entries]);
  const isSample = JSON.stringify(entries) === JSON.stringify(SAMPLE_LOG_AR) || JSON.stringify(entries) === JSON.stringify(SAMPLE_LOG_EN);
  const blocked = issues.length > 0 || entries.length === 0;
  const title = t("سجل ساعات التطوير المهني للمدرب", "Trainer professional development log");
  const set = (id: string, k: keyof PdEntry, v: string) => setEntries((xs) => xs.map((e) => (e.id === id ? { ...e, [k]: v } : e)));
  const head = [t("التاريخ", "Date"), t("النوع", "Kind"), t("النشاط", "Activity"), t("الجهة", "Provider"), t("الساعات", "Hours"), t("ملاحظة", "Note")];
  async function copy() {
    if (blocked) return toast.error(t("أكمل السجلات المطلوبة أولًا", "Complete the entries first"));
    const L = (a: string, e: string) => (ar ? a : e);
    const lines = logRows(entries, ar).map((r) => r.join(" | "));
    const sum = `${L("ساعات التقديم", "Delivery")}: ${tot.delivery} — ${L("ساعات التطوير", "Development")}: ${tot.development} — ${L("المجموع", "Total")}: ${tot.total}`;
    try { await navigator.clipboard.writeText(`${title}\n${[head.join(" | "), ...lines].join("\n")}\n${sum}`); toast.success(t("تم النسخ", "Copied")); } catch { toast.error(t("تعذر النسخ، حدد النص يدويًا", "Copy failed, select the text manually")); }
  }
  async function xlsx() {
    if (blocked) return toast.error(t("أكمل السجلات المطلوبة أولًا", "Complete the entries first"));
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const L = (a: string, e: string) => (ar ? a : e);
      const totRow: (string | number)[] = ["", L("المجاميع", "Totals"), `${KIND_LABEL.delivery[ar ? "ar" : "en"]}: ${tot.delivery} — ${KIND_LABEL.development[ar ? "ar" : "en"]}: ${tot.development}`, "", tot.total, ""];
      const buf = await buildWorkbook(brand, [{ name: title.slice(0, 28), rtl: ar, title: title + (isSample ? t(" (مثال تجريبي)", " (sample data)") : ""), header: head, rows: [...logRows(entries, ar), totRow], widths: [14, 20, 36, 20, 10, 24] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "pd-log.xlsx"; a.click();
    } finally { setBusy(false); }
  }
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <p className="max-w-3xl text-sm text-foreground/80 print:hidden">{t("سجّل ساعاتك بنوعيها: ساعات تقديم التدريب وساعات تطويرك المهني، وأصدر كشفًا مجمعًا تقدمه لجهة الاعتماد أو تحتفظ به. مفهوم التطوير المهني المستمر (إثبات التعلم المستمر لجهة مهنية) من مسرد Hargill House لمصطلحات التدريب الذي قرأناه؛ النوعان والحقول وشكل الكشف من تصميمنا.", "Log your hours in two kinds: training delivery and your own professional development, then issue a combined statement for a certifying body or your file. The CPD notion (proof of continued learning for a professional body) comes from the Hargill House training-terms glossary we read; the two kinds, fields and statement layout are our design.")}</p>
      <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm print:hidden">{t("سجلاتك تُحفظ في هذا المتصفح وهذا الجهاز فقط ولا تُرسل لأي جهة. الكشف يخرج بالتصدير أو الطباعة وتقدمه بنفسك.", "Your entries are saved in this browser on this device only and are sent nowhere. The statement comes out by export or print and you present it yourself.")}</p>
      <div className="space-y-3 print:hidden">
        {entries.map((e, i) => (
          <fieldset key={e.id} className="grid gap-2 rounded-xl border border-foreground/15 p-3 md:grid-cols-[repeat(6,minmax(0,1fr))_auto] md:items-end">
            <legend className="px-1 text-xs font-bold">{t("سجل", "Entry")} {i + 1}</legend>
            <label className="text-xs font-semibold">{t("التاريخ", "Date")}<Input dir="ltr" type="date" value={e.date} onChange={(ev) => set(e.id, "date", ev.target.value)} /></label>
            <label className="text-xs font-semibold">{t("النوع", "Kind")}
              <select className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm" value={e.kind} onChange={(ev) => set(e.id, "kind", ev.target.value)}>
                <option value="delivery">{ar ? KIND_LABEL.delivery.ar : KIND_LABEL.delivery.en}</option>
                <option value="development">{ar ? KIND_LABEL.development.ar : KIND_LABEL.development.en}</option>
              </select>
            </label>
            <label className="text-xs font-semibold md:col-span-2">{t("النشاط", "Activity")}<Input value={e.name} onChange={(ev) => set(e.id, "name", ev.target.value)} /></label>
            <label className="text-xs font-semibold">{t("الجهة", "Provider")}<Input value={e.provider} onChange={(ev) => set(e.id, "provider", ev.target.value)} /></label>
            <label className="text-xs font-semibold">{t("الساعات", "Hours")}<Input dir="ltr" inputMode="decimal" value={e.hours} onChange={(ev) => set(e.id, "hours", ev.target.value)} /></label>
            <Button type="button" variant="ghost" size="icon" aria-label={t("حذف السجل", "Remove entry")} onClick={() => setEntries((xs) => xs.filter((x) => x.id !== e.id))}><Trash2 className="size-4" /></Button>
            <label className="text-xs font-semibold md:col-span-7">{t("ملاحظة", "Note")}<Input value={e.note} onChange={(ev) => set(e.id, "note", ev.target.value)} /></label>
          </fieldset>
        ))}
        {issues.filter((x) => entries.some((e) => e.id === x.id)).map((x, k) => <p key={k} role="alert" className="text-sm text-destructive">{ar ? x.ar : x.en}</p>)}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setEntries((xs) => [...xs, newEntry()])}><Plus className="size-4" />{t("إضافة سجل", "Add entry")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setEntries(ar ? SAMPLE_LOG_AR : SAMPLE_LOG_EN)}>{t("املأ بمثال تجريبي", "Fill with a sample")}</Button>
          {entries.length > 0 && <Button type="button" variant="ghost" size="sm" onClick={clear}><RotateCcw className="size-4" />{t("مسح الكل", "Clear all")}</Button>}
          <Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" variant="outline" onClick={copy}><Copy className="size-4" />{t("نسخ", "Copy")}</Button>
          <Button type="button" size="sm" onClick={() => (blocked ? toast.error(t("أكمل السجلات المطلوبة أولًا", "Complete the entries first")) : window.print())}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>
      </div>
      {entries.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-3 print:hidden">
          {(["delivery", "development"] as const).map((k) => (
            <div key={k} className="rounded-xl border border-foreground/15 p-3 text-center"><div className="text-xs font-bold text-foreground/70">{ar ? KIND_LABEL[k].ar : KIND_LABEL[k].en}</div><div className="mt-1 text-2xl font-extrabold" dir="ltr">{tot[k]}</div></div>
          ))}
          <div className="rounded-xl border border-accent bg-accent/10 p-3 text-center"><div className="text-xs font-bold text-foreground/70">{t("المجموع", "Total")}</div><div className="mt-1 text-2xl font-extrabold" dir="ltr">{tot.total}</div></div>
        </div>
      )}
      {!blocked && <PrintSheet title={title} head={head} rows={logRows(entries, ar).map((r) => r.map(String))} sample={isSample} brand={brand} note={`${t("المجاميع", "Totals")}: ${ar ? KIND_LABEL.delivery.ar : KIND_LABEL.delivery.en} ${tot.delivery} — ${ar ? KIND_LABEL.development.ar : KIND_LABEL.development.en} ${tot.development} — ${t("المجموع", "Total")} ${tot.total}. ${t("سجل أعدّه المدرب بنفسه؛ جهات الاعتماد قد تطلب أدلة مرفقة لكل نشاط.", "A log the trainer prepared; certifying bodies may ask for evidence per activity.")}`} />}
    </div>
  );
}
