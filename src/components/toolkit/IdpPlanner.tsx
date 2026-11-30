import { useState } from "react";
import TwoStepGrid from "./TwoStepGrid";
import { FileSpreadsheet, Plus, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { IDP_SAMPLE, computeIdp, type IdpRow } from "@/lib/toolkit/idp";
import ProvBanner from "./ProvBanner";

const blank = (): IdpRow => ({ skill: "", action: "", measure: "", due: "", review: "" });
/** Tool 26. A development plan in rows: target skill, action, success measure, due date, review date. Checks completeness and date order only. Nothing is saved or sent. */
export default function IdpPlanner() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [goal, setGoal] = useState(""); const [role, setRole] = useState(""); const [rows, setRows] = useState<IdpRow[]>([blank(), blank()]); const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [busy, setBusy] = useState(false);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const edit = (f: (x: IdpRow[]) => IdpRow[]) => { if (prov) setProv("adapted"); setRows(f); };
  const set = (i: number, p: Partial<IdpRow>) => edit((x) => x.map((a, j) => (j === i ? { ...a, ...p } : a)));
  const r = computeIdp({ goal, role, rows }); const touched = r.filled.length > 0 || goal.trim() !== "";
  const title = t("خطة التطوير الفردي", "Individual development plan") + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark);
  const head = [t("المهارة المستهدفة", "Target skill"), t("الإجراء", "Action"), t("مؤشر النجاح", "Success measure"), t("الموعد", "Due"), t("المراجعة", "Review")];
  const body = () => r.filled.map((x) => [x.skill, x.action, x.measure, x.due, x.review]);
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const buf = await buildWorkbook({ company: "" }, [{ name: t("الخطة", "Plan"), rtl: ar, title: `${title}: ${goal}`, header: head, rows: body(), widths: [28, 40, 36, 14, 14] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "development-plan.xlsx"; a.click(); } finally { setBusy(false); } };
  const lab = (k: string) => ({ skill: t("المهارة", "skill"), action: t("الإجراء", "action"), measure: t("مؤشر النجاح", "success measure"), due: t("الموعد", "due date") } as Record<string, string>)[k];
  return (
    <TwoStepGrid className="" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <div className="space-y-3 print:hidden">
        <p className="text-sm text-foreground/80">{t("اكتب هدفك المهني ثم صفًّا لكل مهارة: الإجراء، ومؤشر النجاح، والموعد، وموعد المراجعة.", "Write your career goal, then one row per skill: the action, the success measure, the due date and a review date.")}</p>
        <label className="block text-xs font-semibold">{t("الهدف المهني", "Career goal")}<Input value={goal} onChange={(e) => { if (prov) setProv("adapted"); setGoal(e.target.value); }} /></label>
        <label className="block text-xs font-semibold">{t("الدور الحالي (اختياري)", "Current role (optional)")}<Input value={role} onChange={(e) => { if (prov) setProv("adapted"); setRole(e.target.value); }} /></label>
        {rows.map((a, i) => (
          <div key={i} className="grid grid-cols-2 gap-2 rounded-lg border border-foreground/10 p-2">
            <label className="col-span-2 text-xs font-semibold">{head[0]}<Input value={a.skill} onChange={(e) => set(i, { skill: e.target.value })} /></label>
            <label className="col-span-2 text-xs font-semibold">{head[1]}<Input value={a.action} onChange={(e) => set(i, { action: e.target.value })} /></label>
            <label className="col-span-2 text-xs font-semibold">{head[2]}<Input value={a.measure} onChange={(e) => set(i, { measure: e.target.value })} /></label>
            <label className="text-xs font-semibold">{head[3]}<Input type="date" dir="ltr" value={a.due} onChange={(e) => set(i, { due: e.target.value })} /></label>
            <label className="text-xs font-semibold">{head[4]}<Input type="date" dir="ltr" value={a.review} onChange={(e) => set(i, { review: e.target.value })} /></label>
            <Button type="button" variant="ghost" size="icon" className="col-span-2 justify-self-end" aria-label={t("حذف", "Remove")} onClick={() => edit((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : x))}><Trash2 className="size-4" /></Button>
          </div>))}
        <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={() => edit((x) => [...x, blank()])}><Plus className="size-4" />{t("مهارة", "Skill")}</Button><Button type="button" variant="outline" size="sm" onClick={() => { const s = ar ? IDP_SAMPLE.ar : IDP_SAMPLE.en; setGoal(s.goal); setRole(s.role); setRows(s.rows); setProv("sample"); }}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => { setGoal(""); setRole(""); setRows([blank(), blank()]); setProv(null); }}>{t("مسح", "Clear")}</Button></div>
      </div>
      <div className="space-y-3 self-start rounded-2xl border border-foreground/15 p-5" aria-live="polite">
        <h2 className="text-lg font-extrabold print:hidden">{title}</h2>
        {!touched ? <p className="text-sm">{t("اكتب هدفك وصفًّا واحدًا على الأقل لتظهر الخطة.", "Enter your goal and at least one row to see the plan.")}</p> : (<>
          {goal.trim() && <p className="text-sm print:hidden"><span className="font-semibold">{t("الهدف", "Goal")}:</span> {goal}{role.trim() ? <span className="text-foreground/70"> ({role})</span> : null}</p>}
          <ol className="space-y-2 text-sm print:hidden">{r.filled.map((x, i) => { const c = r.checks[i]; return (
            <li key={i} className="rounded-lg border border-foreground/10 p-2"><div className="font-semibold">{x.skill || "-"}</div><div>{x.action}</div><div className="text-foreground/70">{x.measure}</div>
              <div className="mt-1 flex justify-between gap-2 text-xs"><span>{t("الموعد", "Due")}: <bdi dir="ltr">{x.due || "-"}</bdi></span><span>{t("المراجعة", "Review")}: <bdi dir="ltr">{x.review || "-"}</bdi></span></div>
              {c.missing.length > 0 && <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">{t("ناقص: ", "Missing: ")}{c.missing.map(lab).join(t("، ", ", "))}</p>}
              {c.badDate && <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">{t("تاريخ غير صالح.", "A date is not valid.")}</p>}
              {c.reviewAfterDue && <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">{t("موعد المراجعة بعد موعد الإنجاز.", "The review date is after the due date.")}</p>}
            </li>); })}</ol>
          <p className="text-sm print:hidden">{t("صفوف مكتملة", "Complete rows")}: <bdi dir="ltr">{r.complete}</bdi> / <bdi dir="ltr">{r.filled.length}</bdi>{r.goalMissing ? t(". الهدف المهني فارغ.", ". The career goal is empty.") : ""}</p>
          <div className="flex gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
          <div className="hidden print:block">
            <h1 className="text-xl font-extrabold">{t("خطة التطوير الفردي", "Individual development plan")}</h1>
            <p className="mt-1 text-sm"><b>{t("الهدف المهني", "Career goal")}:</b> {goal || "..............................."}</p>
            <p className="text-sm"><b>{t("الدور الحالي", "Current role")}:</b> {role || "..............................."}</p>
            <table className="mt-3 w-full border-collapse text-sm"><thead><tr>{head.map((h) => <th key={h} className="border border-foreground/40 px-2 py-1 text-start">{h}</th>)}</tr></thead><tbody>{body().map((x, i) => <tr key={i}>{x.map((c, j) => <td key={j} className="border border-foreground/40 px-2 py-1 align-top" dir={j > 2 ? "ltr" : undefined} style={j > 2 ? { whiteSpace: "nowrap" } : undefined}>{c}</td>)}</tr>)}</tbody></table>
            <div style={{ breakBefore: "page" }} className="space-y-6 pt-2">
              <h2 className="text-lg font-extrabold">{t("المتابعة والمراجعة", "Support and review")}</h2>
              {[t("الدعم المطلوب (من المدير أو غيره)", "Support needed (from a manager or others)"), t("العقبات المتوقعة", "Obstacles to expect"), t("ملاحظات المراجعة", "Review notes"), t("القرارات بعد المراجعة", "Decisions after the review")].map((q) => (
                <div key={q}><p className="text-sm font-semibold">{q}</p><div className="mt-2 space-y-5">{[0, 1, 2].map((k) => <div key={k} className="border-b border-foreground/40" />)}</div></div>))}
              <div className="grid grid-cols-2 gap-8 pt-4 text-sm"><div className="border-t border-foreground/40 pt-1">{t("الموظف / التاريخ", "Employee / date")}</div><div className="border-t border-foreground/40 pt-1">{t("المدير / التاريخ", "Manager / date")}</div></div>
            </div>
          </div>
        </>)}
        <p className="text-xs text-foreground/70 print:hidden">{t("الأداة تتحقق من اكتمال الصفوف وترتيب التواريخ فقط. لا تحكم على صحة المهارة أو الإجراء. الأمثلة تجريبية ولا يُحفظ شيء، فاطبع الخطة أو صدّرها.", "The tool checks only that rows are complete and dates are in order. It does not judge whether a skill or action is right. Examples are sample data and nothing is saved, so print or export your plan.")}</p>
      </div>
    </TwoStepGrid>
  );
}
