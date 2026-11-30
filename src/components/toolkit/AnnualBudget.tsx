import { useState } from "react";
import { FileSpreadsheet, Printer, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { CATS, EMPTY_LINE, evaluate, lineTotal, type Cat, type Line } from "@/lib/toolkit/budgetPlan";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";

type State = { limit: number; unitName: string; lines: Line[] };
const KEY = "toolkit.t39.v1";
const FRESH = (): State => ({ limit: 0, unitName: "", lines: [{ ...EMPTY_LINE }] });
const valid = (v: unknown): v is State => { const s = v as State; return !!s && typeof s.limit === "number" && typeof s.unitName === "string" && Array.isArray(s.lines) && s.lines.every((l) => l && typeof l.prog === "string" && typeof l.item === "string" && typeof l.month === "number" && typeof l.qty === "number" && typeof l.unit === "number" && CATS.some((c) => c.id === l.cat) && (l.actual === null || typeof l.actual === "number") && (l.need === undefined || typeof l.need === "string")); };
const MAR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const MEN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const num = (v: string) => (v === "" ? 0 : Math.max(0, Number(v) || 0));

/** Tool 39. Every amount is typed by the user: the tool supplies no prices, rates or currency. Saved on this device only; sample content is not saved. */
export default function AnnualBudget() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null);
  const [s, setS, clear] = usePersisted<State>(KEY, FRESH, valid, prov !== null);
  const [busy, setBusy] = useState(false);
  const edit = (f: (x: State) => State) => { setS(f); if (prov) setProv("adapted"); };
  const setLine = (i: number, q: Partial<Line>) => edit((x) => ({ ...x, lines: x.lines.map((l, j) => (j === i ? { ...l, ...q } : l)) }));
  const ev = evaluate(s.lines, s.limit);
  const mn = (i: number) => (ar ? MAR[i] : MEN[i]);
  const cn = (id: string) => { const c = CATS.find((x) => x.id === id); return c ? (ar ? c.ar : c.en) : id; };
  const f = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  const unit = s.unitName.trim();
  const mark = prov === "sample" ? t(" (مثال تجريبي)", " (sample)") : prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const monthHead = [t("الشهر", "Month"), t("المخطط", "Budgeted"), t("الفعلي", "Actual")];
  const monthRows = () => ev.byMonth.map((m, i) => [mn(i), f(m.budget), m.hasActual ? f(m.actual) : "-"]).filter((_, i) => ev.byMonth[i].budget > 0 || ev.byMonth[i].hasActual);
  const needTxt = [...ev.byNeed.keys()].some((k) => k !== "-") ? t("حسب الحاجة: ", "By need: ") + [...ev.byNeed.entries()].map(([k, v]) => `${k === "-" ? t("(بلا حاجة محددة)", "(no need given)") : k} ${f(v)}`).join(t("، ", ", ")) : "";
  const lineHead = [t("البرنامج", "Program"), t("الحاجة التي يخدمها", "Need served"), t("الشهر", "Month"), t("الفئة", "Category"), t("البند", "Item"), t("الكمية", "Quantity"), t("تكلفة الوحدة", "Unit cost"), t("المخطط", "Budgeted"), t("الفعلي", "Actual")];
  const lineRows = () => s.lines.map((l) => [l.prog || "-", (l.need ?? "").trim() || "-", mn(Math.min(12, Math.max(1, l.month)) - 1), cn(l.cat), l.item || "-", f(l.qty), f(l.unit), f(lineTotal(l)), l.actual === null ? "-" : f(l.actual)]);
  const limitTxt = ev.overLimit === null ? "" : ev.overLimit > 0 ? t(`المجموع المخطط يتجاوز الحد السنوي بمقدار ${f(ev.overLimit)}.`, `The budgeted total is ${f(ev.overLimit)} over the annual limit.`) : ev.overLimit === 0 ? t("المجموع المخطط يساوي الحد السنوي.", "The budgeted total equals the annual limit.") : t(`المجموع المخطط أقل من الحد السنوي بمقدار ${f(-ev.overLimit)}.`, `The budgeted total is ${f(-ev.overLimit)} under the annual limit.`);
  const totalTxt = t("مجموع المخطط: ", "Budgeted total: ") + f(ev.total) + (unit ? " " + unit : "");
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook({ company: "" }, [
        { name: t("البنود", "Lines"), rtl: ar, title: t("خطة وميزانية التدريب السنوية", "Annual training plan and budget") + mark + (unit ? ` (${unit})` : ""), header: lineHead, rows: lineRows(), widths: [24, 28, 12, 22, 28, 10, 14, 14, 14] },
        { name: t("الأشهر", "Months"), rtl: ar, title: t("المجموع حسب الشهر", "Total by month") + mark, header: monthHead, rows: monthRows(), widths: [16, 16, 16] },
        { name: t("الفئات", "Categories"), rtl: ar, title: t("المجموع حسب الفئة", "Total by category") + mark, header: [t("الفئة", "Category"), t("المخطط", "Budgeted")], rows: [...ev.byCat.entries()].map(([c, v]) => [cn(c), f(v)]), widths: [28, 16] },
        { name: t("الحاجات", "Needs"), rtl: ar, title: t("المجموع حسب الحاجة التي يخدمها البرنامج", "Total by need served") + mark, header: [t("الحاجة", "Need"), t("المخطط", "Budgeted")], rows: [...ev.byNeed.entries()].map(([c, v]) => [c, f(v)]), widths: [40, 16] },
        { name: t("البرامج", "Programs"), rtl: ar, title: t("المجموع حسب البرنامج", "Total by program") + mark, header: [t("البرنامج", "Program"), t("المخطط", "Budgeted")], rows: [...ev.byProg.entries()].map(([c, v]) => [c, f(v)]), widths: [32, 16] },
      ]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "annual-training-budget.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  const example = () => { setProv("sample"); setS({ limit: 1000, unitName: "", lines: [
    { prog: t("ورشة المقابلات", "Interview workshop"), need: t("ضعف مهارات المقابلة", "Weak interview skills"), month: 3, cat: "staff", item: t("أجر المدرب", "Trainer fee"), qty: 1, unit: 400, actual: null },
    { prog: t("ورشة المقابلات", "Interview workshop"), need: t("ضعف مهارات المقابلة", "Weak interview skills"), month: 3, cat: "learning", item: t("حقيبة المتدرب", "Participant workbook"), qty: 15, unit: 10, actual: null },
    { prog: t("برنامج التهيئة", "Induction program"), need: t("تهيئة الموظفين الجدد", "Onboarding new staff"), month: 6, cat: "venue", item: t("حجز القاعة", "Venue hire"), qty: 2, unit: 250, actual: null },
  ] }); };
  const lab = "block space-y-1 text-xs font-semibold";
  const sel = "h-10 w-full rounded-md border border-input bg-background px-2 text-sm";
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("أدخل بنود تكلفة برامج السنة: البرنامج والشهر والفئة والكمية وتكلفة الوحدة. تحسب الأداة مجموع كل بند وكل شهر وفئة وبرنامج، وتقارن بحد سنوي إن كتبته، وبالمبالغ الفعلية إن أدخلتها. كل الأرقام من إدخالك، والأداة لا تضع أسعارًا ولا عملة.", "Enter the cost lines of the year's programs: program, month, category, quantity and unit cost. The tool totals each line, month, category and program, compares with an annual limit if you type one, and with actual amounts if you enter them. Every number is yours: the tool supplies no prices or currency.")}</p>
        <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("ما تكتبه يُحفظ في هذا المتصفح وهذا الجهاز فقط ولا يُرسل. المثال التوضيحي لا يُحفظ.", "What you type is saved in this browser on this device only and is not sent anywhere. The illustrative example is not saved.")}</p>
        {prov && <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">{prov === "sample" ? t("هذا مثال تجريبي بأرقام توضيحية وليس بياناتك.", "This is a sample with illustrative numbers, not your data.") : t("هذه بيانات معدَّلة من مثال تجريبي وقد يبقى فيها نص أو أرقام منه. لا تُحفظ حتى تبدأ من جديد.", "This content was adapted from a sample and may still contain sample text or numbers. It is not saved until you start fresh.")}</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={lab}>{t("وحدة المبلغ (اختياري، مثل: ريال)", "Amount unit (optional, for example: SAR)")}<Input value={s.unitName} onChange={(e) => edit((x) => ({ ...x, unitName: e.target.value }))} /></label>
          <label className={lab}>{t("الحد السنوي (اختياري)", "Annual limit (optional)")}<Input type="number" min={0} value={s.limit || ""} onChange={(e) => edit((x) => ({ ...x, limit: num(e.target.value) }))} /></label>
        </div>
        <ol className="space-y-3">{s.lines.map((l, i) => (
          <li key={i} className="space-y-2 rounded-2xl border border-foreground/15 p-4">
            <div className="flex items-center justify-between"><span className="text-sm font-bold">{t(`البند ${i + 1}`, `Line ${i + 1}`)}</span>
              <Button type="button" variant="ghost" size="sm" aria-label={t("حذف", "Delete")} disabled={s.lines.length < 2} onClick={() => edit((x) => ({ ...x, lines: x.lines.filter((_, j) => j !== i) }))}><Trash2 className="size-4" /></Button></div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className={lab}>{t("البرنامج", "Program")}<Input value={l.prog} onChange={(e) => setLine(i, { prog: e.target.value })} /></label>
              <label className={lab}>{t("الحاجة التي يخدمها (اختياري)", "Need served (optional)")}<Input value={l.need ?? ""} onChange={(e) => setLine(i, { need: e.target.value })} /></label>
              <label className={lab}>{t("الشهر", "Month")}<select className={sel} value={l.month} onChange={(e) => setLine(i, { month: Number(e.target.value) })}>{Array.from({ length: 12 }, (_, k) => <option key={k} value={k + 1}>{mn(k)}</option>)}</select></label>
              <label className={lab}>{t("الفئة", "Category")}<select className={sel} value={l.cat} onChange={(e) => setLine(i, { cat: e.target.value as Cat })}>{CATS.map((c) => <option key={c.id} value={c.id}>{ar ? c.ar : c.en}</option>)}</select></label>
              <label className={lab}>{t("البند", "Item")}<Input value={l.item} onChange={(e) => setLine(i, { item: e.target.value })} /></label>
              <label className={lab}>{t("الكمية", "Quantity")}<Input type="number" min={0} value={l.qty || ""} onChange={(e) => setLine(i, { qty: num(e.target.value) })} /></label>
              <label className={lab}>{t("تكلفة الوحدة", "Unit cost")}<Input type="number" min={0} value={l.unit || ""} onChange={(e) => setLine(i, { unit: num(e.target.value) })} /></label>
              <label className={lab}>{t("الفعلي (اختياري)", "Actual (optional)")}<Input type="number" min={0} value={l.actual ?? ""} onChange={(e) => setLine(i, { actual: e.target.value === "" ? null : num(e.target.value) })} /></label>
              <p className="self-end text-sm font-bold">{t("المخطط: ", "Budgeted: ")}<bdi dir="ltr">{f(lineTotal(l))}</bdi></p>
            </div>
          </li>))}</ol>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant="outline" disabled={s.lines.length >= 60} onClick={() => edit((x) => ({ ...x, lines: [...x.lines, { ...EMPTY_LINE }] }))}><Plus className="size-4" />{t("أضف بندًا (الحد 60)", "Add line (max 60)")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={example}>{t("مثال توضيحي (ليس من بياناتك)", "Illustrative example (not your data)")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => { setProv(null); clear(); }}><RotateCcw className="size-4" />{t("ابدأ من جديد", "Start fresh")}</Button>
        </div>
        <div className="space-y-2 rounded-2xl border border-foreground/15 p-4" aria-live="polite">
          <h3 className="text-sm font-bold">{t("النتيجة", "Result")}</h3>
          <p className="text-sm font-semibold"><bdi>{totalTxt}</bdi></p>
          {limitTxt && <p className="text-sm">{limitTxt}</p>}
          {ev.hasActual && <p className="text-sm">{t("الفعلي للبنود المدخلة: ", "Actual for lines entered: ")}<bdi dir="ltr">{f(ev.actualTotal)}</bdi>{t("، الفرق عن المخطط لتلك البنود: ", ", difference from budget for those lines: ")}<bdi dir="ltr">{f(ev.variance)}</bdi></p>}
          {ev.missing > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">{t(`${ev.missing} بند ينقصه اسم البرنامج أو البند أو تكلفة الوحدة.`, `${ev.missing} line(s) lack a program, item or unit cost.`)}</p>}
          {needTxt && <p className="text-sm">{needTxt}</p>}
          <table className="w-full max-w-xl text-sm"><thead><tr>{monthHead.map((h) => <th key={h} className="text-start">{h}</th>)}</tr></thead><tbody>{monthRows().map((r, i) => <tr key={i}><td>{r[0]}</td><td><bdi dir="ltr">{r[1]}</bdi></td><td><bdi dir="ltr">{r[2]}</bdi></td></tr>)}</tbody></table>
          <div className="flex gap-2"><Button type="button" size="sm" disabled={busy || ev.total === 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
            <Button type="button" size="sm" disabled={ev.total === 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
        </div>
        <p className="text-xs text-foreground/70">{t("صيغة البند (الكمية × تكلفة الوحدة) وتجميع النفقات في فئات ومقارنة الفعلي بالمخطط من دليل «Prepare and monitor a training budget» (PNG EOSDP، 2006)، قرأنا نصه. الدليل يخص دورة قصيرة واحدة، أما توزيع البنود على أشهر السنة ومجاميع البرامج والحد السنوي فمن وضعنا. فئات الدليل تسع وأضفنا «أخرى». لا تضع الأداة أسعارًا ولا عملة ولا تقترح حدًّا.", "The line formula (quantity times unit cost), grouping of expenses into categories and comparing actual with budgeted come from the guide Prepare and monitor a training budget (PNG EOSDP, 2006), whose text we read. The guide covers one short course; spreading lines over the months of a year, program totals and the annual limit are ours. The guide has nine categories and we added Other. The tool supplies no prices or currency and suggests no limit.")}</p>
      </div>
      <PrintSheet title={t("خطة وميزانية التدريب السنوية", "Annual training plan and budget") + mark} head={lineHead} rows={lineRows()} sample={prov === "sample"} extra={[totalTxt, limitTxt, needTxt, t("حسب الشهر: ", "By month: ") + monthRows().map((r) => `${r[0]} ${r[1]}`).join(t("، ", ", ")), prov === "adapted" ? t("معدَّل من مثال تجريبي وقد يبقى فيه نص أو أرقام منه.", "Adapted from a sample and may still contain sample text or numbers.") : ""].filter(Boolean)} note={t("المصدر: \u2066PNG EOSDP, Prepare and monitor a training budget, 2006\u2069. توزيع البنود على الأشهر والمجاميع من وضعنا.", "Source: PNG EOSDP, Prepare and monitor a training budget, 2006. The month spread and totals are ours.")} />
    </div>
  );
}
