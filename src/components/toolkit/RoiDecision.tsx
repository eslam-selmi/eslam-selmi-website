import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import type { RoiForm } from "@/lib/toolkit/roi";
import { SENS_BEN, SENS_ISO, baseOf, breakEven, fundedView, scenarioRow, sensitivity, summaryLines, verdict, type Scenario } from "@/lib/toolkit/roiAnalysis";

export const START_SCENARIOS: Scenario[] = [
  { id: "cons", costPct: "110", benefitPct: "70", isoPct: "" },
  { id: "exp", costPct: "100", benefitPct: "100", isoPct: "" },
  { id: "opt", costPct: "95", benefitPct: "120", isoPct: "" },
];
export const SCENARIO_NAMES: Record<string, [string, string]> = { cons: ["متحفظ", "Conservative"], exp: ["المتوقع", "Expected"], opt: ["متفائل", "Optimistic"] };

/** Decision layer for tool 14: plain-words reading, break-even, what-if scenarios, and a sensitivity grid. All arithmetic on the user's entries. */
export default function RoiDecision({ f, cur, sc, setSc }: { f: RoiForm; cur: string; sc: Scenario[]; setSc: (u: (x: Scenario[]) => Scenario[]) => void }) {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [fund, setFund] = useState("");
  const [tab, setTab] = useState<"read" | "be" | "sc" | "sens">("read");
  const base = useMemo(() => baseOf(f), [f]);
  const fmt = (n: number) => n.toLocaleString(ar ? "ar-SA-u-nu-latn" : "en-US", { maximumFractionDigits: 2 });
  if (!base) return null;
  const u = cur.trim() ? ` ${cur.trim()}` : "";
  const be = breakEven(base), v = verdict(base);
  const lines = summaryLines(base, cur, fmt);
  const rows = sc.map((s) => ({ s, r: scenarioRow(base, s) }));
  const data = rows.filter((x) => x.r).map((x) => ({ name: SCENARIO_NAMES[x.s.id][ar ? 0 : 1], roi: x.r!.roiPct }));
  const grid = sensitivity(base);
  const set = (id: string, k: keyof Scenario, val: string) => setSc((x) => x.map((s) => (s.id === id ? { ...s, [k]: val } : s)));
  const vText = v === "below" ? t("دون التعادل", "Below break-even") : `${t("هامش فوق التعادل", "Margin above break-even")} ${fmt(be.marginPct ?? 0)}%`;
  const num = "px-2 py-1.5 text-end";
  return (
    <div className="rounded-2xl border border-foreground/10 bg-card" data-testid="roi-decision">
      <div role="tablist" aria-label={t("قرار البرنامج", "Program decision")} className="print:hidden grid grid-cols-4 gap-1 border-b border-foreground/10 p-2">
        {([["read", t("القراءة", "Reading")], ["be", t("التعادل", "Break-even")], ["sc", t("سيناريوهات", "Scenarios")], ["sens", t("حساسية", "Sensitivity")]] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-xl px-1.5 py-2 text-xs font-bold sm:px-3.5 sm:text-sm ${tab === k ? "bg-foreground text-background" : "hover:bg-foreground/[0.06]"}`}>{l}</button>))}
      </div>
      <div role="tabpanel" hidden={tab !== "read"} className={`p-5 ${tab === "read" ? "" : "print:block"}`} style={tab !== "read" ? undefined : undefined}>
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold">{t("قراءة النتيجة", "What the result means")}</h3>
          <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${v === "below" ? "bg-red-100 text-red-900" : "bg-foreground/10 text-foreground"}`} data-testid="roi-verdict">{vText}</span></div>
        <ul className="mt-3 space-y-2 text-sm leading-7">{lines.map((l, i) => <li key={i}>{l[ar ? 0 : 1]}</li>)}</ul>
        <div className="mt-4 rounded-xl border border-foreground/10 p-4 print:hidden" data-testid="roi-funding">
          <p className="text-sm font-extrabold">{t("إن تحمّل طرف آخر جزءًا من التكلفة", "If someone else pays part of the cost")}</p>
          <label className="mt-2 block text-sm font-semibold">{t("المبلغ المغطى من جهة أخرى (تكتبه أنت)", "Amount covered by another party (you enter it)")}<Input inputMode="decimal" dir="ltr" className="mt-1 max-w-xs" value={fund} onChange={(e) => setFund(e.target.value)} /></label>
          {(() => { if (!fund.trim()) return null; const fv = fundedView(base, fund);
            if (!fv) return <p className="mt-2 text-xs text-foreground/60" data-testid="roi-funding-none">{t("اكتب رقمًا غير سالب أقل من التكلفة الكاملة.", "Enter a non-negative number below the full cost.")}</p>;
            return (<dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm" data-testid="roi-funding-out"><dt className="text-foreground/70">{t("حصة مؤسستك من التكلفة", "Your organisation's share of the cost")}</dt><dd className="font-bold"><bdi dir="ltr">{fmt(fv.ownCost)}{u}</bdi></dd><dt className="text-foreground/70">{t("صافي العائد بعد حصة مؤسستك", "Net benefit after your share")}</dt><dd className="font-bold"><bdi dir="ltr">{fmt(fv.net)}{u}</bdi></dd><dt className="text-foreground/70">{t("BCR على حصة مؤسستك", "BCR on your share")}</dt><dd className="font-bold"><bdi dir="ltr">{fmt(fv.bcr)}</bdi></dd><dt className="text-foreground/70">{t("ROI على حصة مؤسستك", "ROI on your share")}</dt><dd className="font-bold"><bdi dir="ltr">{fmt(fv.roiPct)}%</bdi></dd></dl>); })()}
          <p className="mt-2 text-xs text-foreground/60">{t("هذا عرض من عندنا لحصة المؤسسة فقط. نتيجة ROI الأساسية أعلاه تبقى على التكلفة الكاملة كما في منهج معهد ROI، ولا يدخل هذا العرض في Excel أو الطباعة.", "This is our own view of the organisation's share only. The main ROI result above stays on the full cost, as in the ROI Institute method. This view is not in the Excel or print output.")}</p>
        </div>
      </div>
      <div role="tabpanel" hidden={tab !== "be"} className={`p-5 ${tab === "be" ? "" : "print:block"}`} style={tab !== "be" ? undefined : undefined}>
        <h3 className="font-extrabold">{t("نقطة التعادل", "Break-even")}</h3>
        <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm">
          <dt>{t("أعلى تكلفة يتحملها العائد المنسوب الحالي", "Highest cost the current attributed benefit can carry")}</dt><dd className="font-bold" dir="ltr">{fmt(be.maxCost)}{u}</dd>
          <dt>{t("قيمة التحسن الإجمالية اللازمة بنسبة العزل الحالية", "Total improvement value needed at the current isolation")}</dt><dd className="font-bold" dir="ltr">{be.benefitNeeded === null ? "-" : `${fmt(be.benefitNeeded)}${u}`}</dd>
          <dt>{t("أقل نسبة عزل تعادل التكلفة بقيمة التحسن الحالية", "Lowest isolation that covers the cost at the current improvement value")}</dt><dd className="font-bold" dir="ltr">{be.isoNeeded === null ? "-" : `${fmt(be.isoNeeded)}%`}</dd>
        </dl>
        <p className="mt-2 text-xs text-foreground/60">{t("تصح هذه الأرقام على هذا النموذج فقط: تكلفة ثابتة وقيمة تحسن واحدة. لا تحسب الأداة تغير التكلفة مع عدد المتدربين.", "These figures hold for this model only: a fixed cost and one improvement value. The tool does not model cost changing with the number of trainees.")}</p>
      </div>
      <div role="tabpanel" hidden={tab !== "sc"} className={`p-5 ${tab === "sc" ? "" : "print:block"}`} style={tab !== "sc" ? undefined : undefined}>
        <h3 className="font-extrabold">{t("سيناريوهات ماذا لو", "What-if scenarios")}</h3>
        <p className="mt-1 text-xs text-foreground/60">{t("النسب أدناه افتراضات تجريبية قابلة للتعديل وليست توقعات: ١٠٠ تعني نفس الرقم المدخل. اترك العزل فارغًا ليبقى كما أدخلته.", "The percentages below are editable what-if settings, not forecasts: 100 means the number you entered. Leave isolation empty to keep yours.")}</p>
        <div className="mt-3 hidden overflow-x-auto sm:block"><table className="w-full text-sm">
          <thead><tr className="text-start"><th className="px-2 py-1.5 text-start">{t("السيناريو", "Scenario")}</th><th className={num}>{t("التكلفة %", "Cost %")}</th><th className={num}>{t("العائد %", "Benefit %")}</th><th className={num}>{t("العزل %", "Isolation %")}</th><th className={num}>{t("التكلفة", "Cost")}</th><th className={num}>{t("العائد المنسوب", "Attributed")}</th><th className={num}>{t("الصافي", "Net")}</th><th className={num}>BCR</th><th className={num}>ROI %</th></tr></thead>
          <tbody>{rows.map(({ s, r }) => (
            <tr key={s.id} className="border-t border-foreground/10">
              <th className="px-2 py-1.5 text-start font-semibold">{SCENARIO_NAMES[s.id][ar ? 0 : 1]}</th>
              {(["costPct", "benefitPct", "isoPct"] as const).map((k) => <td key={k} className="px-1 py-1"><Input aria-label={`${SCENARIO_NAMES[s.id][ar ? 0 : 1]} ${k}`} className="h-8 w-20 text-end" dir="ltr" inputMode="decimal" value={s[k]} placeholder={k === "isoPct" ? String(base.iso) : ""} onChange={(e) => set(s.id, k, e.target.value)} /></td>)}
              {r ? <><td className={num} dir="ltr">{fmt(r.cost)}</td><td className={num} dir="ltr">{fmt(r.attributed)}</td><td className={num} dir="ltr">{fmt(r.net)}</td><td className={num} dir="ltr">{fmt(r.bcr)}</td><td className={`${num} font-bold`} dir="ltr" data-testid={`roi-sc-${s.id}`}>{fmt(r.roiPct)}</td></>
                : <td colSpan={5} className="px-2 py-1.5 text-xs text-amber-700">{t("قيمة غير صالحة: أدخل نسبة غير سالبة (العزل حتى ١٠٠)", "Invalid value: enter a non-negative percentage (isolation up to 100)")}</td>}
            </tr>))}</tbody></table></div>
        <div className="mt-3 space-y-3 sm:hidden print:hidden" data-testid="roi-sc-cards">
          {rows.map(({ s, r }) => (
            <div key={s.id} className="rounded-xl border border-foreground/10 p-3">
              <p className="font-bold">{SCENARIO_NAMES[s.id][ar ? 0 : 1]}</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(["costPct", "benefitPct", "isoPct"] as const).map((k) => <label key={k} className="text-xs font-semibold">{k === "costPct" ? t("التكلفة %", "Cost %") : k === "benefitPct" ? t("العائد %", "Benefit %") : t("العزل %", "Isolation %")}
                  <Input className="mt-1 h-9 text-end" dir="ltr" inputMode="decimal" value={s[k]} placeholder={k === "isoPct" ? String(base.iso) : ""} onChange={(e) => set(s.id, k, e.target.value)} /></label>)}
              </div>
              {r ? <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-sm"><dt>{t("التكلفة", "Cost")}</dt><dd className="text-end font-semibold" dir="ltr">{fmt(r.cost)}</dd><dt>{t("العائد المنسوب", "Attributed")}</dt><dd className="text-end font-semibold" dir="ltr">{fmt(r.attributed)}</dd><dt>{t("الصافي", "Net")}</dt><dd className="text-end font-semibold" dir="ltr">{fmt(r.net)}</dd><dt>BCR</dt><dd className="text-end font-semibold" dir="ltr">{fmt(r.bcr)}</dd><dt className="font-bold">ROI %</dt><dd className="text-end font-extrabold" dir="ltr">{fmt(r.roiPct)}</dd></dl>
                : <p className="mt-2 text-xs text-amber-700">{t("قيمة غير صالحة: أدخل نسبة غير سالبة (العزل حتى ١٠٠)", "Invalid value: enter a non-negative percentage (isolation up to 100)")}</p>}
            </div>))}
        </div>
        {data.length > 0 && <div className="mt-4 h-52" dir="ltr" role="img" aria-label={t("ROI لكل سيناريو", "ROI by scenario")}><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} unit="%" /><Tooltip formatter={(x: number) => `${fmt(x)}%`} /><ReferenceLine y={0} stroke="#0b2a4a" />
          <Bar dataKey="roi" isAnimationActive={false}>{data.map((d, i) => <Cell key={i} fill={d.roi < 0 ? "#dc2626" : "#14b8a6"} />)}</Bar></BarChart></ResponsiveContainer></div>}
      </div>
      <div role="tabpanel" hidden={tab !== "sens"} className={`p-5 ${tab === "sens" ? "" : "print:block"}`} style={tab !== "sens" ? undefined : undefined}>
        <h3 className="font-extrabold">{t("حساسية ROI للعائد والعزل", "ROI sensitivity to benefit and isolation")}</h3>
        <p className="mt-1 text-xs text-foreground/60">{t("الصفوف نسبة العزل والأعمدة نسبة من قيمة التحسن المدخلة. الخطوات للعرض فقط وليست توقعات. الخلية السالبة تعني أن البرنامج لا يغطي تكلفته.", "Rows are isolation, columns are a percentage of the improvement value you entered. The steps are for display, not forecasts. A negative cell means the program does not cover its cost.")}</p>
        <div className="mt-3 overflow-x-auto"><table className="w-full text-sm" data-testid="roi-sens">
          <thead><tr><th className="px-2 py-1.5 text-start">{t("العزل ↓ / العائد →", "Isolation ↓ / Benefit →")}</th>{SENS_BEN.map((b) => <th key={b} className={num} dir="ltr">{b}%</th>)}</tr></thead>
          <tbody>{SENS_ISO.map((io, i) => <tr key={io} className="border-t border-foreground/10"><th className="px-2 py-1.5 text-start" dir="ltr">{io}%</th>
            {grid[i].map((x, j) => <td key={j} className={`${num} ${x < 0 ? "bg-red-50 font-bold text-red-800" : ""}`} dir="ltr">{fmt(x)}%{x < 0 ? " ▼" : ""}</td>)}</tr>)}</tbody></table></div>
      </div>
    </div>
  );
}
