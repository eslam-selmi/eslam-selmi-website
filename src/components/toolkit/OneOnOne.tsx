import { useState } from "react";
import { usePersisted } from "./usePersisted";
import { FileSpreadsheet, Plus, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { ONE_SAMPLE, SECTIONS, actionStats, type Action } from "@/lib/toolkit/oneonone";
import ProvBanner from "./ProvBanner";

const blank = (): Action => ({ text: "", owner: "", due: "", done: false });
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
/** Tool 29. A 1:1 agenda with a note box per section and an action log. Kept on this device only. */
export default function OneOnOne() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [saved, setSaved] = usePersisted<{ notes: Record<string, string>; acts: Action[] }>("toolkit.t29.v1", () => ({ notes: {}, acts: [blank(), blank()] }), (v): v is { notes: Record<string, string>; acts: Action[] } => !!v && typeof v === "object" && Array.isArray((v as any).acts) && !!(v as any).notes && typeof (v as any).notes === "object" && (v as any).acts.every((a: any) => a && typeof a.text === "string" && typeof a.owner === "string" && typeof a.due === "string" && typeof a.done === "boolean"), sample); const notes = saved.notes; const acts = saved.acts; const setNotes = (n: Record<string, string> | ((p: Record<string, string>) => Record<string, string>)) => setSaved((p) => ({ ...p, notes: typeof n === "function" ? n(p.notes) : n })); const setActs = (a: Action[] | ((p: Action[]) => Action[])) => setSaved((p) => ({ ...p, acts: typeof a === "function" ? a(p.acts) : a })); const [busy, setBusy] = useState(false);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const editA = (f: (x: Action[]) => Action[]) => { if (prov) setProv("adapted"); setActs(f); };
  const setA = (i: number, p: Partial<Action>) => editA((x) => x.map((a, j) => (j === i ? { ...a, ...p } : a)));
  const st = actionStats(acts, today()); const title = t("اجتماع ١:١", "1:1 meeting") + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark);
  const ahead = [t("الإجراء", "Action"), t("المسؤول", "Owner"), t("الموعد", "Due"), t("الحالة", "Status")];
  const arows = () => acts.filter((a) => a.text.trim()).map((a) => [a.text, a.owner, a.due, a.done ? t("تم", "Done") : t("مفتوح", "Open")]);
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const buf = await buildWorkbook({ company: "" }, [{ name: t("الأجندة", "Agenda"), rtl: ar, title, header: [t("القسم", "Section"), t("ملاحظات", "Notes")], rows: SECTIONS.map((s) => [ar ? s.ar : s.en, notes[s.id] ?? ""]), widths: [28, 70] }, { name: t("الإجراءات", "Actions"), rtl: ar, title, header: ahead, rows: arows(), widths: [50, 20, 14, 12] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "one-on-one.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <p className="text-sm text-foreground/80 print:hidden">{t("أجندة جاهزة لاجتماع المدير مع الموظف. اكتب ملاحظات كل قسم، ثم سجّل الإجراءات المتفق عليها.", "A ready agenda for a manager and employee meeting. Note each section, then log the actions you agree.")}</p>
      <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" variant="outline" size="sm" onClick={() => { setProv("sample"); setSaved({ notes: {}, acts: ar ? ONE_SAMPLE.ar : ONE_SAMPLE.en }); }}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => { setProv(null); setSaved({ notes: {}, acts: [blank(), blank()] }); }}>{t("مسح", "Clear")}</Button></div>
      <h2 className="text-xl font-extrabold">{title}</h2>
      <div className="grid gap-3 lg:grid-cols-2">{SECTIONS.map((s) => (
        <label key={s.id} className="block rounded-2xl border border-foreground/15 p-3 text-sm font-semibold" style={{ breakInside: "avoid" }}>{ar ? s.ar : s.en}<span className="block text-xs font-normal text-foreground/70">{ar ? s.pAr : s.pEn}</span>
          <textarea className="mt-2 min-h-[4rem] w-full rounded-md border border-input bg-background p-2 text-sm font-normal" value={notes[s.id] ?? ""} onChange={(e) => { if (prov) setProv("adapted"); setNotes({ ...notes, [s.id]: e.target.value }); }} /></label>))}</div>
      <section className="rounded-2xl border border-foreground/15 p-4" aria-live="polite">
        <h3 className="mb-2 text-base font-extrabold">{t("سجل الإجراءات", "Action log")}</h3>
        <div className="space-y-2">{acts.map((a, i) => (
          <div key={i} className="grid grid-cols-6 items-end gap-2 rounded-lg border border-foreground/10 p-2">
            <label className="col-span-6 text-xs font-semibold md:col-span-3">{ahead[0]}<Input value={a.text} onChange={(e) => setA(i, { text: e.target.value })} /></label>
            <label className="col-span-3 text-xs font-semibold md:col-span-1">{ahead[1]}<Input value={a.owner} onChange={(e) => setA(i, { owner: e.target.value })} /></label>
            <label className="col-span-3 text-xs font-semibold md:col-span-2">{ahead[2]}<Input type="date" dir="ltr" value={a.due} onChange={(e) => setA(i, { due: e.target.value })} /></label>
            <label className="col-span-5 flex items-center gap-2 text-sm"><input type="checkbox" checked={a.done} onChange={(e) => setA(i, { done: e.target.checked })} />{t("تم", "Done")}</label>
            <Button type="button" variant="ghost" size="icon" className="print:hidden" aria-label={t("حذف", "Remove")} onClick={() => editA((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : x))}><Trash2 className="size-4" /></Button>
          </div>))}</div>
        <div className="mt-3 flex flex-wrap items-center gap-3 print:hidden"><Button type="button" variant="outline" size="sm" onClick={() => editA((x) => [...x, blank()])}><Plus className="size-4" />{t("إجراء", "Action")}</Button>
          <span className="text-sm">{t("المجموع", "Total")} <bdi dir="ltr">{st.total}</bdi>، {t("تم", "done")} <bdi dir="ltr">{st.done}</bdi>، {t("مفتوح", "open")} <bdi dir="ltr">{st.open}</bdi>، {t("متأخر", "overdue")} <bdi dir="ltr">{st.overdue}</bdi></span>
          <Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
      </section>
      <p className="text-xs text-foreground/70 print:hidden">{t("الأقسام والأسئلة قالب بدايةٍ كتبناه للأداة، وليس مأخوذًا من دراسة. عدّل ما يناسب فريقك. المتأخر يُحسب من تاريخ اليوم في جهازك. تُحفظ المدخلات على هذا الجهاز وفي هذا المتصفح فقط وليست في حساب، فاطبع أو صدّر لتحتفظ بنسخة. الأمثلة تجريبية.", "The sections and prompts are a starter template we wrote for this tool, not taken from a study. Change what fits your team. Overdue is counted from today's date on your device. Entries are kept on this device in this browser only, not in an account, so print or export to keep a copy. Examples are sample data.")}</p>
    </div>
  );
}
