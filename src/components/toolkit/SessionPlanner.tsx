import { useState } from "react";
import TwoStepGrid from "./TwoStepGrid";
import { FileSpreadsheet, Plus, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import PrintSheet from "./PrintSheet";
import { SEG_KINDS, SESSION_SAMPLE, computeSession, fmtClock, parseClock, type Seg, type SegKind } from "@/lib/toolkit/session";
import ProvBanner from "./ProvBanner";

const blank = (): Seg => ({ name: "", kind: "explain", mins: "" });
/** Tool 21. Lays out a session segment by segment, with clock times, the total against the session length, and the explanation versus activity split. Nothing is saved or sent. */
export default function SessionPlanner() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [segs, setSegs] = useState<Seg[]>([blank(), blank(), blank()]); const [len, setLen] = useState(""); const [start, setStart] = useState(""); const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [busy, setBusy] = useState(false);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const edit = (f: (x: Seg[]) => Seg[]) => { if (prov) setProv("adapted"); setSegs(f); };
  const set = (i: number, p: Partial<Seg>) => edit((x) => x.map((a, j) => (j === i ? { ...a, ...p } : a)));
  const r = computeSession(segs, len, start); const hasClock = parseClock(start) !== null; const touched = r.segs.length > 0;
  const title = t("مخطط الجلسة", "Session plan") + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark);
  const kname = (k: SegKind) => { const x = SEG_KINDS.find((y) => y.id === k)!; return ar ? x.ar : x.en; };
  const head = hasClock ? [t("من", "From"), t("إلى", "To"), t("الفقرة", "Segment"), t("النوع", "Type"), t("الدقائق", "Minutes")] : ["#", t("الفقرة", "Segment"), t("النوع", "Type"), t("الدقائق", "Minutes")];
  const rows = () => r.segs.map((sg, i) => (hasClock ? [fmtClock(sg.from), fmtClock(sg.to), sg.name, kname(sg.kind), `${sg.mins}`] : [`${i + 1}`, sg.name, kname(sg.kind), `${sg.mins}`]));
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const buf = await buildWorkbook({ company: "" }, [{ name: t("الجلسة", "Session"), rtl: ar, title, header: head, rows: rows(), widths: hasClock ? [10, 10, 44, 16, 10] : [8, 44, 16, 10] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "session-plan.xlsx"; a.click(); } finally { setBusy(false); } };
  const pct = (x: number) => (r.used > 0 ? Math.round((x / r.used) * 1000) / 10 : 0);
  return (
    <TwoStepGrid className="print:block" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <div className="space-y-3 print:hidden">
        <p className="text-sm text-foreground/80">{t("اكتب فقرات الجلسة بالترتيب ودقائق كل فقرة. الأداة تحسب المجموع وتعرض الأوقات.", "List the session segments in order with minutes for each. The tool adds them up and shows the clock times.")}</p>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-semibold">{t("مدة الجلسة (دقيقة، اختياري)", "Session length (minutes, optional)")}<Input dir="ltr" inputMode="numeric" value={len} onChange={(e) => { if (prov) setProv("adapted"); setLen(e.target.value); }} /></label>
          <label className="text-xs font-semibold">{t("وقت البداية (مثل 09:00، اختياري)", "Start time (like 09:00, optional)")}<Input dir="ltr" placeholder="09:00" value={start} onChange={(e) => { if (prov) setProv("adapted"); setStart(e.target.value); }} /></label>
        </div>
        {start.trim() && !hasClock && <p className="text-xs text-amber-700 dark:text-amber-300">{t("وقت البداية يُكتب هكذا: 09:00 بأرقام لاتينية.", "Write the start time like 09:00.")}</p>}
        {segs.map((a, i) => (
          <div key={i} className="grid grid-cols-3 gap-2 rounded-lg border border-foreground/10 p-2">
            <label className="col-span-3 text-xs font-semibold">{t("الفقرة", "Segment")}<Input value={a.name} onChange={(e) => set(i, { name: e.target.value })} /></label>
            <label className="col-span-2 text-xs font-semibold">{t("النوع", "Type")}<select className="mt-1 h-10 w-full rounded-md border border-input bg-background px-2 text-sm" value={a.kind} onChange={(e) => set(i, { kind: e.target.value as SegKind })}>{SEG_KINDS.map((k) => <option key={k.id} value={k.id}>{ar ? k.ar : k.en}</option>)}</select></label>
            <label className="text-xs font-semibold">{t("الدقائق", "Minutes")}<Input dir="ltr" inputMode="decimal" value={a.mins} onChange={(e) => set(i, { mins: e.target.value })} /></label>
            <Button type="button" variant="ghost" size="icon" className="col-span-3 justify-self-end" aria-label={t("حذف", "Remove")} onClick={() => edit((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : x))}><Trash2 className="size-4" /></Button>
          </div>))}
        <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={() => edit((x) => [...x, blank()])}><Plus className="size-4" />{t("فقرة", "Segment")}</Button><Button type="button" variant="outline" size="sm" onClick={() => { setSegs(ar ? SESSION_SAMPLE.ar : SESSION_SAMPLE.en); setLen("90"); setStart("09:00"); setProv("sample"); }}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => { setSegs([blank(), blank(), blank()]); setLen(""); setStart(""); setProv(null); }}>{t("مسح", "Clear")}</Button></div>
      </div>
      <div className="space-y-3 self-start rounded-2xl border border-foreground/15 p-5 print:hidden" aria-live="polite">
        <h2 className="text-lg font-extrabold">{title}</h2>
        {!touched ? <p className="text-sm">{t("اكتب دقائق الفقرات لتظهر الخطة.", "Enter minutes for the segments to see the plan.")}</p> : (<>
          <ol className="space-y-1 text-sm">{r.segs.map((s, i) => (
            <li key={i} className="flex justify-between gap-2 border-b border-foreground/10 py-1"><span>{s.name || kname(s.kind)}{s.name && s.name !== kname(s.kind) ? <span className="text-foreground/60"> ({kname(s.kind)})</span> : null}</span><span className="font-semibold" dir="ltr">{hasClock ? `${fmtClock(s.from)} - ${fmtClock(s.to)}` : `${s.mins} min`}</span></li>))}</ol>
          <p className="text-sm">{t("المجموع", "Total")}: <bdi dir="ltr">{r.used}</bdi> {t("دقيقة", "minutes")}{r.diff !== null && (r.diff === 0 ? t("، يطابق مدة الجلسة.", ", matches the session length.") : r.diff > 0 ? t(`، يتبقى ${r.diff} دقيقة من مدة الجلسة.`, `, ${r.diff} minutes left of the session length.`) : t(`، يزيد ${-r.diff} دقيقة عن مدة الجلسة.`, `, ${-r.diff} minutes over the session length.`))}</p>
          <p className="text-sm">{t("الشرح", "Explanation")}: <bdi dir="ltr">{r.explain}</bdi> {t("دقيقة", "min")} (<bdi dir="ltr">{pct(r.explain)}%</bdi>). {t("النشاط", "Activity")}: <bdi dir="ltr">{r.activity}</bdi> {t("دقيقة", "min")} (<bdi dir="ltr">{pct(r.activity)}%</bdi>).</p>
          {r.explainOverActivity && <p className="text-sm text-amber-700 dark:text-amber-300">{t("دقائق الشرح أكثر من دقائق النشاط. سؤال لك: هل يحتاج المشاركون وقتًا أطول للتطبيق؟ هذا تنبيه للتفكير وليس قاعدة.", "Explanation minutes are higher than activity minutes. A question for you: do participants need more time to practise? This is a prompt to think, not a rule.")}</p>}
          {r.ignored > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">{t(`${r.ignored} فقرة بلا دقائق صالحة لم تُحتسب.`, `${r.ignored} segment without valid minutes was not counted.`)}</p>}
          <div className="flex gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
        </>)}
        <p className="text-xs text-foreground/70">{t("الأداة تجمع دقائقك ولا تحكم على التصميم. لا توجد نسبة معتمدة للشرح مقابل النشاط. الأمثلة تجريبية ولا يُحفظ شيء.", "The tool adds up your minutes and does not judge the design. No source sets a correct explanation-to-activity ratio. Examples are sample data and nothing is saved.")}</p>
      </div>
      {touched && <PrintSheet title={title} head={head} rows={rows()} note={t("الأداة تجمع دقائقك ولا تحكم على تصميم الجلسة.", "The tool adds your minutes and does not judge the session design.")} />}
    </TwoStepGrid>
  );
}
