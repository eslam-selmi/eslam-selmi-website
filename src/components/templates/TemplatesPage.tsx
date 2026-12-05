import { useEffect, useState } from "react";
import { Download, FileSpreadsheet, Presentation, Printer, Plus, Trash2, Upload } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Nav, Footer } from "@/components/home";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { TEMPLATES, sheetFor, slidesFor, totals, type Row, type Tpl } from "@/lib/templates/library";

import { appAlert } from "@/lib/app-dialog";
const KEY = "tpl-brand-v1";
function save(buf: ArrayBuffer, name: string, mime: string) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: mime })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function TemplatesPage() {
  const { lang, dir } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [tpl, setTpl] = useState<Tpl>(TEMPLATES[0]);
  const [company, setCompany] = useState(""); const [logo, setLogo] = useState<string | undefined>();
  const [rows, setRows] = useState<Row[]>(() => [Array(TEMPLATES[0].cols.length).fill("")]);
  const [busy, setBusy] = useState(false);
  const [meta, setMeta] = useState({ preparedBy: "", date: "", notes: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem(KEY) || "{}"); if (b.company) setCompany(b.company); if (b.logo) setLogo(b.logo); } catch { /* ignore */ } }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ company, logo })); } catch { /* logo too large: kept for this visit only */ } }, [company, logo]);
  const pick = (x: Tpl) => { setTpl(x); setRows([Array(x.cols.length).fill("")]); };
  const set = (i: number, j: number, v: string) => setRows((r) => r.map((x, a) => (a === i ? x.map((c, b) => (b === j ? v : c)) : x)));
  const clean = rows.filter((r) => r.some((c) => c.trim())); const tot = totals(tpl.id, clean);
  const onLogo = (f?: File) => { if (!f) return; if (f.size > 500_000) { void appAlert(t("الصورة أكبر من 500 ك.ب. اختر صورة أصغر.", "Image is over 500 KB. Pick a smaller one.")); return; } const r = new FileReader(); r.onload = () => setLogo(String(r.result)); r.readAsDataURL(f); };
  const brand = { company, logoDataUrl: logo };
  const base = `${tpl.id}-${new Date().toISOString().slice(0, 10)}`;
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); save(await buildWorkbook(brand, [sheetFor(tpl, ar, clean, meta)]), `${base}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); } finally { setBusy(false); } };
  const pptx = async () => { setBusy(true); try { const { buildDeck } = await import("@/lib/toolkit/export/office"); save(await buildDeck(brand, ar, slidesFor(tpl, ar, clean, meta)), `${base}.pptx`, "application/vnd.openxmlformats-officedocument.presentationml.presentation"); } finally { setBusy(false); } };
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden" dir={dir}>
      <div className="print:hidden"><Nav /></div>
      <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-28 pb-20 print:pt-0">
        <h1 className="text-3xl sm:text-4xl font-extrabold print:hidden">{t("مكتبة القوالب", "Template library")}</h1>
        <p className="mt-2 max-w-2xl text-foreground/75 print:hidden">{t(`اختر قالبًا، اكتب اسم شركتك وارفع شعارك، عدّل البيانات، ثم صدّر. كل شيء يتم في متصفحك ولا يُرفع لأي مكان. عدد القوالب الآن: ${TEMPLATES.length} `, `Pick a template, add your company name and logo, edit the data, then export. Everything runs in your browser and nothing is uploaded. Templates now: ${TEMPLATES.length}.`)}</p>
        <p className="mt-3 print:hidden"><Link to="/sop" className="text-sm font-bold underline">{t("تبني إجراءً (SOP) للمنضمين الجدد وتذكر فيه هذه النماذج", "Build an SOP for new joiners and name these forms in it")}</Link></p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 print:hidden">
          {TEMPLATES.map((x) => (
            <button key={x.id} type="button" onClick={() => pick(x)} aria-pressed={x.id === tpl.id} className={`rounded-2xl border p-4 text-start ${x.id === tpl.id ? "border-accent bg-accent/10" : "border-foreground/15"}`}>
              <div className="font-extrabold">{ar ? x.ar : x.en}</div><div className="mt-1 text-sm text-foreground/75">{ar ? x.dAr : x.dEn}</div>
            </button>
          ))}
        </div>
        <div className="mt-4 rounded-2xl border border-foreground/10 bg-foreground/5 p-4 print:hidden">
          <p className="text-sm">{ar ? tpl.gAr : tpl.gEn}</p>
          <p className="mt-2 text-xs text-foreground/70">{ar ? tpl.sAr : tpl.sEn}</p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto] items-end print:hidden">
          <label className="text-sm font-semibold">{t("اسم الشركة", "Company name")}<Input value={company} onChange={(e) => setCompany(e.target.value)} /></label>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-foreground/20 px-3 py-2 text-sm font-semibold"><Upload className="size-4" />{t("رفع الشعار", "Upload logo")}<input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={(e) => onLogo(e.target.files?.[0])} /></label>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 print:hidden">
          <label className="text-sm font-semibold">{t("أعدّه", "Prepared by")}<Input value={meta.preparedBy} onChange={(e) => setMeta({ ...meta, preparedBy: e.target.value })} /></label>
          <label className="text-sm font-semibold">{t("التاريخ", "Date")}<Input dir="ltr" type="date" value={meta.date} onChange={(e) => setMeta({ ...meta, date: e.target.value })} /></label>
          <label className="text-sm font-semibold sm:col-span-2">{t("ملاحظات (تظهر في الملف)", "Notes (shown in the file)")}<Input value={meta.notes} onChange={(e) => setMeta({ ...meta, notes: e.target.value })} /></label>
        </div>
        <section className="mt-6 rounded-2xl border border-foreground/15 bg-card p-5 print:border-0">
          <div className="flex items-center justify-between gap-3 border-b border-foreground/15 pb-3">
            <div><div className="text-xl font-extrabold">{company || t("اسم شركتك", "Your company")}</div><div className="text-sm text-foreground/75">{ar ? tpl.ar : tpl.en}</div></div>
            {logo && <img src={logo} alt="" className="h-12 max-w-[140px] object-contain" />}
          </div>
          <div className="mt-4 space-y-2 print:hidden">
            {rows.map((r, i) => (
              <div key={i} className="grid grid-cols-2 gap-2 rounded-lg border border-foreground/10 p-2 sm:grid-cols-[repeat(var(--c),minmax(0,1fr))_auto] sm:border-0 sm:p-0" style={{ "--c": tpl.cols.length } as React.CSSProperties}>
                {tpl.cols.map((c, j) => (
                  <label key={j} className="text-xs font-semibold"><span className={i === 0 ? "" : "sm:hidden"}>{ar ? c.ar : c.en}</span><Input dir={c.num ? "ltr" : undefined} inputMode={c.num ? "decimal" : undefined} aria-label={`${ar ? c.ar : c.en} ${i + 1}`} value={r[j]} onChange={(e) => set(i, j, e.target.value)} /></label>
                ))}
                <Button type="button" variant="ghost" size="icon" className="col-span-2 justify-self-end sm:col-span-1 sm:self-end print:hidden" aria-label={t("حذف الصف", "Remove row")} onClick={() => setRows((x) => (x.length > 1 ? x.filter((_, a) => a !== i) : x))}><Trash2 className="size-4" /></Button>
              </div>
            ))}
          </div>
          <table className="mt-4 hidden w-full border-collapse text-sm print:table" aria-hidden="true">
            <thead><tr>{tpl.cols.map((c, j) => <th key={j} className="border border-foreground/40 bg-foreground/10 px-2 py-1 text-start">{ar ? c.ar : c.en}</th>)}</tr></thead>
            <tbody>{[...clean, ...(clean.length ? [] : [Array(tpl.cols.length).fill("")])].map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="border border-foreground/40 px-2 py-1" dir={tpl.cols[j].num ? "ltr" : undefined}>{c}</td>)}</tr>)}</tbody>
          </table>
          {(meta.preparedBy || meta.date) && <div className="mt-3 text-sm text-foreground/75">{meta.preparedBy}{meta.preparedBy && meta.date ? " | " : ""}<bdi dir="ltr">{meta.date}</bdi></div>}
          {meta.notes && <p className="mt-2 text-sm">{meta.notes}</p>}
          <div className="mt-4 text-lg font-extrabold">{tot.label[ar ? 0 : 1]}: <bdi dir="ltr">{tot.value}</bdi></div>
        </section>
        <div className="mt-5 flex flex-wrap gap-2 print:hidden">
          <Button type="button" variant="outline" size="sm" onClick={() => setRows((r) => [...r, Array(tpl.cols.length).fill("")])}><Plus className="size-4" />{t("إضافة صف", "Add row")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setRows(ar ? tpl.sample.ar : tpl.sample.en)}>{t("املأ ببيانات تجريبية", "Fill with sample data")}</Button>
          <Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" disabled={busy} onClick={pptx}><Presentation className="size-4" />PowerPoint</Button>
          <Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>
        <p className="mt-3 text-sm text-foreground/70 print:hidden"><Download className="inline size-4" /> {t("زر PDF يفتح نافذة الطباعة: اختر «حفظ كـ PDF».", "The PDF button opens the print dialog: choose Save as PDF.")}</p>
      </main>
      <div className="print:hidden"><Footer /></div>
    </div>
  );
}
