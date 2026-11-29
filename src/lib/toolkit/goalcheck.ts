/** Tool 8. Doran (1981), "There's a S.M.A.R.T. way to write management's goals and objectives", Management Review, Nov 1981:
 * Specific, Measurable, Assignable, Realistic, Time-related. Doran says an objective need not have all five. Only the SMART part is built; OKR is not. */
export type GoalInput = { goal: string; who: string; when: string; measure: string; specificOk: boolean; realisticOk: boolean };
export type Crit = "S" | "M" | "A" | "R" | "T";
export type GoalResult = { met: Record<Crit, boolean>; count: number; missing: Crit[]; hints: { crit: Crit; ar: string; en: string }[]; rewrite: string };
const NUM = /[0-9٠-٩]/;
const TIME = /(?:\b(?:by|before|until|within|every|daily|weekly|monthly|quarterly|yearly|q[1-4])\b|20\d\d|١٩|٢٠\d\d|\b\d+\s*(?:days?|weeks?|months?|years?)\b|(?:خلال|قبل|حتى|بنهاية|كل|يوميا|يوميًا|أسبوعيا|أسبوعيًا|شهريا|شهريًا|سنويا|سنويًا|يوم|أسبوع|شهر|سنة))/i;
export function checkGoal(i: GoalInput): GoalResult {
  const text = `${i.goal} ${i.measure}`;
  const met: Record<Crit, boolean> = {
    S: i.specificOk && i.goal.trim().length > 0,
    M: i.measure.trim().length > 0 && NUM.test(text),
    A: i.who.trim().length > 0,
    R: i.realisticOk && i.goal.trim().length > 0,
    T: i.when.trim().length > 0 && (TIME.test(i.when) || NUM.test(i.when)),
  };
  const order: Crit[] = ["S", "M", "A", "R", "T"];
  const missing = order.filter((c) => !met[c]);
  const H: Record<Crit, { ar: string; en: string }> = {
    S: { ar: "حدّد مجالًا واحدًا واضحًا للتحسين، وأجب بنعم فقط إذا كان الهدف يخص شيئًا محددًا.", en: "Name one clear area to improve, and tick yes only if the goal targets something specific." },
    M: { ar: "اكتب مؤشرًا فيه رقم (كم؟ كم نسبة؟ كم مرة؟). دوران يقبل مؤشرًا يدل على التقدم إذا تعذّر الرقم.", en: "Write a measure that contains a number (how many, what percent, how often). Doran accepts an indicator of progress when a number is not possible." },
    A: { ar: "اكتب من سيقوم بالعمل.", en: "Say who will do it." },
    R: { ar: "هل النتيجة ممكنة بالموارد المتاحة؟ أجب بنعم فقط إذا كانت كذلك.", en: "Can this result be reached with the resources available? Tick yes only if so." },
    T: { ar: "اكتب متى تتحقق النتيجة: تاريخ أو مدة (مثل: خلال 3 أشهر).", en: "Say when the result is due: a date or a period (for example within 3 months)." },
  };
  const rewrite = [i.who.trim(), i.goal.trim(), i.when.trim() && `(${i.when.trim()})`, i.measure.trim() && `[${i.measure.trim()}]`].filter(Boolean).join(" ");
  return { met, count: order.filter((c) => met[c]).length, missing, hints: missing.map((c) => ({ crit: c, ...H[c] })), rewrite };
}
