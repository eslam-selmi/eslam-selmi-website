import { useState } from "react";
import TwoStepGrid from "./TwoStepGrid";
import { FileSpreadsheet, Plus, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import PrintSheet from "./PrintSheet";
import { KINDS, MIX_SAMPLE, computeMix, type Act, type Kind } from "@/lib/toolkit/mix";
import ProvBanner from "./ProvBanner";

const blank = (): Act => ({ name: "", kind: "work", hours: "" });
/** Tool 27. Shows how your own learning hours split across three types, next to the 70/20/10 reference. A reference, not a target. Nothing is saved or sent. */
export default function MixPlanner() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [acts, setActs] = useState<Act[]>([blank(), blank(), blank()]); const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [busy, setBusy] = useState(false);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const edit = (f: (x: Act[]) => Act[]) => { if (prov) setProv("adapted"); setActs(f); };
  const set = (i: number, p: Partial<Act>) => edit((x) => x.map((a, j) => (j === i ? { ...a, ...p } : a)));
  const r = computeMix(acts); const touched = acts.some((a) => a.name.trim() || a.hours.trim());
  const title = t("موزّع ٧٠/٢٠/١٠", "70/20/10 mix") + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark);
  const kname = (k: Kind) => { const x = KINDS.find((y) => y.id === k)!; return ar ? x.ar : x.en; };
  const rows = () => KINDS.map((k) => [kname(k.id), `${r.hours[k.id]}`, r.shares[k.id] === null ? "" : `${r.shares[k.id]}%`, `${k.ref}%`, r.gapPts[k.id] === null ? "" : `${r.gapPts[k.id]! > 0 ? "+" : ""}${r.gapPts[k.id]}`]);
  const head = [t("النوع", "Type"), t("الساعات", "Hours"), t("حصتك", "Your share"), t("المرجع", "Reference"), t("الفرق (نقطة)", "Gap (points)")];
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const buf = await buildWorkbook({ company: "" }, [{ name: t("الموزّع", "Mix"), rtl: ar, title, header: head, rows: rows(), widths: [44, 12, 14, 12, 16] }, { name: t("الأنشطة", "Activities"), rtl: ar, title, header: [t("النشاط", "Activity"), t("النوع", "Type"), t("الساعات", "Hours")], rows: acts.filter((a) => a.name.trim() || a.hours.trim()).map((a) => [a.name, kname(a.kind), a.hours]), widths: [44, 44, 12] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "learning-mix.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <TwoStepGrid className="print:block" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <div className="space-y-3 print:hidden">
        <p className="text-sm text-foreground/80">{t("اكتب أنشطة تعلمك المخطط لها، ونوع كل نشاط وساعاته. ترى كيف تتوزع ساعاتك مقارنة بنسب 70/20/10.", "List your planned learning activities with a type and hours for each. You see how your hours split compared with 70/20/10.")}</p>
        {acts.map((a, i) => (
          <div key={i} className="grid grid-cols-3 gap-2 rounded-lg border border-foreground/10 p-2">
            <label className="col-span-3 text-xs font-semibold">{t("النشاط", "Activity")}<Input value={a.name} onChange={(e) => set(i, { name: e.target.value })} /></label>
            <label className="col-span-2 text-xs font-semibold">{t("النوع", "Type")}<select className="mt-1 h-10 w-full rounded-md border border-input bg-background px-2 text-sm" value={a.kind} onChange={(e) => set(i, { kind: e.target.value as Kind })}>{KINDS.map((k) => <option key={k.id} value={k.id}>{ar ? k.ar : k.en}</option>)}</select></label>
            <label className="text-xs font-semibold">{t("الساعات", "Hours")}<Input dir="ltr" inputMode="decimal" value={a.hours} onChange={(e) => set(i, { hours: e.target.value })} /></label>
            <Button type="button" variant="ghost" size="icon" className="col-span-3 justify-self-end" aria-label={t("حذف", "Remove")} onClick={() => edit((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : x))}><Trash2 className="size-4" /></Button>
          </div>))}
        <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={() => edit((x) => [...x, blank()])}><Plus className="size-4" />{t("نشاط", "Activity")}</Button><Button type="button" variant="outline" size="sm" onClick={() => { setActs(ar ? MIX_SAMPLE.ar : MIX_SAMPLE.en); setProv("sample"); }}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => { setActs([blank(), blank(), blank()]); setProv(null); }}>{t("مسح", "Clear")}</Button></div>
      </div>
      <div className="space-y-3 self-start rounded-2xl border border-foreground/15 p-5 print:hidden" aria-live="polite">
        <h2 className="text-lg font-extrabold">{title}</h2>
        {!touched || r.total === 0 ? <p className="text-sm">{t("اكتب ساعات أنشطتك لتظهر النتيجة.", "Enter hours for your activities to see the result.")}</p> : (<>
          <div className="space-y-2">{KINDS.map((k) => (
            <div key={k.id} className="text-sm"><div className="flex justify-between gap-2"><span>{kname(k.id)}</span><span className="font-bold" dir="ltr">{r.shares[k.id]}% <span className="font-normal text-foreground/70">/ {k.ref}%</span></span></div>
              <div className="mt-1 h-2 rounded bg-foreground/10" dir="ltr"><div className="h-2 rounded bg-accent" style={{ width: `${r.shares[k.id]}%` }} /></div></div>))}</div>
          <p className="text-sm">{t("الإجمالي", "Total")}: <bdi dir="ltr">{r.total}</bdi> {t("ساعة", "hours")}</p>
          {r.ignored > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">{t(`${r.ignored} نشاط بلا ساعات صالحة لم يُحتسب.`, `${r.ignored} activity without valid hours was not counted.`)}</p>}
          <div className="flex gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
        </>)}
        <p className="text-xs text-foreground/70">{t("المرجع 70/20/10 مأخوذ من بحث مركز القيادة الإبداعية (CCL) «دروس الخبرة»، وهو يصفه بأنه إرشاد لتطوير المديرين. معهد 70:20:10 نفسه يقول إن الأرقام ليست للأخذ الحرفي. لذلك هو مرجع للمقارنة وليس هدفًا ولا حكمًا على خطتك. الأمثلة تجريبية ولا يُحفظ شيء.", "The 70/20/10 reference comes from the Center for Creative Leadership's Lessons of Experience research, which describes it as a guideline for developing managers. The 70:20:10 Institute itself says the numbers are not meant to be taken literally. So it is a reference to compare with, not a target and not a verdict on your plan. Examples are sample data and nothing is saved.")}</p>
      </div>
      {touched && <PrintSheet title={title} head={head} rows={rows()} note={t("مرجع 70/20/10 من بحث مركز القيادة الإبداعية (CCL)، وهو للمقارنة وليس هدفًا ولا حكمًا على خطتك.", "The 70/20/10 reference is from Center for Creative Leadership research. It is for comparison, not a target or a verdict on your plan.")} />}
    </TwoStepGrid>
  );
}
