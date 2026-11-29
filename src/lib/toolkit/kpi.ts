/** Pure logic for the KPI designer (tool 7). No I/O so it can be unit tested. */
export type KpiForm = {
  goal: string; name: string; definition: string;
  calc: "ratio" | "count" | "average" | "sum";
  numerator: string; denominator: string; unit: string;
  direction: "higher" | "lower";
  baseline: string; target: string;
  frequency: "weekly" | "monthly" | "quarterly" | "yearly";
  owner: string; source: string; kind: "lead" | "lag";
};
export const EMPTY_KPI: KpiForm = {
  goal: "", name: "", definition: "", calc: "ratio", numerator: "", denominator: "", unit: "%", direction: "higher",
  baseline: "", target: "", frequency: "monthly", owner: "", source: "", kind: "lag",
};
export type Issue = { field: keyof KpiForm; level: "error" | "warn"; ar: string; en: string };

/** Parses a number typed in Arabic-Indic or Latin digits, with an Arabic or Latin decimal sign. Returns null if not a number. */
export function parseNum(s: string): number | null {
  const t = s.trim()
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
    .replace(/[\u066B,]/g, ".").replace(/٬/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

export function validateKpi(f: KpiForm): Issue[] {
  const out: Issue[] = [];
  const req = (field: keyof KpiForm, ar: string, en: string) => { if (!String(f[field]).trim()) out.push({ field, level: "error", ar, en }); };
  req("goal", "اكتب هدف العمل الذي يخدمه المؤشر", "Write the business goal this indicator serves");
  req("name", "اكتب اسم المؤشر", "Write the indicator name");
  req("definition", "اكتب تعريف المؤشر: ماذا يقيس بالضبط؟", "Define what exactly it measures");
  req("owner", "حدد مسؤول المؤشر", "Name the owner");
  req("source", "حدد مصدر البيانات", "State the data source");
  if (f.name.trim() && f.name.trim().split(/\s+/).length > 12) out.push({ field: "name", level: "warn", ar: "الاسم طويل، اجعله أقل من ١٢ كلمة", en: "Name is long, keep it under 12 words" });
  if (f.definition.trim() && f.definition.trim().split(/\s+/).length < 5) out.push({ field: "definition", level: "warn", ar: "التعريف قصير جدًا، وضّح ما يُحتسب وما لا يُحتسب", en: "Definition is very short, say what is and is not counted" });
  if (f.calc === "ratio") {
    req("numerator", "اكتب البسط (ماذا نعدّ؟)", "Write the numerator (what is counted)");
    req("denominator", "اكتب المقام (من أي عدد نقيس؟)", "Write the denominator (out of what)");
  } else req("numerator", "اكتب ما يُحتسب في المعادلة", "Write what the formula counts");
  const b = parseNum(f.baseline), t = parseNum(f.target);
  if (!f.target.trim()) out.push({ field: "target", level: "error", ar: "حدد المستهدف رقمًا", en: "Set the target as a number" });
  else if (t === null) out.push({ field: "target", level: "error", ar: "المستهدف يجب أن يكون رقمًا", en: "Target must be a number" });
  if (f.baseline.trim() && b === null) out.push({ field: "baseline", level: "error", ar: "خط الأساس يجب أن يكون رقمًا", en: "Baseline must be a number" });
  if (b !== null && t !== null) {
    if (b === t) out.push({ field: "target", level: "error", ar: "المستهدف يساوي خط الأساس، فلا يوجد تحسن مطلوب", en: "Target equals baseline, so no improvement is asked" });
    else if (f.direction === "higher" && t < b) out.push({ field: "target", level: "error", ar: "الاتجاه «الأعلى أفضل» لكن المستهدف أقل من خط الأساس", en: "Direction is higher is better but target is below baseline" });
    else if (f.direction === "lower" && t > b) out.push({ field: "target", level: "error", ar: "الاتجاه «الأقل أفضل» لكن المستهدف أعلى من خط الأساس", en: "Direction is lower is better but target is above baseline" });
  }
  if (f.unit === "%" && ((t !== null && (t < 0 || t > 100)) || (b !== null && (b < 0 || b > 100))))
    out.push({ field: "target", level: "warn", ar: "الوحدة نسبة مئوية لكن القيمة خارج ٠ إلى ١٠٠", en: "Unit is percent but a value is outside 0 to 100" });
  return out;
}
export const hasErrors = (issues: Issue[]) => issues.some((i) => i.level === "error");

/**
 * Achievement % for a measured value. Convention used by this tool (stated on the page, not an external standard):
 * with a baseline, progress is the share of the distance from baseline to target covered, clamped to 0..100+;
 * without a baseline, higher-is-better = value/target and lower-is-better = target/value.
 */
export function achievement(f: Pick<KpiForm, "baseline" | "target" | "direction">, value: number): number | null {
  const t = parseNum(f.target), b = parseNum(f.baseline);
  if (t === null) return null;
  if (b !== null) {
    if (b === t) return null;
    const pct = ((value - b) / (t - b)) * 100;
    return Math.max(0, Math.round(pct * 10) / 10);
  }
  if (f.direction === "higher") return t === 0 ? null : Math.max(0, Math.round((value / t) * 1000) / 10);
  return value <= 0 ? null : Math.max(0, Math.round((t / value) * 1000) / 10);
}

export function formulaText(f: KpiForm, lang: "ar" | "en"): string {
  const u = f.unit.trim();
  if (f.calc === "ratio") return `(${f.numerator.trim()} ÷ ${f.denominator.trim()}) × 100${u && u !== "%" ? ` (${u})` : ""}`;
  const lbl = lang === "ar" ? { count: "عدد", average: "متوسط", sum: "مجموع" } : { count: "Count of", average: "Average of", sum: "Sum of" };
  return `${lbl[f.calc]} ${f.numerator.trim()}${u ? ` (${u})` : ""}`;
}

const FREQ = { weekly: ["أسبوعيًا", "Weekly"], monthly: ["شهريًا", "Monthly"], quarterly: ["ربع سنوي", "Quarterly"], yearly: ["سنويًا", "Yearly"] } as const;
export function kpiCardText(f: KpiForm, lang: "ar" | "en"): string {
  const ar = lang === "ar", i = ar ? 0 : 1;
  const L = ar
    ? ["بطاقة مؤشر أداء", "الهدف", "المؤشر", "التعريف", "المعادلة", "الوحدة", "الاتجاه", "خط الأساس", "المستهدف", "الدورية", "المسؤول", "مصدر البيانات", "النوع"]
    : ["KPI card", "Goal", "Indicator", "Definition", "Formula", "Unit", "Direction", "Baseline", "Target", "Frequency", "Owner", "Data source", "Type"];
  const dir = f.direction === "higher" ? (ar ? "الأعلى أفضل" : "Higher is better") : (ar ? "الأقل أفضل" : "Lower is better");
  const kind = f.kind === "lead" ? (ar ? "مؤشر استباقي" : "Leading") : (ar ? "مؤشر متأخر" : "Lagging");
  return [
    L[0], "", `${L[1]}: ${f.goal.trim()}`, `${L[2]}: ${f.name.trim()}`, `${L[3]}: ${f.definition.trim()}`,
    `${L[4]}: ${formulaText(f, lang)}`, `${L[5]}: ${f.unit.trim()}`, `${L[6]}: ${dir}`,
    `${L[7]}: ${f.baseline.trim() || (ar ? "غير محدد" : "not set")}`, `${L[8]}: ${f.target.trim()}`,
    `${L[9]}: ${FREQ[f.frequency][i]}`, `${L[10]}: ${f.owner.trim()}`, `${L[11]}: ${f.source.trim()}`, `${L[12]}: ${kind}`,
  ].join("\n");
}
export const FREQ_LABELS = FREQ;
