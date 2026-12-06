import { useEffect, useState } from "react";
import { FileSpreadsheet, Presentation, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { KEY, TRACKER_SAMPLE, parseSaved, type Status, type Tracked } from "@/lib/toolkit/tracker";
import { counts, emptyNotes, gaps, monthsOf, needsAction, reportRows, type Notes } from "@/lib/toolkit/monthReport";
import ProvBanner from "./ProvBanner";

/** Tool 13. One-page monthly report built from the KPI tracker (tool 12) data saved in this browser. Nothing is sent. */
export default function MonthlyReport() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [kpis, setKpis] = useState<Tracked[]>([]); const [amber, setAmber] = useState(10); const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample";
 const editNotes = (n: typeof notes) => { if (prov) setProv("adapted"); setNotes(n); };
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const [month, setMonth] = useState(""); const [notes, setNotes] = useState<Notes>(emptyNotes()); const [org, setOrg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { try { const s = parseSaved(localStorage.getItem(KEY)); setKpis(s.kpis); setAmber(s.amber); const m = monthsOf(s.kpis); if (m[0]) setMonth(m[0]); } catch { /* storage blocked */ } }, []);
  const months = monthsOf(kpis); const rows = reportRows(kpis, month, amber); const c = counts(rows); const g = gaps(rows, notes);
  const fmt = (v: number | string, u: string) => (u.trim() === "%" ? `${v}%` : `${v}${u.trim() ? " " + u.trim() : ""}`);
  const S = (s: Status) => ({ green: t("أخضر", "Green"), amber: t("أصفر", "Amber"), red: t("أحمر", "Red"), unknown: t("لا قيمة", "No value") })[s];
  const loadSample = () => { const k = ar ? TRACKER_SAMPLE.ar : TRACKER_SAMPLE.en; setKpis(k); setProv("sample"); setMonth(monthsOf(k)[0]); setNotes(emptyNotes()); };
  const title = t("تقرير الأداء الشهري", "Monthly performance report") + (month ? ` ${month}` : "") + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark);
  const head = [t("المؤشر", "Indicator"), t("القيمة", "Value"), t("المستهدف", "Target"), t("التحقق", "Achievement"), t("الحالة", "Status"), t("السبب", "Cause"), t("الإجراء", "Action")];
  const body = () => rows.map((r) => [r.name, r.value === null ? "" : fmt(r.value, r.unit), fmt(r.target, r.unit), r.ach === null ? "" : `${r.ach}%`, S(r.status), notes.cause[r.id] ?? "", notes.action[r.id] ?? ""]);
  const summaryLine = t(`أخضر: ${c.green}، أصفر: ${c.amber}، أحمر: ${c.red}${c.unknown ? `، بلا قيمة: ${c.unknown}` : ""}`, `${c.green} green, ${c.amber} amber, ${c.red} red${c.unknown ? `, ${c.unknown} with no value` : ""}`);
  const save = (buf: ArrayBuffer, name: string, type: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type })); a.download = name; a.click(); };
  const guard = (f: () => Promise<void>) => async () => { setBusy(true); try { await f(); } finally { setBusy(false); } };
  const xlsx = guard(async () => { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); save(await buildWorkbook({ company: org }, [{ name: t("التقرير", "Report"), rtl: ar, title, header: head, rows: body(), widths: [28, 14, 14, 16, 12, 36, 36] }, { name: t("الملخص", "Summary"), rtl: ar, title, header: [t("البند", "Item"), t("القيمة", "Value")], rows: [[t("عدد المؤشرات حسب الحالة", "Indicators by status"), summaryLine], [t("ملخص الشهر", "Summary of the month"), notes.summary]], widths: [30, 90] }]), "monthly-report.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); });
  const pptx = guard(async () => { const { buildDeck } = await import("@/lib/toolkit/export/office"); save(await buildDeck({ company: org }, ar, [{ title, bullets: [summaryLine, notes.summary].filter(Boolean) }, { title: t("المؤشرات والأسباب والإجراءات", "Indicators, causes and actions"), table: { header: head, rows: body() } }]), "monthly-report.pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation"); });
  if (!months.length) return (
    <div className="space-y-4" dir={ar ? "rtl" : "ltr"}>
      <p className="max-w-2xl text-sm">{t("لا توجد بيانات مؤشرات في هذا المتصفح. سجّل قيمك أولًا في «لوحة متابعة مؤشرات شخصية» ثم ارجع هنا، أو جرّب مثالًا.", "There is no indicator data in this browser. Log values in the Personal KPI tracker first, then come back, or try an example.")}</p>
      <div className="flex gap-2"><Button asChild variant="outline" size="sm"><a href="/toolkit/personal-kpi-tracker">{t("افتح لوحة المتابعة", "Open the tracker")}</a></Button><Button type="button" size="sm" onClick={loadSample}>{t("جرّب مثالًا", "Try an example")}</Button></div>
    </div>);
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <p className="max-w-3xl text-sm text-foreground/80 print:hidden">{t("اختر الشهر، اكتب ملخصًا، ثم سببًا وإجراءً لكل مؤشر أصفر أو أحمر. الأرقام والألوان تأتي من لوحة المتابعة.", "Pick a month, write a summary, then a cause and an action for each amber or red indicator. Numbers and colours come from the tracker.")}</p>
      <div className="grid gap-3 sm:grid-cols-2 print:hidden">
        <label className="text-sm font-semibold">{t("الشهر", "Month")}<select className="mt-1 h-10 w-full rounded-md border border-input bg-background px-2 text-sm" value={month} onChange={(e) => setMonth(e.target.value)}>{months.map((m) => <option key={m} value={m}>{m}</option>)}</select></label>
        <label className="text-sm font-semibold">{t("اسم الجهة", "Organization")}<Input value={org} onChange={(e) => setOrg(e.target.value)} /></label>
        <label className="text-sm font-semibold sm:col-span-2">{t("الملخص", "Summary")}<Textarea rows={3} value={notes.summary} onChange={(e) => editNotes({ ...notes, summary: e.target.value })} /></label>
      </div>
      <div className="rounded-2xl border border-foreground/15 p-4">
        <h2 className="text-lg font-extrabold">{org && <span>{org} · </span>}{title}</h2>
        <p className="mt-1 text-sm font-semibold">{summaryLine}</p>
        {notes.summary.trim() && <p className="mt-1 whitespace-pre-wrap text-sm">{notes.summary}</p>}
        <div className="mt-3 space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="rounded-lg border border-foreground/10 p-3">
              <div className="flex flex-wrap items-baseline gap-x-3 text-sm"><b>{r.name}</b><span dir="ltr" className="inline-block" style={{ unicodeBidi: "isolate" }}>{r.value === null ? "-" : fmt(r.value, r.unit)} / {fmt(r.target, r.unit)}</span>{r.ach !== null && <span dir="ltr" className="inline-block" style={{ unicodeBidi: "isolate" }}>{r.ach}%</span>}<span className="font-bold">{S(r.status)}</span></div>
              {needsAction(r) && (<div className="mt-2 grid gap-2 sm:grid-cols-2 print:hidden">
                <label className="text-xs font-semibold">{t("السبب", "Cause")}<Textarea rows={2} value={notes.cause[r.id] ?? ""} onChange={(e) => editNotes({ ...notes, cause: { ...notes.cause, [r.id]: e.target.value } })} /></label>
                <label className="text-xs font-semibold">{t("الإجراء", "Action")}<Textarea rows={2} value={notes.action[r.id] ?? ""} onChange={(e) => editNotes({ ...notes, action: { ...notes.action, [r.id]: e.target.value } })} /></label></div>)}
              {(notes.cause[r.id]?.trim() || notes.action[r.id]?.trim()) && <p className="mt-1 hidden whitespace-pre-wrap text-sm print:block">{t("السبب", "Cause")}: {notes.cause[r.id]}<br />{t("الإجراء", "Action")}: {notes.action[r.id]}</p>}
              {r.status === "unknown" && <p className="text-xs text-foreground/70">{t("لا توجد قيمة لهذا الشهر، فلا لون له.", "No value for this month, so no colour.")}</p>}
            </div>))}
        </div>
      </div>
      <div className="space-y-1 text-sm text-amber-700 dark:text-amber-300 print:hidden" aria-live="polite">
        {g.summary && <p>{t("الملخص فارغ.", "The summary is empty.")}</p>}
        {g.missingCause.length > 0 && <p>{t("بلا سبب: ", "No cause: ")}{g.missingCause.join("، ")}</p>}
        {g.missingAction.length > 0 && <p>{t("بلا إجراء: ", "No action: ")}{g.missingAction.join("، ")}</p>}
        {g.noValue.length > 0 && <p>{t("بلا قيمة هذا الشهر: ", "No value this month: ")}{g.noValue.join("، ")}</p>}
      </div>
      <div className="flex flex-wrap gap-2 print:hidden">
        <Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
        <Button type="button" size="sm" disabled={busy} onClick={pptx}><Presentation className="size-4" />PowerPoint</Button>
        <Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => { setProv(null); setKpis([]); setNotes(emptyNotes()); try { const s = parseSaved(localStorage.getItem(KEY)); setKpis(s.kpis); const m = monthsOf(s.kpis); setMonth(m[0] ?? ""); } catch { /* ignore */ } }}>{t("إعادة تحميل بياناتي", "Reload my data")}</Button>
      </div>
      <p className="text-xs text-foreground/70 print:hidden">{t("الأسباب والإجراءات من كتابتك ولا تُحفظ. ما تكتبه لا يُرسل. الأرقام من لوحة المتابعة في هذا المتصفح.", "Causes and actions are what you type and are not saved. Nothing is sent. Numbers come from the tracker data in this browser.")}</p>
    </div>
  );
}
