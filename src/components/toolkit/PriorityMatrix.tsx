import { useMemo, useState } from "react";
import { Plus, Trash2, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { QUADRANTS, groupTasks, type Task } from "@/lib/toolkit/eisenhower";

let seq = 0;
const mk = (title = "", urgent = false, important = false): Task => ({ id: `k${++seq}`, title, urgent, important });

/** Tool 31. Runs in the browser; nothing is saved or sent. */
export default function PriorityMatrix() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const [tasks, setTasks] = useState<Task[]>(() => [mk()]);
  const [draft, setDraft] = useState("");
  const g = useMemo(() => groupTasks(tasks), [tasks]);
  const upd = (id: string, p: Partial<Task>) => setTasks((x) => x.map((k) => (k.id === id ? { ...k, ...p } : k)));
  const add = () => { if (!draft.trim()) return; setTasks((x) => [...x.filter((k) => k.title.trim()), mk(draft.trim())]); setDraft(""); };
  const textOut = () => QUADRANTS.map((q) => `${ar ? q.ar : q.en}:\n${g[q.id].map((k, i) => `${i + 1}. ${k.title}`).join("\n") || "-"}`).join("\n\n");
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
        <Button type="button" variant="outline" size="sm" onClick={() => setTasks([mk(t("تجهيز تقرير الدورة", "Prepare the course report"), true, true), mk(t("تصميم دورة العام القادم", "Design next year's course"), false, true), mk(t("الرد على رسالة عامة", "Answer a general email"), true, false), mk(t("ترتيب ملفات قديمة", "Tidy old files"), false, false)])}>{t("جرّب مثالًا", "Try an example")}</Button>
      </div>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3" aria-live="polite">
          {QUADRANTS.map((q) => (
            <section key={q.id} className="min-h-32 rounded-2xl border border-foreground/15 p-3" aria-label={ar ? q.ar : q.en}>
              <h3 className="text-sm font-extrabold">{ar ? q.ar : q.en}</h3>
              <p className="text-xs text-foreground/70">{ar ? q.adviceAr : q.adviceEn}</p>
              <ol className="mt-2 list-decimal ps-5 text-sm">{g[q.id].map((k) => <li key={k.id}>{k.title}</li>)}</ol>
            </section>
          ))}
        </div>
        <Button type="button" size="sm" variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(textOut()); toast.success(t("تم النسخ", "Copied")); } catch { toast.error(t("تعذر النسخ", "Could not copy")); } }}><Copy className="size-4" />{t("نسخ القائمة", "Copy list")}</Button>
        <p className="text-xs text-foreground/70">{t("التصنيف حسب أسلوب أيزنهاور: عاجل ومهم. ما تكتبه لا يُحفظ ولا يُرسل.", "Sorting follows the Eisenhower urgent/important method. Nothing you type is saved or sent.")}</p>
      </div>
    </div>
  );
}
