/** Tool 35. Delegation readiness check for one task and one person, in the five steps of the University of Minnesota Office of Human Resources page "Delegation"
 * https://hr.umn.edu/supervising/resources/Delegation (read in full): identify the task, identify the team member, time, communication, follow up.
 * The step names, the "avoid delegating" list, the person and timing questions, and the three levels of authority come from that page. The yes / no / not sure answers,
 * the exact wording, the short advice lines and the grouping into 14 checks are written for this tool. There is no score and no verdict: it lists what is still open. Pure logic, no I/O. */
export type Step = "task" | "person" | "time" | "talk" | "follow";
export type Ans = "" | "yes" | "no" | "unsure";
export type Authority = "" | "decide" | "notify" | "recommend";
export type Item = { id: string; step: Step; ar: string; en: string; advAr: string; advEn: string };
export const STEPS: { id: Step; ar: string; en: string }[] = [
  { id: "task", ar: "١. المهمة", en: "1. The task" }, { id: "person", ar: "٢. الشخص", en: "2. The person" }, { id: "time", ar: "٣. التوقيت", en: "3. The timing" },
  { id: "talk", ar: "٤. التواصل", en: "4. Communication" }, { id: "follow", ar: "٥. المتابعة", en: "5. Follow up" },
];
export const ITEMS: Item[] = [
  { id: "k1", step: "task", ar: "المهمة ليست من مسؤولياتي الإشرافية (تقييم الأداء، التوظيف، تدريب فريقي) ولا تتضمن معلومات سرية عن الموظفين.", en: "The task is not one of my supervisory duties (performance management, hiring, coaching my team) and does not involve confidential employee information.", advAr: "الصفحة المرجعية تنصح بعدم تفويض هذه الأنواع. فكّر في إبقائها معك.", advEn: "The source page advises against delegating these. Consider keeping it." },
  { id: "k2", step: "task", ar: "المهمة ليست مما أملك فيه خبرة عميقة وفريدة لا تتوفر لغيري.", en: "The task is not one where I hold deep, unique expertise nobody else has.", advAr: "المصدر يذكر هذا النوع ضمن ما يُتجنب تفويضه. اسأل هل يمكن نقل جزء منه.", advEn: "The source lists this kind among those to avoid delegating. Ask whether part of it can be handed over." },
  { id: "p1", step: "person", ar: "الشخص يحقق التوقعات في عمله الحالي.", en: "The person meets expectations in their current role.", advAr: "المصدر يرى أن من لا يحقق توقعات دوره الحالي ليس مرشحًا مناسبًا. فكّر في شخص آخر أو في دعمه أولًا.", advEn: "The source says someone not meeting current expectations is not a good candidate. Consider someone else, or support them first." },
  { id: "p2", step: "person", ar: "لديه المهارات المطلوبة، أو المهمة فرصة لتطوير مهارة يحتاجها.", en: "They have the skills needed, or the task is a chance to build a skill they need.", advAr: "حدد المهارة الناقصة وكيف ستدعمه فيها، أو اختر مهمة أبسط.", advEn: "Name the missing skill and how you will support it, or pick a simpler task." },
  { id: "p3", step: "person", ar: "لديه دافع للتعلم والنمو وأبدى اهتمامًا بالمهمة.", en: "They want to learn and grow and have shown interest in the task.", advAr: "اسأله عن رغبته قبل التكليف، واشرح له ما يستفيده.", advEn: "Ask about their interest before assigning, and explain what they gain." },
  { id: "p4", step: "person", ar: "مضى عليه وقت كافٍ في دوره، فليس جديدًا عليه.", en: "They have been in their role long enough that it is not new to them.", advAr: "المصدر ينصح بالحذر مع من هو جديد في دوره. زد الدعم أو أجّل.", advEn: "The source advises caution with someone new in their role. Add support or wait." },
  { id: "m1", step: "time", ar: "الموعد النهائي مرن بما يكفي لأن يتعلم الشخص أثناء التنفيذ، والمهمة ليست عالية المخاطر وسريعة.", en: "The deadline is flexible enough for the person to learn along the way, and the task is not high-stakes and urgent.", advAr: "المصدر يقول إن الموعد القريب مع نقص خبرة الشخص ليس وقتًا مناسبًا للتفويض.", advEn: "The source says a close deadline with a person who lacks experience is not a good time to delegate." },
  { id: "m2", step: "time", ar: "لدي وقت لشرح المهمة بالتفصيل المطلوب.", en: "I have time to explain the task in the detail it needs.", advAr: "خصّص وقتًا للشرح أولًا، فالتفويض يحتاج وقتًا في البداية.", advEn: "Set aside time to explain first. Delegation takes time at the start." },
  { id: "m3", step: "time", ar: "أستطيع الالتزام بدعمه وتوجيهه أثناء التعلم.", en: "I can commit to supporting and guiding them while they learn.", advAr: "حدد مواعيد دعم قصيرة قبل أن تكلّفه.", advEn: "Set short support times before you assign it." },
  { id: "t1", step: "talk", ar: "شرحت له ما المهمة وأهدافها وما شكل النجاح وموعدها وأهم محطاتها.", en: "I told them what the task is, its goals, what success looks like, the deadline and key milestones.", advAr: "اكتب هذه النقاط في جملة أو جملتين قبل اللقاء.", advEn: "Write these points in a sentence or two before the meeting." },
  { id: "t2", step: "talk", ar: "قدمت السياق: صلة المهمة بالصورة الأكبر، ومن يتعامل معهم، وما قد يعيقها، والموارد.", en: "I gave context: how it fits the bigger picture, who they work with, what could get in the way, and resources.", advAr: "حدد من سيتعامل معهم وعرّفه بهم.", advEn: "Name who they will work with and make the introductions." },
  { id: "t3", step: "talk", ar: "وضّحت لماذا اخترته وماذا سيستفيد.", en: "I explained why I chose them and what they gain.", advAr: "قل له بصراحة سبب اختياره.", advEn: "Tell them plainly why you chose them." },
  { id: "t4", step: "talk", ar: "حددنا مستوى صلاحيته في القرار (انظر الاختيار أسفل البنود).", en: "We agreed how much authority they have to decide (see the choice below the checks).", advAr: "المصدر يصفها بخطوة حاسمة. اختر أحد المستويات الثلاثة وأبلغ المعنيين.", advEn: "The source calls this crucial. Pick one of the three levels and tell the people involved." },
  { id: "t5", step: "talk", ar: "اتفقنا كيف نتابع التقدم، ومتى يشركني، وكيف سيُقيَّم الناتج.", en: "We agreed how progress is tracked, when they involve me, and how the result is judged.", advAr: "اتفقا على موعد أول مراجعة وعلى ما يستدعي أن يتصل بك.", advEn: "Agree on the first review date and on what should make them call you." },
  { id: "f1", step: "follow", ar: "حددت مواعيد متابعة منتظمة أسأل فيها: ما الجيد، وما الذي يمكن تحسينه، وكيف أساعد.", en: "I set regular follow-ups to ask what is going well, what could be better, and how I can help.", advAr: "ضع المواعيد في التقويم الآن.", advEn: "Put the follow-up times in the calendar now." },
  { id: "f2", step: "follow", ar: "قررت ألا أتدخل لإنقاذ المهمة وأن أتعامل مع الأخطاء الصغيرة كجزء من التعلم.", en: "I decided not to jump in to save the task, and to treat small mistakes as part of learning.", advAr: "المصدر يحذر من الإفراط في المتابعة. اتفق مسبقًا على ما يستحق تدخلك.", advEn: "The source warns against micromanaging. Agree beforehand what justifies your stepping in." },
];
export const AUTHORITY: { id: Exclude<Authority, "">; ar: string; en: string }[] = [
  { id: "decide", ar: "يقرر وينفذ دون الرجوع إليّ", en: "Decides and acts without checking with me" },
  { id: "notify", ar: "يقرر لكن يخبرني قبل التنفيذ", en: "Decides but tells me before acting" },
  { id: "recommend", ar: "يقترح بدائل وتوصية وأوافق أنا قبل التنفيذ", en: "Proposes options and a recommendation, and I approve before it goes ahead" },
];
export type Summary = { answered: number; yes: number; no: number; unsure: number; open: Item[]; byStep: Record<Step, { yes: number; total: number }> };
/** Open items are those answered no or not sure. Unanswered items are not open. */
export function summarize(a: Record<string, Ans>): Summary {
  const byStep = { task: { yes: 0, total: 0 }, person: { yes: 0, total: 0 }, time: { yes: 0, total: 0 }, talk: { yes: 0, total: 0 }, follow: { yes: 0, total: 0 } };
  let yes = 0, no = 0, unsure = 0;
  for (const i of ITEMS) { byStep[i.step].total++; const v = a[i.id]; if (v === "yes") { yes++; byStep[i.step].yes++; } else if (v === "no") no++; else if (v === "unsure") unsure++; }
  return { answered: yes + no + unsure, yes, no, unsure, open: ITEMS.filter((i) => a[i.id] === "no" || a[i.id] === "unsure"), byStep };
}
export const DELEGATE_SAMPLE: Record<string, Ans> = { k1: "yes", k2: "yes", p1: "yes", p2: "no", p3: "yes", p4: "yes", m1: "no", m2: "yes", m3: "unsure", t1: "yes", t2: "no", t3: "yes", t4: "no", t5: "yes", f1: "no", f2: "" };
