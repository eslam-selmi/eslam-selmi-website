import { useMemo, useState } from "react";
import { Plus, Trash2, Copy, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { QUADRANTS, groupTasks, type Quadrant, type Task } from "@/lib/toolkit/eisenhower";

let seq = 0;
type Row = Task & { sample?: boolean }; // sample marks a row that came from the example, even after it is edited
const mk = (title = "", urgent = false, important = false, sample = false): Row => ({ id: `k${++seq}`, title, urgent, important, sample });

/** Tool 31. Runs in the browser; nothing is saved or sent. */
export default function PriorityMatrix() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const [tasks, setTasks] = useState<Row[]>(() => [mk()]);
  const [draft, setDraft] = useState("");
  const g = useMemo(() => groupTasks(tasks) as Record<Quadrant, Row[]>, [tasks]);
  const sample = tasks.some((k) => k.sample && k.title.trim()); // any example row still present keeps the marker
  const upd = (id: string, p: Partial<Row>) => { setTasks((x) => x.map((k) => (k.id === id ? { ...k, ...p } : k))); };
  const add = () => { if (!draft.trim()) return; setTasks((x) => [...x.filter((k) => k.title.trim()), mk(draft.trim())]); setDraft(""); };
  const textOut = () => (sample ? t("(مثال تجريبي)", "(sample data)") + "\n\n" : "") + QUADRANTS.map((q) => `${ar ? q.ar : q.en}:\n${g[q.id].map((k, i) => `${i + 1}. ${k.title}${k.sample ? t(" (مثال)", " (sample)") : ""}`).join("\n") || "-"}`).join("\n\n");
  const [busy, setBusy] = useState(false);
  const xlsx = async () => {
    const rows = QUADRANTS.flatMap((q) => g[q.id].map((k) => [ar ? q.ar : q.en, k.title + (k.sample ? t(" (مثال)", " (sample)") : ""), k.urgent ? t("نعم", "Yes") : t("لا", "No"), k.important ? t("نعم", "Yes") : t("لا", "No"), ar ? q.adviceAr : q.adviceEn]));
    if (!rows.length) return toast.error(t("أضف مهمة واحدة على الأقل", "Add at least one task"));
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook({ company: "" }, [{ name: t("المصفوفة", "Matrix"), rtl: ar, title: t("مصفوفة الأولويات (عاجل ومهم)", "Priority matrix (urgent and important)") + (sample ? t(" (مثال تجريبي)", " (sample data)") : ""), header: [t("المربع", "Quadrant"), t("المهمة", "Task"), t("عاجلة", "Urgent"), t("مهمة", "Important"), t("النصيحة", "Advice")], rows, widths: [26, 40, 10, 10, 44] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "priority-matrix.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-3">
        <p className="text-sm text-foreground/80">{t("اكتب مهمة، ثم حدد هل هي عاجلة وهل هي مهمة. تنتقل المهمة تلقائيًا إلى المربع المناسب.", "Type a task, then mark whether it is urgent and whether it is important. It moves to the right box on its own.")}</p>
        <div className="flex gap-2">
          <Input value={draft} aria-label={t("مهمة جديدة", "New task")} placeholder={t("مثال: تجهيز تقرير الدورة", "Example: prepare the course report")} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
          <Button type="button" onClick={add}><Plus className="size-4" />{t("إضافة", "Add")}</Button>
        </div>
        <ul className="space-y-2">
          {tasks.filter((k) => k.title.trim()).map((k) => (
            <li key={k.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-foreground/15 px-3 py-2 text-sm">
              <span className="min-w-0 flex-1 font-semibold">{k.title}</span>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={k.urgent} onChange={(e) => upd(k.id, { urgent: e.target.checked })} />{t("عاجلة", "Urgent")}</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={k.important} onChange={(e) => upd(k.id, { important: e.target.checked })} />{t("مهمة", "Important")}</label>
              <Button type="button" variant="ghost" size="icon" aria-label={t("حذف", "Remove")} onClick={() => setTasks((x) => x.filter((y) => y.id !== k.id))}><Trash2 className="size-4" /></Button>
            </li>
          ))}
        </ul>
        <Button type="button" variant="outline" size="sm" onClick={() => { setTasks([mk(t("تجهيز تقرير الدورة", "Prepare the course report"), true, true, true), mk(t("تصميم دورة العام القادم", "Design next year's course"), false, true, true), mk(t("الرد على رسالة عامة", "Answer a general email"), true, false, true), mk(t("ترتيب ملفات قديمة", "Tidy old files"), false, false, true)]); }}>{t("جرّب مثالًا", "Try an example")}</Button>
      </div>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3" aria-live="polite">
          {QUADRANTS.map((q) => (
            <section key={q.id} className="min-h-32 rounded-2xl border border-foreground/15 p-3" aria-label={ar ? q.ar : q.en}>
              <h3 className="text-sm font-extrabold">{ar ? q.ar : q.en}</h3>
              <p className="text-xs text-foreground/70">{ar ? q.adviceAr : q.adviceEn}</p>
              <ol className="mt-2 list-decimal ps-5 text-sm">{g[q.id].map((k) => <li key={k.id}>{k.title}{k.sample && <span className="text-xs text-foreground/60">{t(" (مثال)", " (sample)")}</span>}</li>)}</ol>
            </section>
          ))}
        </div>
        {sample && <p className="text-xs font-bold text-amber-700 dark:text-amber-300">{t("هذه مهام مثال تجريبية وليست مهامك.", "These are sample tasks, not yours.")}</p>}
        <div className="flex flex-wrap gap-2"><Button type="button" size="sm" variant="outline" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button></div><Button type="button" size="sm" variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(textOut()); toast.success(t("تم النسخ", "Copied")); } catch { toast.error(t("تعذر النسخ", "Could not copy")); } }}><Copy className="size-4" />{t("نسخ القائمة", "Copy list")}</Button>
        <p className="text-xs text-foreground/70">{t("التصنيف حسب أسلوب أيزنهاور: عاجل ومهم. ما تكتبه لا يُحفظ ولا يُرسل.", "Sorting follows the Eisenhower urgent/important method. Nothing you type is saved or sent.")}</p>
      </div>
    </div>
  );
}
