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
  // Measurable-wording heuristics. These are this tool's own rules of thumb, not a scientific standard; they are warnings, never blockers.
  const def = f.definition.trim();
  if (def && def.split(/\s+/).length >= 5 && !/[\d٠-٩%]/.test(def) && !/نسبة|عدد|متوسط|معدل|قيمة|مقدار|ratio|rate|number|average|percent|score|amount/i.test(def))
    out.push({ field: "definition", level: "warn", ar: "التعريف لا يذكر كيف يتحول إلى رقم (نسبة أو عدد أو متوسط)، فكيف سيُقاس؟", en: "The definition does not say how it becomes a number (a ratio, count or average), so how will it be measured?" });
  const num = f.numerator.trim().toLowerCase(), den = f.denominator.trim().toLowerCase();
  if (num && den && num === den)
    out.push({ field: "denominator", level: "warn", ar: "البسط والمقام متطابقان، والناتج دائمًا ١٠٠٪، فما المقصود بالقياس؟", en: "Numerator and denominator are identical, so the result is always 100%; what is the measurement for?" });
  if (f.calc === "ratio" && f.unit.trim() && f.unit.trim() !== "%" && f.unit.trim() !== "٪")
    out.push({ field: "unit", level: "warn", ar: "طريقة الحساب نسبة لكن الوحدة ليست ٪، تأكد أنها مقصودة", en: "Calculation is a ratio but the unit is not %, make sure that is intended" });
  const nm = f.name.trim();
  if (/^(تحسين|تطوير|زيادة|رفع|خفض|تقليل)\s/.test(nm) || /^(improve|increase|raise|reduce|develop)\s/i.test(nm))
    out.push({ field: "name", level: "warn", ar: "الاسم يصف رغبة (تحسين أو زيادة) لا مقياسًا؛ اجعل الاسم ما يُقاس فعلًا، والتحسين يظهر في المستهدف", en: "The name describes a wish (improve, increase) not a measure; name what is actually measured and let the target carry the improvement" });
  return out;
}
export const hasErrors = (issues: Issue[]) => issues.some((i) => i.level === "error");

/**
 * Achievement % for a measured value. This is a convention of the tool (the page says so), not an official standard:
 * - With a baseline: share of the distance from baseline to target that the value covers. Needs the target on the
 *   better side of the baseline (higher: target > baseline; lower: target < baseline), else no result.
 *   Moving the wrong way gives 0 (never negative); beating the target gives more than 100.
 * - Without a baseline: higher is better = value / target (target must be > 0); lower is better = target / value
 *   (target and value must be > 0, because a ratio with zero or negative terms is meaningless).
 * Returns null whenever the result would be undefined or misleading.
 */
export function achievement(f: Pick<KpiForm, "baseline" | "target" | "direction">, value: number): number | null {
  const t = parseNum(f.target), b = parseNum(f.baseline);
  if (t === null || !Number.isFinite(value)) return null;
  if (f.baseline.trim()) {
    if (b === null) return null;
    if (f.direction === "higher" ? !(t > b) : !(t < b)) return null;
    const pct = ((value - b) / (t - b)) * 100;
    return Math.max(0, Math.round(pct * 10) / 10);
  }
  if (f.direction === "higher") return t > 0 ? Math.max(0, Math.round((value / t) * 1000) / 10) : null;
  return t > 0 && value > 0 ? Math.round((t / value) * 1000) / 10 : null;
}

export function formulaText(f: KpiForm, lang: "ar" | "en"): string {
  const u = f.unit.trim();
  if (f.calc === "ratio") return `(${f.numerator.trim()} ÷ ${f.denominator.trim()}) × 100${u && u !== "%" ? ` (${u})` : ""}`;
  const lbl = lang === "ar" ? { count: "عدد", average: "متوسط", sum: "مجموع" } : { count: "Count of", average: "Average of", sum: "Sum of" };
  return `${lbl[f.calc]} ${f.numerator.trim()}${u ? ` (${u})` : ""}`;
}

const FREQ = { weekly: ["أسبوعيًا", "Weekly"], monthly: ["شهريًا", "Monthly"], quarterly: ["ربع سنوي", "Quarterly"], yearly: ["سنويًا", "Yearly"] } as const;
/** Card text with only the fields that are filled. The formula line appears only when its parts are complete. */
export function kpiCardText(f: KpiForm, lang: "ar" | "en"): string {
  const ar = lang === "ar", i = ar ? 0 : 1;
  const L = ar
    ? { title: "بطاقة مؤشر أداء", goal: "الهدف", name: "المؤشر", def: "التعريف", formula: "المعادلة", unit: "الوحدة", dir: "الاتجاه", base: "خط الأساس", target: "المستهدف", freq: "الدورية", owner: "المسؤول", source: "مصدر البيانات", kind: "النوع" }
    : { title: "KPI card", goal: "Goal", name: "Indicator", def: "Definition", formula: "Formula", unit: "Unit", dir: "Direction", base: "Baseline", target: "Target", freq: "Frequency", owner: "Owner", source: "Data source", kind: "Type" };
  const dir = f.direction === "higher" ? (ar ? "الأعلى أفضل" : "Higher is better") : (ar ? "الأقل أفضل" : "Lower is better");
  const kind = f.kind === "lead" ? (ar ? "مؤشر استباقي" : "Leading") : (ar ? "مؤشر متأخر" : "Lagging");
  const formulaReady = f.numerator.trim() && (f.calc !== "ratio" || f.denominator.trim());
  const rows: [string, string][] = [
    [L.goal, f.goal.trim()], [L.name, f.name.trim()], [L.def, f.definition.trim()],
    [L.formula, formulaReady ? formulaText(f, lang) : ""], [L.unit, f.unit.trim()], [L.dir, dir],
    [L.base, f.baseline.trim()], [L.target, f.target.trim()], [L.freq, FREQ[f.frequency][i]],
    [L.owner, f.owner.trim()], [L.source, f.source.trim()], [L.kind, kind],
  ];
  return [L.title, "", ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)].join("\n");
}
export const FREQ_LABELS = FREQ;

export type PathPoint = { period: number; expected: number };
export const MAX_PERIODS = 24;
/**
 * Even-steps path from baseline to target over a number of reporting periods (period 0 = baseline, last = target).
 * This is an arithmetic planning aid chosen by this site, not a forecast and not a recognised standard.
 * Returns null when the baseline or target is not a number, the target is not on the better side of the baseline,
 * or the period count is not a whole number from 1 to MAX_PERIODS.
 */
export function milestonePath(f: Pick<KpiForm, "baseline" | "target" | "direction">, periods: number): PathPoint[] | null {
  const b = parseNum(f.baseline), t = parseNum(f.target);
  if (b === null || t === null || !Number.isInteger(periods) || periods < 1 || periods > MAX_PERIODS) return null;
  if (f.direction === "higher" ? !(t > b) : !(t < b)) return null;
  return Array.from({ length: periods + 1 }, (_, k) => ({ period: k, expected: Math.round((b + ((t - b) * k) / periods) * 100) / 100 }));
}
/** Difference between a measured value and the path value for a period, signed so that positive always means better than the path. */
export function pathStatus(f: Pick<KpiForm, "baseline" | "target" | "direction">, periods: number, period: number, value: number): { expected: number; diff: number } | null {
  const p = milestonePath(f, periods)?.find((x) => x.period === period);
  if (!p || !Number.isFinite(value)) return null;
  const d = Math.round((f.direction === "higher" ? value - p.expected : p.expected - value) * 100) / 100;
  return { expected: p.expected, diff: d };
}
