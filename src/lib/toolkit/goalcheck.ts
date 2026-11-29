/** Tool 8. Doran (1981), "There's a S.M.A.R.T. way to write management's goals and objectives", Management Review, Nov 1981:
 * Specific, Measurable, Assignable, Realistic, Time-related. Doran says an objective need not have all five. Only the SMART part is built; OKR is not. */
export type GoalInput = { goal: string; who: string; when: string; measure: string; specificOk: boolean; realisticOk: boolean };
export type Crit = "S" | "M" | "A" | "R" | "T";
export type GoalResult = { met: Record<Crit, boolean>; count: number; missing: Crit[]; hints: { crit: Crit; ar: string; en: string }[]; rewrite: string };
const NUM = /[0-9٠-٩]/;
const UNIT = "(?:days?|weeks?|months?|years?|quarters?|يوم|أيام|ايام|أسبوع|اسبوع|أسابيع|اسابيع|شهر|أشهر|اشهر|شهور|سنة|سنوات|سنين|ربع)";
/** A deadline needs a date or a quantity with a unit (3 months). Words like "by", "weekly" or "خلال" alone are not a deadline. */
const MONTHS = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر)";
const TIME = new RegExp(`(?:\\b(?:19|20|١٩|٢٠)[0-9٠-٩]{2}\\b|\\b[0-9٠-٩]{1,2}[/.-][0-9٠-٩]{1,2}(?:[/.-][0-9٠-٩]{2,4})?\\b|\\bq[1-4]\\b|${MONTHS}|[0-9٠-٩]+\\s*${UNIT})`, "i");
export function checkGoal(i: GoalInput): GoalResult {
  const text = `${i.goal} ${i.measure}`;
  const met: Record<Crit, boolean> = {
    S: i.specificOk && i.goal.trim().length > 0,
    M: i.measure.trim().length > 0 && NUM.test(text),
    A: i.who.trim().length > 0,
    R: i.realisticOk && i.goal.trim().length > 0,
    T: i.when.trim().length > 0 && TIME.test(i.when),
  };
  const order: Crit[] = ["S", "M", "A", "R", "T"];
  const missing = order.filter((c) => !met[c]);
  const H: Record<Crit, { ar: string; en: string }> = {
    S: { ar: "حدّد مجالًا واحدًا واضحًا للتحسين، وأجب بنعم فقط إذا كان الهدف يخص شيئًا محددًا.", en: "Name one clear area to improve, and tick yes only if the goal targets something specific." },
    M: { ar: "اكتب مؤشرًا فيه رقم (كم؟ كم نسبة؟ كم مرة؟). دوران يقبل مؤشرًا يدل على التقدم إذا تعذّر الرقم.", en: "Write a measure that contains a number (how many, what percent, how often). Doran accepts an indicator of progress when a number is not possible." },
    A: { ar: "اكتب من سيقوم بالعمل.", en: "Say who will do it." },
    R: { ar: "هل النتيجة ممكنة بالموارد المتاحة؟ أجب بنعم فقط إذا كانت كذلك.", en: "Can this result be reached with the resources available? Tick yes only if so." },
    T: { ar: "اكتب موعدًا: تاريخًا أو رقمًا مع وحدة (مثل: خلال 3 أشهر). كلمات مثل «خلال» أو «شهريًا» وحدها لا تكفي.", en: "Give a deadline: a date or a number with a unit (for example within 3 months). Words such as \"by\" or \"weekly\" alone are not enough." },
  };
  const rewrite = [i.who.trim(), i.goal.trim(), i.when.trim() && `(${i.when.trim()})`, i.measure.trim() && `[${i.measure.trim()}]`].filter(Boolean).join(" ");
  return { met, count: order.filter((c) => met[c]).length, missing, hints: missing.map((c) => ({ crit: c, ...H[c] })), rewrite };
}
