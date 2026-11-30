/** Tool 2. Performance gap cause finder built on Gilbert's Behavior Engineering Model (Human Competence, 1978):
 * three environment factors (data, instruments, incentives) and three person factors (knowledge, capacity, motives).
 * Read: Boise State WORC page "Evidence for Behavior Engineering Model" (summarizes Gilbert 1978 and Chyung 2005), which gives the six factors and
 * the sequence Data > Instruments > Incentives > Knowledge > Capacity > Motives as the more cost-effective order to work in. Gilbert's book itself was not read.
 * The check questions, the 1 to 5 scale, the "weak means 1 or 2" line and the starter actions are this tool's own, not from Gilbert. Pure logic, no I/O. */
export type FactorId = "data" | "instruments" | "incentives" | "knowledge" | "capacity" | "motives";
export type Factor = { id: FactorId; group: "env" | "person"; ar: string; en: string; qAr: string; qEn: string; actAr: string; actEn: string };
/** Listed in Gilbert's suggested order. */
export const FACTORS: Factor[] = [
  { id: "data", group: "env", ar: "المعلومات (التوقعات والرأي)", en: "Data (expectations and feedback)", qAr: "هل يعرف الشخص المطلوب منه بوضوح، ويصله رأي منتظم عن أدائه؟", qEn: "Does the person know clearly what is expected, and get regular feedback on how they are doing?", actAr: "اكتب المطلوب بمعيار يمكن ملاحظته، وحدد موعدًا ثابتًا لرأي قصير عن الأداء.", actEn: "Write the expectation with a standard you can observe, and set a fixed time for short feedback." },
  { id: "instruments", group: "env", ar: "الأدوات والموارد", en: "Instruments (tools and resources)", qAr: "هل لديه الأدوات والوقت والصلاحيات والمواد اللازمة لأداء العمل؟", qEn: "Does the person have the tools, time, authority and materials to do the work?", actAr: "اسأله عمّا ينقصه فعلًا، وأزل العائق الأكبر أو وفّر المورد الناقص.", actEn: "Ask what is actually missing, then remove the biggest obstacle or supply the missing resource." },
  { id: "incentives", group: "env", ar: "الحوافز والنتائج", en: "Incentives (consequences)", qAr: "هل يترتب على الأداء الجيد ما يُقدَّر، ولا يُعاقَب عليه ولا يمرّ بلا أثر؟", qEn: "Is good performance rewarded or valued, and not punished or ignored?", actAr: "راجع ما يحدث بعد الأداء الجيد والضعيف، وصحّح ما يكافئ غير المطلوب.", actEn: "Look at what happens after good and poor performance, and fix anything that rewards the wrong thing." },
  { id: "knowledge", group: "person", ar: "المعرفة والمهارة", en: "Knowledge (and skill)", qAr: "هل يعرف كيف يؤدي المهمة ويستطيع تطبيقها بشكل صحيح؟", qEn: "Does the person know how to do the task and apply it correctly?", actAr: "تدريب أو تمرين موجّه على المهمة نفسها، مع مثال وممارسة وتغذية راجعة.", actEn: "Training or guided practice on the task itself, with an example, practice and feedback." },
  { id: "capacity", group: "person", ar: "القدرة", en: "Capacity", qAr: "هل لديه القدرة الجسدية والذهنية والعبء المناسب لأداء المهمة؟", qEn: "Does the person have the physical and mental capacity and a workable load for the task?", actAr: "راجع العبء وتوزيع المهام، وفكّر في تعديل الدور أو الدعم.", actEn: "Review the workload and task split, and consider changing the role or adding support." },
  { id: "motives", group: "person", ar: "الدافع", en: "Motives", qAr: "هل لديه الرغبة في أداء المهمة بالمستوى المطلوب؟", qEn: "Does the person want to do the task at the level required?", actAr: "تحدث معه عن معنى المهمة وما يهمه، وراجع الملاءمة بين الشخص والدور.", actEn: "Talk with the person about what the task means and what matters to them, and check the fit with the role." },
];
export type Rating = 0 | 1 | 2 | 3 | 4 | 5; // 0 means not rated
export type BemForm = { gap: string; who: string; ratings: Record<FactorId, Rating>; notes: Record<FactorId, string> };
export const emptyBem = (): BemForm => ({ gap: "", who: "", ratings: { data: 0, instruments: 0, incentives: 0, knowledge: 0, capacity: 0, motives: 0 }, notes: { data: "", instruments: "", incentives: "", knowledge: "", capacity: "", motives: "" } });
export const WEAK_MAX = 2;
export type BemResult = { rated: number; missing: FactorId[]; weak: Factor[]; average: number | null; state: "none" | "partial" | "complete" };
export function analyze(f: BemForm): BemResult {
  const rated = FACTORS.filter((x) => f.ratings[x.id] >= 1);
  const weak = rated.filter((x) => f.ratings[x.id] <= WEAK_MAX);
  const avg = rated.length ? Math.round((rated.reduce((s, x) => s + f.ratings[x.id], 0) / rated.length) * 10) / 10 : null;
  return { rated: rated.length, missing: FACTORS.filter((x) => f.ratings[x.id] < 1).map((x) => x.id), weak, average: avg, state: rated.length === 0 ? "none" : rated.length < FACTORS.length ? "partial" : "complete" };
}
export const BEM_SAMPLE = (lang: "ar" | "en"): BemForm => ({
  gap: lang === "ar" ? "تأخر تسليم تقارير المبيعات الأسبوعية" : "Weekly sales reports are handed in late",
  who: lang === "ar" ? "فريق المبيعات (مثال تجريبي)" : "Sales team (sample)",
  ratings: { data: 2, instruments: 2, incentives: 4, knowledge: 4, capacity: 3, motives: 4 },
  notes: { data: lang === "ar" ? "لا يعرفون موعد التسليم بالضبط" : "They do not know the exact deadline", instruments: lang === "ar" ? "النظام بطيء ويستغرق إعداد التقرير ساعتين" : "The system is slow and the report takes two hours", incentives: "", knowledge: "", capacity: "", motives: "" },
});

export type BemNext = { tool: "t3" | "t4" | "t26"; ar: string; en: string };
/** Which other tool to open for the weak factors. The mapping and wording are this site's suggestions, not part of Gilbert's model. */
export function bemNext(weak: Pick<Factor, "id">[]): BemNext[] {
  const ids = new Set(weak.map((w) => w.id)); const out: BemNext[] = [];
  if (ids.has("data")) out.push({ tool: "t4", ar: "المعلومات والتوقعات ضعيفة: اكتب مؤشرات سلوكية يمكن ملاحظتها لكل مستوى.", en: "Information and expectations are weak: write observable behaviour indicators per level." });
  if (ids.has("knowledge") || ids.has("capacity")) {
    out.push({ tool: "t3", ar: "المعرفة أو القدرة ضعيفة: اعرف من تحت المطلوب وفي أي مهارة.", en: "Knowledge or capacity is weak: see who is below the required level and in which skill." });
    out.push({ tool: "t26", ar: "حوّل الفجوة إلى خطة تطوير بإجراءات ومقاييس وتواريخ.", en: "Turn the gap into a development plan with actions, measures and dates." });
  }
  return out;
}
