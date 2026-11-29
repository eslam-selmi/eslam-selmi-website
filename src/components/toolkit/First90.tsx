import { useState } from "react";
import { usePersisted } from "./usePersisted";
import { FileSpreadsheet, Plus, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { PHASES, progress, starterTasks, type Phase, type Task } from "@/lib/toolkit/ninety";

/** Tool 30. A first 90 days checklist in three phases. Starter tasks are editable. Progress lives only while the page is open: print or export it. */
export default function First90() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [tasks, setTasks] = usePersisted<Task[]>("toolkit.t30.v1", () => starterTasks(lang === "ar" ? "ar" : "en"), (v): v is Task[] => Array.isArray(v) && v.length > 0 && v.every((x: any) => x && typeof x.id === "number" && typeof x.text === "string" && typeof x.done === "boolean" && ["d30", "d60", "d90"].includes(x.phase))); const [busy, setBusy] = useState(false);
  const p = progress(tasks); const nextId = () => Math.max(0, ...tasks.map((x) => x.id)) + 1;
  const set = (id: number, patch: Partial<Task>) => setTasks((x) => x.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const add = (phase: Phase) => setTasks((x) => [...x, { id: nextId(), phase, text: "", done: false }]);
  const pn = (id: Phase) => { const x = PHASES.find((y) => y.id === id)!; return ar ? x.ar : x.en; };
  const rows = () => tasks.filter((x) => x.text.trim()).map((x) => [pn(x.phase), x.text, x.done ? t("تم", "Done") : t("مفتوح", "Open")]);
  const title = t("خطة أول 90 يومًا", "First 90 days plan");
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const buf = await buildWorkbook({ company: "" }, [{ name: "90", rtl: ar, title, header: [t("المرحلة", "Phase"), t("المهمة", "Task"), t("الحالة", "Status")], rows: rows(), widths: [22, 60, 12] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "first-90-days.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <p className="text-sm text-foreground/80 print:hidden">{t("قائمة مهام لأول ثلاثة أشهر في الدور الجديد. بدأنا لك بقائمة أولية، عدّلها وأضف مهامك وأشّر على ما أنجزته.", "A task list for the first three months in a new role. We started you with a starter list. Edit it, add your own tasks and tick what you finish.")}</p>
      <div className="flex flex-wrap items-center gap-3" aria-live="polite"><h2 className="text-xl font-extrabold">{title}</h2><span className="text-sm">{t("المنجز", "Done")}: <bdi dir="ltr">{p.done}</bdi> {t("من", "of")} <bdi dir="ltr">{p.total}</bdi> (<bdi dir="ltr">{p.pct}%</bdi>)</span></div>
      <div className="h-2 rounded bg-foreground/10" dir="ltr"><div className="h-2 rounded bg-accent" style={{ width: `${p.pct}%` }} /></div>
      <div className="grid gap-4 lg:grid-cols-3">{PHASES.map((ph) => (
        <section key={ph.id} className="rounded-2xl border border-foreground/15 p-4" style={{ breakInside: "avoid" }}>
          <h3 className="mb-2 text-base font-extrabold">{pn(ph.id)} <span className="text-xs font-normal text-foreground/70">(<bdi dir="ltr">{p.byPhase[ph.id].done}/{p.byPhase[ph.id].total}</bdi>)</span></h3>
          <ul className="space-y-2">{tasks.filter((x) => x.phase === ph.id).map((x) => (
            <li key={x.id} className="flex items-center gap-2"><input type="checkbox" aria-label={t("تم", "Done")} checked={x.done} onChange={(e) => set(x.id, { done: e.target.checked })} /><Input className="h-9" value={x.text} onChange={(e) => set(x.id, { text: e.target.value })} /><Button type="button" variant="ghost" size="icon" className="print:hidden" aria-label={t("حذف", "Remove")} onClick={() => setTasks((a) => a.filter((y) => y.id !== x.id))}><Trash2 className="size-4" /></Button></li>))}</ul>
          <Button type="button" variant="outline" size="sm" className="mt-3 print:hidden" onClick={() => add(ph.id)}><Plus className="size-4" />{t("مهمة", "Task")}</Button>
        </section>))}</div>
      <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => setTasks(starterTasks(ar ? "ar" : "en"))}>{t("إعادة القائمة الأولية", "Reset to the starter list")}</Button></div>
      <p className="text-xs text-foreground/70 print:hidden">{t("القائمة الأولية كتبناها للأداة كأفكار للبدء، وليست من دراسة أو معيار. يُحفظ المنجز على هذا الجهاز وفي هذا المتصفح فقط وليس في حساب، فاطبع أو صدّر لتحتفظ بنسخة.", "The starter list is a set of ideas we wrote for this tool, not from a study or a standard. Progress is kept on this device in this browser only, not in an account, so print or export to keep a copy.")}</p>
    </div>
  );
}
