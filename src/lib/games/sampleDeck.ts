import type { Challenge } from "./race";
/** Sample deck. Topic: giving feedback at work. Written as practice scenarios for a facilitator to replace with real cases. Not taken from a published source. */
export const SAMPLE_TOPIC = { ar: "إعطاء ملاحظة لزميل", en: "Giving feedback to a colleague" };
export const LEARNING_GOAL = {
  ar: "في نهاية اللعبة يستطيع المشارك أن يعطي ملاحظة واضحة ومحترمة: خاصة، محددة بسلوك رآه، وتذكر الأثر، وتنتهي بخطوة تالية.",
  en: "By the end, a participant can give clear, respectful feedback: in private, about a specific behavior, with its effect, and ending in a next step.",
};
const c = (ar: string, en: string, points: 0 | 1 | 2 | 3, whyAr: string, whyEn: string) => ({ ar, en, points, whyAr, whyEn });
export const SAMPLE_DECK: Challenge[] = [
  { id: "d1", ar: "زميل سلّم تقريرًا فيه أخطاء كثيرة قبل الموعد النهائي بيوم.", en: "A teammate hands in a report with many errors, one day before the deadline.", choices: [
    c("أصلح الأخطاء بنفسك ولا تقل شيئًا.", "Fix the errors yourself and say nothing.", 1, "التقرير سيُصلح، لكن زميلك لن يعرف ما حدث وسيكرره.", "The report gets fixed, but your teammate will not learn and will repeat it."),
    c("كلّمه الآن على انفراد، وأره خطأين محددين، واعرض أن تراجعا معًا.", "Talk to them now in private, show two specific errors, and offer to review together.", 3, "خاص، محدد، وفيه خطوة تالية. والوقت مناسب لأن الموعد قريب.", "Private, specific, with a next step, and the timing fits the deadline."),
    c("أرسل للفريق رسالة عن مشكلة الجودة.", "Message the whole team about a quality problem.", 0, "يحرج زميلك أمام الجميع ولا يقول له ما المطلوب منه.", "It embarrasses your teammate in front of everyone and does not say what to change."),
  ] },
  { id: "d2", ar: "زميل يقاطع الآخرين في الاجتماعات.", en: "A colleague keeps interrupting others in meetings.", choices: [
    c("انتظر تقييمه السنوي.", "Wait for the yearly review.", 0, "المشكلة تتكرر كل أسبوع ولن يعرف عنها إلا بعد شهور.", "It happens every week and they will not hear about it for months."),
    c("بعد الاجتماع صف ما رأيت: «قاطعت منى مرتين اليوم»، ثم اسأله كيف يرى الأمر.", "After the meeting, describe what you saw: \"You spoke over Dana twice today\", then ask how they see it.", 3, "تصف سلوكًا يمكن ملاحظته وتفتح حوارًا بدل الحكم.", "You describe behavior anyone could see and open a talk instead of judging."),
    c("اكتب في مجموعة الفريق أن بعضنا يتكلم كثيرًا.", "Write in the team chat that some people talk too much.", 1, "لا يعرف أنك تقصده، فقد لا يتغير شيء.", "They may not know you mean them, so nothing may change."),
  ] },
  { id: "d3", ar: "زميل أدار مكالمة صعبة مع عميل وأنجزها جيدًا.", en: "A colleague handled a hard client call very well.", choices: [
    c("قل: «شغل جيد».", "Say: \"Good job.\"", 1, "لطيف، لكنه لا يقول ما الذي يجب أن يكرره.", "Kind, but it does not say what to repeat."),
    c("لا تقل شيئًا، فهذا عمله.", "Say nothing, it is their job.", 0, "الملاحظة الإيجابية تثبّت السلوك الجيد مثل التصحيح تمامًا.", "Positive feedback keeps good behavior going, just as correction changes poor behavior."),
    c("قل ما فعل وما أثره: «ملخصك هدّأ العميل وحافظنا على الصفقة».", "Say what they did and its effect: \"Your summary calmed the client and we kept the deal.\"", 3, "محدد ويذكر الأثر، فيعرف ماذا يكرر.", "Specific, with the effect, so they know what to repeat."),
  ] },
  { id: "d4", ar: "زميل دافع عن نفسه بحدة عندما أعطيته ملاحظة.", en: "A colleague gets defensive when you give feedback.", choices: [
    c("كرر كلامك بصوت أحزم.", "Repeat your point more firmly.", 1, "قد يزيد الدفاع ولا يفتح باب الحوار.", "It may increase the defense and close the talk."),
    c("توقف، واستمع لوجهة نظره، ثم ارجع إلى الواقعة والخطوة التالية.", "Pause, listen to their view, then return to the facts and the next step.", 3, "الاستماع يخفف التوتر، والعودة للواقعة تبقي الحديث على الموضوع.", "Listening lowers the tension, and returning to the facts keeps the talk on topic."),
    c("اترك الموضوع وتجنبه بعدها.", "Drop the subject and avoid them afterwards.", 0, "الملاحظة لم تصل، والمشكلة باقية.", "The feedback did not land and the problem stays."),
  ] },
  { id: "d5", ar: "خطة مديرك فيها خطر لا يراه.", en: "Your manager's plan has a risk they do not see.", choices: [
    c("اطلب بضع دقائق، واذكر الخطر بمثال، واقترح بديلًا.", "Ask for a few minutes, state the risk with an example, and suggest an option.", 3, "تقدم المشكلة مع حل، ولا تفاجئ مديرك أمام الآخرين.", "You bring the problem with an option and do not surprise your manager in public."),
    c("اذكره مازحًا في الاجتماع.", "Mention it as a joke in the meeting.", 1, "قد لا يؤخذ بجدية.", "It may not be taken seriously."),
    c("اصمت وتمنَّ ألا يحدث.", "Stay quiet and hope it does not happen.", 0, "إن حدث الخطر فسيتحمله الجميع.", "If the risk happens, everyone pays for it."),
  ] },
  { id: "d6", ar: "موظف جديد كرر الخطأ نفسه مرتين.", en: "A new joiner made the same mistake twice.", choices: [
    c("أعطِ المهمة لشخص آخر.", "Give the task to someone else.", 0, "لا يتعلم، وتزيد أنت من العمل.", "They do not learn, and your workload grows."),
    c("قل له: كن أكثر حرصًا.", "Tell them to be more careful.", 1, "عام، ولا يوضح ما الذي يفعله بشكل مختلف.", "Too general, it does not say what to do differently."),
    c("اسأل هل الخطوات واضحة له، وأره الطريقة الصحيحة مرة، واتفقا كيف يتحقق منها المرة القادمة.", "Ask if the steps are clear, show the right way once, and agree how they will check next time.", 3, "قد يكون السبب نقص وضوح. تعلّمه وتتفقان على خطوة محددة.", "The cause may be unclear steps. You teach it and agree one specific step."),
  ] },
];
export const DEBRIEF = [
  { ar: "أي اختيار اخترتموه وندمتم عليه؟ ماذا كان الأفضل؟", en: "Which choice did you pick that you now regret? What would have been better?" },
  { ar: "ما الذي جعل الإجابة ذات ٣ نقاط أقوى من غيرها؟ (خاص، محدد، الأثر، خطوة تالية)", en: "What made the 3-point answers stronger? (private, specific, effect, next step)" },
  { ar: "متى أعطيتَ ملاحظة بطريقة تشبه إجابة صفر نقاط؟ ما الذي حدث؟", en: "When did you last give feedback in a way close to a 0-point answer? What happened?" },
  { ar: "ما ملاحظة واحدة ستعطيها هذا الأسبوع، وبأي صيغة؟", en: "What is one piece of feedback you will give this week, and in what words?" },
];
