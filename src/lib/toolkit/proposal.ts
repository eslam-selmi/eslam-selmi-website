/** Tool 36. Sections follow two documents we read: the INGENAES tip sheet "9 Questions for Planning a Training Session" (who, why, when, where, what, objectives, supplies, costs, how; CC BY 3.0) and the Smartsheet "Training Services Proposal Template" (overview, needs, scope, service plan, pricing, terms; the template is reference-only). The choice of sections, the wording of prompts and the missing-section check are ours. The tool writes no content and supplies no prices or terms. */
export type Field = { id: string; ar: string; en: string; hAr: string; hEn: string; multi?: boolean; lines?: boolean; need: boolean };
export const FIELDS: Field[] = [
  { id: "client", ar: "العميل", en: "Client", hAr: "اسم الجهة الطالبة", hEn: "Name of the requesting organization", need: true },
  { id: "title", ar: "عنوان المقترح", en: "Proposal title", hAr: "عنوان البرنامج", hEn: "Program title", need: true },
  { id: "why", ar: "سبب الحاجة", en: "Why the training is needed", hAr: "الموقف الذي يستدعي التدريب", hEn: "The situation that calls for training", multi: true, need: true },
  { id: "who", ar: "الجمهور", en: "Audience", hAr: "العدد المتوقع ونبذة عن الفئة", hEn: "Expected number and a short profile", multi: true, need: true },
  { id: "obj", ar: "أهداف البرنامج", en: "Objectives", hAr: "هدف في كل سطر، من منظور المتعلم", hEn: "One learner-centered objective per line", multi: true, lines: true, need: true },
  { id: "content", ar: "المحتوى والوحدات", en: "Content and modules", hAr: "وحدة أو مهارة في كل سطر", hEn: "One module or skill per line", multi: true, lines: true, need: true },
  { id: "dur", ar: "المدة والمواعيد", en: "Duration and dates", hAr: "عدد الساعات أو الأيام والتواريخ", hEn: "Hours or days and dates", need: true },
  { id: "where", ar: "المكان وأسلوب التقديم", en: "Venue and delivery format", hAr: "الموقع أو المنصة، حضوري أو عن بُعد", hEn: "Location or platform, in person or remote", need: false },
  { id: "how", ar: "الأسلوب والأنشطة", en: "Method and activities", hAr: "كيف سيتعلم المتدربون", hEn: "How participants will learn", multi: true, need: true },
  { id: "measure", ar: "القياس ومتابعة الأداء", en: "Measurement and performance tracking", hAr: "كيف سيُعرف أن الأهداف تحققت", hEn: "How you will know the objectives were met", multi: true, need: true },
  { id: "supplies", ar: "المستلزمات", en: "Supplies", hAr: "المواد والتجهيزات", hEn: "Materials and equipment", multi: true, need: false },
  { id: "costs", ar: "التكلفة", en: "Costs", hAr: "اكتب المبالغ بنفسك مع ما تشمله", hEn: "Type the amounts yourself and what they include", multi: true, need: false },
  { id: "after", ar: "الدعم بعد التدريب", en: "Post-training support", hAr: "ما يُقدَّم بعد انتهاء البرنامج إن وُجد", hEn: "What is offered after the program, if anything", multi: true, need: false },
  { id: "terms", ar: "الشروط", en: "Terms", hAr: "شروط الدفع والإلغاء إن وُجدت، بصياغتك", hEn: "Payment and cancellation terms if any, in your wording", multi: true, need: false },
];
export type Values = Record<string, string>;
export const missing = (v: Values) => FIELDS.filter((f) => f.need && !(v[f.id] ?? "").trim()).map((f) => f.id);
export function rows(v: Values, ar: boolean): string[][] {
  return FIELDS.filter((f) => (v[f.id] ?? "").trim()).map((f) => {
    const raw = v[f.id].trim();
    const body = f.lines ? raw.split(/\n+/).map((x) => x.trim()).filter(Boolean).map((x, i) => `${ar ? "\u200F" : ""}${i + 1}. ${x}`).join("\n") : raw;
    return [ar ? f.ar : f.en, body];
  });
}
