import { useMemo, useState } from "react";
import { RotateCcw, FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { PHASES, evaluate, key, type Ans, type Answers } from "@/lib/toolkit/maturity";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";
import CoverageView from "./CoverageView";

const KEY = "toolkit.t6.v1";
const SAMPLE: Answers = Object.fromEntries([["awareness:0", "yes"], ["awareness:1", "yes"], ["awareness:2", "yes"], ["awareness:3", "yes"], ["foundation:0", "yes"], ["foundation:1", "yes"], ["foundation:2", "partly"], ["foundation:3", "no"], ["foundation:4", "no"], ["expansion:0", "no"]]) as Answers;
const valid = (v: unknown): v is Answers => !!v && typeof v === "object" && !Array.isArray(v) && Object.values(v as object).every((x) => x === "yes" || x === "partly" || x === "no" || x === "");

/** Tool 6. Device-only persistence. Phases and key actions follow the ATD CTDO Next model (translated or condensed by us); the scoring rule is ours. */
function Phases() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample";
  const [a, setA, clear] = usePersisted<Answers>(KEY, () => ({}), valid, prov !== null);
  const [busy, setBusy] = useState(false);
  const res = useMemo(() => evaluate(a), [a]);
  const set = (k: string, v: Ans) => { if (prov) setProv("adapted"); setA((x) => ({ ...x, [k]: x[k] === v ? "" : v })); };
  const A_LAB: Record<string, string> = { yes: t("نعم", "Yes"), partly: t("جزئيًا", "Partly"), no: t("لا", "No"), "": "-" };
  const pn = (id: string) => { const p = PHASES.find((x) => x.id === id)!; return ar ? p.ar : p.en; };
  const mark = prov === "sample" ? t(" (مثال تجريبي)", " (sample data)") : prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const title = t("مقياس نضج التطوير القائم على المهارات", "Skills-based talent development maturity scale");
  const head = [t("المرحلة", "Phase"), t("الإجراء", "Key action"), t("الإجابة", "Answer")];
  const rows = () => PHASES.flatMap((p) => p.actions.map((x, i) => [ar ? p.ar : p.en, ar ? x.ar : x.en, A_LAB[a[key(p.id, i)] ?? ""]]));
  const sum = res.phases.map((p) => `${pn(p.id)}: ${p.pct}%${p.met ? t(" (مكتملة)", " (all yes)") : ""}`);
  const workLine = res.working ? t("المرحلة التي تعمل فيها المنشأة الآن: ", "Phase the organization is working in: ") + pn(res.working) : "";
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook({ company: "" }, [
        { name: t("الإجابات", "Answers"), rtl: ar, title: title + mark, header: head, rows: rows(), widths: [16, 70, 12] },
        { name: t("الملخص", "Summary"), rtl: ar, title: workLine || title, header: [t("المرحلة", "Phase"), t("نعم", "Yes"), t("جزئيًا", "Partly"), t("لا", "No"), t("بلا إجابة", "Blank"), t("الإجراءات", "Actions"), t("الدرجة %", "Score %")], rows: res.phases.map((p, i) => [pn(p.id), p.yes, p.partly, p.no, p.blank, p.total, { formula: `ROUND((B${4 + i}+C${4 + i}/2)/F${4 + i}*100,0)` }]), widths: [16, 8, 10, 8, 12, 12, 12] },
      ]);
      const l = document.createElement("a"); l.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); l.download = "maturity-scale.xlsx"; l.click();
    } finally { setBusy(false); }
  };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("أجب عن كل إجراء في المراحل الخمس بـ نعم أو جزئيًا أو لا بحسب واقع منشأتك. تعرف بعدها المرحلة التي تعمل فيها المنشأة الآن والإجراءات الناقصة فيها.", "Answer each key action in the five phases with Yes, Partly or No for your organization as it is today. You then see the phase it is working in and the actions still missing there.")}</p>
        <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("بياناتك تُحفظ في هذا المتصفح وهذا الجهاز فقط، ولا تُرسل ولا تظهر على جهاز آخر. إن مسحت بيانات المتصفح تضيع.", "Your data is saved in this browser on this device only. It is not sent anywhere and does not appear on another device. Clearing browser data removes it.")}</p>
        {PHASES.map((p, pi) => (
          <section key={p.id} className="rounded-2xl border border-foreground/15 p-4">
            <h3 className="text-base font-bold">{pi + 1}. {ar ? p.ar : p.en} <span className="text-xs font-normal text-foreground/60" dir="ltr">{res.phases[pi].pct}%</span></h3>
            <p className="mb-3 text-xs text-foreground/70">{ar ? p.indAr : p.indEn}</p>
            <ul className="space-y-2">{p.actions.map((x, i) => { const k = key(p.id, i); return (
              <li key={k} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="min-w-0 flex-1">{ar ? x.ar : x.en}</span>
                <span className="flex gap-1" role="group" aria-label={ar ? x.ar : x.en}>{(["yes", "partly", "no"] as const).map((v) => (<Button key={v} type="button" size="sm" variant={a[k] === v ? "default" : "outline"} aria-pressed={a[k] === v} onClick={() => set(k, v)}>{A_LAB[v]}</Button>))}</span>
              </li>); })}</ul>
          </section>))}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => { setA(SAMPLE); setProv("sample"); }}>{t("جرّب مثالًا (لا يحفظ)", "Try an example (not saved)")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => { clear(); setProv(null); }}><RotateCcw className="size-4" />{t("مسح كل بياناتي", "Clear all my data")}</Button>
          <Button type="button" size="sm" disabled={busy || res.answered === 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" disabled={res.answered === 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>
        {prov && <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">{prov === "sample" ? t("هذا مثال تجريبي وليس بياناتك. لا يُحفظ.", "This is sample data, not yours. It is not saved.") : t("هذه إجابات معدَّلة من مثال تجريبي وقد يبقى فيها شيء منه. لا تُحفظ حتى تبدأ من جديد.", "These answers were adapted from a sample and may still contain parts of it. They are not saved until you start fresh.")}</p>}
        <div className="space-y-2 rounded-2xl border border-foreground/15 p-5" aria-live="polite">
          <div className="text-xs font-bold text-foreground/70">{t("النتيجة", "Result")}</div>
          {res.answered === 0 ? <p className="text-sm">{t("أجب عن إجراء واحد على الأقل لتظهر النتيجة.", "Answer at least one action to see the result.")}</p> : (<>
            <p className="text-sm font-bold">{workLine}</p>
            <ul className="text-sm">{res.phases.map((p) => <li key={p.id}>{pn(p.id)}: <bdi dir="ltr">{p.pct}%</bdi>{p.met ? t(" (كل الإجراءات نعم)", " (all actions Yes)") : ` (${t("نعم", "Yes")} ${p.yes}/${p.total})`}</li>)}</ul>
            {res.gaps.length > 0 && res.working && (<div className="text-sm"><b>{t("إجراءات لم تكتمل في مرحلة ", "Actions not yet Yes in the phase ")}{pn(res.working)}:</b><ul className="list-disc ps-5">{res.gaps.map((g) => { const x = PHASES.find((p) => p.id === g.phase)!.actions[g.index]; return <li key={g.index}>{ar ? x.ar : x.en} ({A_LAB[g.ans] === "-" ? t("بلا إجابة", "no answer") : A_LAB[g.ans]})</li>; })}</ul></div>)}
          </>)}
          <p className="text-xs text-foreground/70">{t("المراحل الخمس وإجراءاتها الرئيسية من نموذج النضج للتطوير القائم على المهارات الصادر عن CTDO Next التابعة لـ ATD، وقد ترجمناها واختصرناها. النموذج يخص التطوير القائم على المهارات وليس كل وظائف إدارة التدريب. قاعدة اعتبار المرحلة مكتملة (كل إجراءاتها نعم) والدرجة المئوية (جزئيًا بنصف نقطة) من وضعنا، فالمصدر لا يحدد طريقة تسجيل. الإجابات تقديرك أنت وليست تدقيقًا.", "The five phases and key actions come from the Skills-Based Talent Development Maturity Model by CTDO Next at ATD, translated and condensed by us. The model covers skills-based talent development, not every training management function. The rule that a phase is complete only when all its actions are Yes, and the percentage (Partly counts half), are ours: the source gives no scoring method. The answers are your own judgement, not an audit.")}</p>
        </div>
      </div>
      <PrintSheet title={title + mark} head={head} rows={rows()} sample={sample} extra={[workLine, ...sum].filter(Boolean)} />
    </div>
  );
}

/** Tool 6 has two views: the five maturity phases and a four-axis coverage view. Each keeps its own device-only data. */
export default function MaturityScale() {
  const { lang } = useI18n(); const ar = lang === "ar";
  const [view, setView] = useState<"phases" | "axes">("phases");
  const tabs: [typeof view, string, string][] = [["phases", "مراحل النضج الخمس", "Five maturity phases"], ["axes", "تغطية أربعة محاور", "Four-axis coverage"]];
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <div className="flex flex-wrap gap-2 print:hidden" role="group" aria-label={ar ? "العرض" : "View"}>
        {tabs.map(([k, a, e]) => <Button key={k} type="button" size="sm" variant={view === k ? "default" : "outline"} aria-pressed={view === k} onClick={() => setView(k)}>{ar ? a : e}</Button>)}
      </div>
      {view === "phases" ? <Phases /> : <CoverageView />}
    </div>
  );
}
