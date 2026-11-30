import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { FileSpreadsheet, Plus, Presentation, Printer, Trash2, Upload } from "lucide-react";
import { Nav, Footer } from "@/components/home";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { TEMPLATES } from "@/lib/templates/library";
import { emptySop, SOP_SAMPLE, sopProblems, sopSheets, sopSlides, sopWarnings, type Sop, type Step } from "@/lib/templates/sop";

const KEY = "tpl-brand-v1";
const SOP_KEY = "sop-builder-v1";
function save(buf: ArrayBuffer, name: string, mime: string) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: mime })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
export function SopPage() {
  const { lang, dir } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [sop, setSop] = useState<Sop>(() => { try { const s = JSON.parse(localStorage.getItem(SOP_KEY) || "null"); return s && typeof s.name === "string" && Array.isArray(s.steps) ? { ...emptySop(), ...s } : emptySop(); } catch { return emptySop(); } }); const [company, setCompany] = useState(""); const [logo, setLogo] = useState<string | undefined>(); const [busy, setBusy] = useState(false); const [shown, setShown] = useState(false);
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem(KEY) || "{}"); if (b.company) setCompany(b.company); if (b.logo) setLogo(b.logo); } catch { /* ignore */ } }, []);
  useEffect(() => { try { localStorage.setItem(SOP_KEY, JSON.stringify(sop)); } catch { /* ignore */ } }, [sop]);
  const set = (k: keyof Sop, v: string) => setSop((s) => ({ ...s, [k]: v }));
  const setStep = (i: number, k: keyof Step, v: string) => setSop((s) => ({ ...s, steps: s.steps.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }));
  const toggle = (id: string) => setSop((s) => ({ ...s, forms: s.forms.includes(id) ? s.forms.filter((x) => x !== id) : [...s.forms, id] }));
  const problems = sopProblems(sop, ar); const warnings = sopWarnings(sop, ar); const brand = { company, logoDataUrl: logo }; const base = `sop-${new Date().toISOString().slice(0, 10)}`;
  const guard = (fn: () => Promise<void>) => async () => { setShown(true); if (problems.length) return; setBusy(true); try { await fn(); } finally { setBusy(false); } };
  const xlsx = guard(async () => { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); save(await buildWorkbook(brand, sopSheets(sop, ar)), `${base}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); });
  const pptx = guard(async () => { const { buildDeck } = await import("@/lib/toolkit/export/office"); save(await buildDeck(brand, ar, sopSlides(sop, ar)), `${base}.pptx`, "application/vnd.openxmlformats-officedocument.presentationml.presentation"); });
  const live = sop.steps.filter((x) => Object.values(x).some((v) => v.trim()));
  const lbl = "text-sm font-semibold";
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden" dir={dir}>
      <div className="print:hidden"><Nav /></div>
      <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-28 pb-20 print:pt-0">
        <div className="print:hidden">
          <h1 className="text-3xl sm:text-4xl font-extrabold">{t("بناء إجراء (SOP) للمنضمين الجدد", "SOP builder for new joiners")}</h1>
          <p className="mt-2 max-w-2xl text-foreground/75">{t("اكتب الإجراء خطوة بخطوة: ماذا يحدث، ومن المسؤول، ومتى، وكيف نتأكد. اذكر فيه أسماء نماذج من ", "Write the procedure step by step: what happens, who is responsible, when, and how we check. List related forms from the ")}<Link to="/templates" className="font-bold underline">{t("مكتبة القوالب", "template library")}</Link>{t(". يحمل اسم شركتك وشعارك المحفوظين من صفحة القوالب.", ". It uses the company name and logo saved on the templates page.")}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className={lbl}>{t("اسم الإجراء", "Procedure name")}<Input value={sop.name} onChange={(e) => set("name", e.target.value)} /></label>
            <label className={lbl}>{t("المالك", "Owner")}<Input value={sop.owner} onChange={(e) => set("owner", e.target.value)} /></label>
            <label className={`${lbl} sm:col-span-2`}>{t("الغرض", "Purpose")}<Input value={sop.purpose} onChange={(e) => set("purpose", e.target.value)} /></label>
            <label className={lbl}>{t("النطاق (متى يُتبع وعلى من ينطبق)", "Scope (when it is followed and who it applies to)")}<Input value={sop.scope} onChange={(e) => set("scope", e.target.value)} /></label>
            <label className={lbl}>{t("رقم الإصدار", "Version")}<Input dir="ltr" value={sop.version} onChange={(e) => set("version", e.target.value)} /></label>
            <label className={lbl}>{t("تاريخ المراجعة القادم", "Next review date")}<Input dir="ltr" type="date" value={sop.reviewDate} onChange={(e) => set("reviewDate", e.target.value)} /></label>
            <label className={`${lbl} sm:col-span-2`}>{t("ملخص الإجراء في سطر", "One-line procedure summary")}<Input value={sop.summary} onChange={(e) => set("summary", e.target.value)} /></label>
            <label className={lbl}>{t("التعريفات (مصطلحات خاصة)", "Definitions (special terms)")}<Textarea rows={2} className="min-h-0" value={sop.definitions} onChange={(e) => set("definitions", e.target.value)} /></label>
            <label className={lbl}>{t("مسؤوليات الأدوار", "Role responsibilities")}<Textarea rows={2} className="min-h-0" value={sop.responsibilities} onChange={(e) => set("responsibilities", e.target.value)} /></label>
            <label className={`${lbl} sm:col-span-2`}>{t("إدارة السجلات: أين تحفظ نماذج هذا الإجراء ووثائقه؟", "Records management: where are this procedure's forms and documents kept?")}<Input value={sop.records} onChange={(e) => set("records", e.target.value)} /></label>
          </div>
          <p className="mt-2 text-xs text-foreground/60">{t("الأقسام تتبع دليل إعداد إجراءات التشغيل القياسية EPA QA/G-6 (2007) الذي قرأناه: الغرض والنطاق والملخص والتعريفات والمسؤوليات والخطوات وإدارة السجلات. ما تكتبه يُحفظ في متصفحك على هذا الجهاز فقط ولا يُرفع لأي مكان.", "The sections follow the EPA QA/G-6 SOP guidance (2007) we read: purpose, scope, summary, definitions, responsibilities, steps and records management. What you write is saved in your browser on this device only and is never uploaded.")}</p>
          <h2 className="mt-6 text-lg font-extrabold">{t("الخطوات", "Steps")}</h2>
          <div className="mt-2 space-y-3">
            {sop.steps.map((s, i) => (
              <div key={i} className="grid gap-2 rounded-xl border border-foreground/15 p-3 sm:grid-cols-[2rem_2fr_1fr_1fr_1.4fr_auto] sm:items-end">
                <span className="font-extrabold"><bdi dir="ltr">{i + 1}</bdi></span>
                <label className="text-xs font-semibold">{t("ماذا يحدث", "What happens")}<Textarea rows={2} className="min-h-0" value={s.action} onChange={(e) => setStep(i, "action", e.target.value)} /></label>
                <label className="text-xs font-semibold">{t("المسؤول", "Responsible")}<Input value={s.who} onChange={(e) => setStep(i, "who", e.target.value)} /></label>
                <label className="text-xs font-semibold">{t("متى", "When")}<Input value={s.when} onChange={(e) => setStep(i, "when", e.target.value)} /></label>
                <label className="text-xs font-semibold">{t("كيف نتأكد", "How we check")}<Textarea rows={2} className="min-h-0" value={s.check} onChange={(e) => setStep(i, "check", e.target.value)} /></label>
                <Button type="button" variant="ghost" size="icon" aria-label={t("حذف الخطوة", "Remove step")} onClick={() => setSop((x) => ({ ...x, steps: x.steps.length > 1 ? x.steps.filter((_, j) => j !== i) : x.steps }))}><Trash2 className="size-4" /></Button>
              </div>
            ))}
          </div>
          <div className="mt-4"><div className="text-sm font-bold">{t("النماذج المرتبطة (تُذكر بالاسم فقط، لا تُرفق ملفات)", "Related forms (listed by name only, no files are attached)")}</div>
            <div className="mt-2 flex flex-wrap gap-2">{TEMPLATES.map((x) => <label key={x.id} className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-3 py-1.5 text-sm font-semibold"><input type="checkbox" checked={sop.forms.includes(x.id)} onChange={() => toggle(x.id)} />{ar ? x.ar : x.en}</label>)}</div></div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setSop((s) => ({ ...s, steps: [...s.steps, { action: "", who: "", when: "", check: "" }] }))}><Plus className="size-4" />{t("إضافة خطوة", "Add step")}</Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setSop(ar ? SOP_SAMPLE.ar : SOP_SAMPLE.en)}>{t("املأ بمثال تجريبي", "Fill with a sample")}</Button>
            <Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
            <Button type="button" size="sm" disabled={busy} onClick={pptx}><Presentation className="size-4" />PowerPoint</Button>
            <Button type="button" size="sm" onClick={() => { setShown(true); if (!problems.length) window.print(); }}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
          </div>
          {shown && problems.length > 0 && <ul role="alert" className="mt-3 list-inside rounded-xl border border-destructive/50 p-3 text-sm font-semibold">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
          {problems.length === 0 && warnings.length > 0 && <ul className="mt-3 list-inside rounded-xl border border-amber-500/50 p-3 text-sm text-amber-700">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
          <p className="mt-3 text-sm text-foreground/70">{t("زر PDF يفتح نافذة الطباعة: اختر «حفظ كـ PDF». لا شيء يُرفع لأي مكان.", "The PDF button opens the print dialog: choose Save as PDF. Nothing is uploaded.")}</p>
        </div>
        <section className="mt-8 hidden print:block" aria-hidden="true">
          <div className="flex items-center justify-between border-b border-foreground/40 pb-3"><div><div className="text-xl font-extrabold">{company}</div><div className="text-lg font-bold">{sop.name}</div></div>{logo && <img src={logo} alt="" className="h-12 max-w-[140px] object-contain" />}</div>
          <p className="mt-3 text-sm">{sop.purpose}</p>
          <p className="mt-1 text-sm">{t("النطاق", "Scope")}: {sop.scope} | {t("المالك", "Owner")}: {sop.owner} | {t("الإصدار", "Version")}: <bdi dir="ltr">{sop.version}</bdi>{sop.reviewDate ? ` | ${t("المراجعة", "Review")}: ` : ""}{sop.reviewDate && <bdi dir="ltr">{sop.reviewDate}</bdi>}</p>
          {sop.summary && <p className="mt-1 text-sm">{t("الملخص", "Summary")}: {sop.summary}</p>}
          {sop.definitions && <p className="mt-1 text-sm">{t("التعريفات", "Definitions")}: {sop.definitions}</p>}
          {sop.responsibilities && <p className="mt-1 text-sm">{t("المسؤوليات", "Responsibilities")}: {sop.responsibilities}</p>}
          <table className="mt-4 w-full border-collapse text-sm"><thead><tr>{["#", t("الخطوة", "Step"), t("المسؤول", "Responsible"), t("التوقيت", "When"), t("نقطة تحقق", "Check")].map((h) => <th key={h} className="border border-foreground/40 bg-foreground/10 px-2 py-1 text-start">{h}</th>)}</tr></thead>
            <tbody>{live.map((x, i) => <tr key={i}><td className="border border-foreground/40 px-2 py-1"><bdi dir="ltr">{i + 1}</bdi></td><td className="border border-foreground/40 px-2 py-1">{x.action}</td><td className="border border-foreground/40 px-2 py-1">{x.who}</td><td className="border border-foreground/40 px-2 py-1">{x.when}</td><td className="border border-foreground/40 px-2 py-1">{x.check}</td></tr>)}</tbody></table>
          {sop.forms.length > 0 && <p className="mt-3 text-sm">{t("النماذج المرتبطة", "Related forms")}: {sop.forms.map((id) => TEMPLATES.find((x) => x.id === id)).filter(Boolean).map((x) => (ar ? x!.ar : x!.en)).join("، ")}</p>}
          {sop.records && <p className="mt-1 text-sm">{t("إدارة السجلات", "Records management")}: {sop.records}</p>}
        </section>
      </main>
      <div className="print:hidden"><Footer /></div>
    </div>
  );
}
