import { useState } from "react";
import TwoStepGrid from "./TwoStepGrid";
import { Check, X, FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import OkrChecker from "./OkrChecker";
import { checkGoal, type Crit, type GoalInput } from "@/lib/toolkit/goalcheck";

const EMPTY: GoalInput = { goal: "", who: "", when: "", measure: "", specificOk: false, realisticOk: false };
const EX: { ar: GoalInput; en: GoalInput } = {
  ar: { goal: "تقليل مدة تهيئة المدرب الجديد", who: "مسؤول التدريب", when: "خلال 3 أشهر", measure: "من 10 أيام إلى 6 أيام", specificOk: true, realisticOk: true },
  en: { goal: "Cut onboarding time for a new trainer", who: "Training lead", when: "within 3 months", measure: "from 10 days to 6 days", specificOk: true, realisticOk: true },
};
const NAMES: Record<Crit, { ar: string; en: string }> = { S: { ar: "محدد", en: "Specific" }, M: { ar: "فيه رقم", en: "Has a number" }, A: { ar: "له مسؤول", en: "Assignable" }, R: { ar: "واقعي", en: "Realistic" }, T: { ar: "له موعد", en: "Has a deadline" } };
/** Tool 8. SMART from Doran (1981). Measurable and time are text checks; Specific and Realistic are your own yes/no, since a program cannot judge them. */
export default function GoalChecker() {
  const [mode, setMode] = useState<"smart" | "okr">("smart");
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [v, setV] = useState<GoalInput>(EMPTY);
  const set = <K extends keyof GoalInput>(k: K, x: GoalInput[K]) => setV((s) => ({ ...s, [k]: x }));
  const r = checkGoal(v); const touched = v.goal || v.who || v.when || v.measure;
  const [busy, setBusy] = useState(false);
  const head = [t("المعيار", "Criterion"), t("الحالة", "Status"), t("ملاحظة", "Note")];
  const rows = () => (Object.keys(NAMES) as Crit[]).map((c) => [ar ? NAMES[c].ar : NAMES[c].en, r.met[c] ? t("وُجدت الإشارة", "Signal found") : t("لم توجد", "Not found"), (() => { const h = r.hints.find((x) => x.crit === c); return h ? (ar ? h.ar : h.en) : ""; })()]);
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const title = t("فاحص جودة الهدف (SMART)", "Goal quality check (SMART)"); const buf = await buildWorkbook({ company: "" }, [{ name: "SMART", rtl: ar, title, header: head, rows: rows(), widths: [22, 20, 70] }, { name: t("الهدف", "Goal"), rtl: ar, title, header: [t("الحقل", "Field"), t("ما كتبته", "What you wrote")], rows: [[t("الهدف", "Goal"), v.goal], [t("من سيقوم به", "Who"), v.who], [t("متى", "When"), v.when], [t("القياس", "Measure"), v.measure], [t("الإشارات", "Signals"), `${r.count}/5`], [t("صياغتك مجمّعة", "Assembled wording"), r.rewrite ?? ""]], widths: [24, 80] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "smart-goal.xlsx"; a.click(); } finally { setBusy(false); } };
  const tabs = (
    <div role="tablist" className="mb-4 flex gap-2" dir={ar ? "rtl" : "ltr"}>
      {([["smart", "SMART"], ["okr", "OKR"]] as const).map(([id, l]) => <button key={id} type="button" role="tab" aria-selected={mode === id} onClick={() => setMode(id)} className={`rounded-full border px-4 py-1.5 text-sm font-bold ${mode === id ? "border-accent bg-accent/15" : "border-foreground/20"}`}>{l}</button>)}
    </div>
  );
  if (mode === "okr") return <div>{tabs}<OkrChecker /></div>;
  return (
    <div>{tabs}
    <TwoStepGrid className="" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-3">
        <p className="text-sm text-foreground/80">{t("اكتب هدفك. الفحص على خمسة معايير من ورقة دوران (1981): محدد، قابل للقياس، له مسؤول، واقعي، له وقت. دوران نفسه يقول إن الهدف لا يحتاج كل المعايير الخمسة دائمًا.", "Write your goal. The check uses the five criteria from Doran (1981): specific, measurable, assignable, realistic, time-related. Doran himself says a goal does not always need all five.")}</p>
        <label className="block text-sm font-semibold">{t("الهدف", "Goal")}<Textarea rows={2} value={v.goal} onChange={(e) => set("goal", e.target.value)} /></label>
        <label className="block text-sm font-semibold">{t("من سيقوم به؟", "Who will do it?")}<Input value={v.who} onChange={(e) => set("who", e.target.value)} /></label>
        <label className="block text-sm font-semibold">{t("متى؟ (تاريخ أو مدة)", "By when? (a date or a period)")}<Input value={v.when} onChange={(e) => set("when", e.target.value)} /></label>
        <label className="block text-sm font-semibold">{t("كيف نقيسه؟ (فيه رقم)", "How is it measured? (with a number)")}<Input value={v.measure} onChange={(e) => set("measure", e.target.value)} /></label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={v.specificOk} onChange={(e) => set("specificOk", e.target.checked)} />{t("الهدف يخص شيئًا محددًا (حكمك أنت)", "The goal targets one specific thing (your judgement)")}</label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={v.realisticOk} onChange={(e) => set("realisticOk", e.target.checked)} />{t("ممكن بالموارد المتاحة (حكمك أنت)", "Possible with the resources available (your judgement)")}</label>
        <div className="flex gap-2"><Button type="button" variant="outline" size="sm" onClick={() => setV(ar ? EX.ar : EX.en)}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => setV(EMPTY)}>{t("مسح", "Clear")}</Button></div>
      </div>
      <div className="space-y-3 self-start rounded-2xl border border-foreground/15 p-5" aria-live="polite">
        <div className="text-xs font-bold text-foreground/70">{t("النتيجة", "Result")}</div>
        {!touched ? <p className="text-sm">{t("اكتب هدفك لتظهر النتيجة.", "Write your goal to see the result.")}</p> : (<>
          <div className="text-4xl font-extrabold" dir="ltr">{r.count}/5 <span className="text-sm font-bold">{t("إشارات وُجدت", "signals found")}</span></div>
          <ul className="space-y-1">{(Object.keys(NAMES) as Crit[]).map((c) => <li key={c} className="flex items-center gap-2 text-sm font-semibold">{r.met[c] ? <Check className="size-4 text-emerald-600" aria-label={t("متحقق", "met")} /> : <X className="size-4 text-amber-600" aria-label={t("ناقص", "missing")} />}{ar ? NAMES[c].ar : NAMES[c].en}</li>)}</ul>
          {r.hints.map((h) => <p key={h.crit} className="text-sm text-amber-700 dark:text-amber-300"><b>{ar ? NAMES[h.crit].ar : NAMES[h.crit].en}:</b> {ar ? h.ar : h.en}</p>)}
          {r.rewrite && <div className="rounded-lg bg-foreground/5 p-3 text-sm"><div className="text-xs font-bold">{t("صياغتك مجمّعة", "Your wording, assembled")}</div>{r.rewrite}</div>}
          <div className="flex gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
        </>)}
        <p className="text-xs text-foreground/70">{t("القياس: يوجد رقم في النص فقط، وأي رقم يكفي حتى لو لا علاقة له بالقياس. الوقت: تاريخ أو رقم مع وحدة (كلمة «خلال» وحدها لا تكفي). هذه إشارات نصية وليست حكمًا على الجودة. المصدر: Doran, Management Review, نوفمبر 1981. ما تكتبه لا يُحفظ ولا يُرسل.", "Measurable: only checks that the text has a number, and any number passes even if unrelated to the measure. Time: a date or a number with a unit (the word \"by\" alone is not enough). These are text signals, not a quality verdict. Source: Doran, Management Review, Nov 1981. What you type is not saved or sent.")}</p>
      </div>
    </TwoStepGrid>
    </div>
  );
}
