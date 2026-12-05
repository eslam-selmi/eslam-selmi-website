import type { QuizGame, QuizQuestion } from "./types";

export const uid = () => Math.random().toString(36).slice(2, 10);

export function blankQuestion(type: QuizQuestion["type"] = "single"): QuizQuestion {
  return {
    id: uid(),
    type,
    text: "",
    options: type === "tf" ? ["صح", "خطأ"] : type === "text" ? [] : ["", "", "", ""].slice(0, type === "order" ? 4 : 4),
    correct: type === "single" || type === "tf" ? [0] : [],
    accepted: type === "text" ? [""] : [],
    seconds: 20,
    points: 1000,
  };
}

export function sampleGame(): QuizGame {
  const q = (p: Partial<QuizQuestion> & Pick<QuizQuestion, "type" | "text">): QuizQuestion => ({ ...blankQuestion(p.type), ...p });
  return {
    id: "demo-game",
    title: "أساسيات التدريب الفعّال",
    updatedAt: Date.now(),
    questions: [
      q({
        type: "single",
        text: "ما أول خطوة قبل تصميم أي برنامج تدريبي؟",
        options: ["اختيار القاعة", "تحليل الاحتياج التدريبي", "طباعة الشهادات", "تحديد السعر"],
        correct: [1],
        seconds: 20,
      }),
      q({
        type: "tf",
        text: "نجاح التدريب يُقاس بعدد ساعات الحضور فقط.",
        correct: [1],
        seconds: 12,
      }),
      q({
        type: "multi",
        text: "اختر كل ما يندرج تحت مستويات كيركباتريك للتقييم:",
        options: ["رد الفعل", "التعلّم", "السلوك", "لون الشعار"],
        correct: [0, 1, 2],
        seconds: 25,
        points: 1200,
      }),
      q({
        type: "order",
        text: "رتّب خطوات دورة ADDIE من الأولى إلى الأخيرة:",
        options: ["التحليل", "التصميم", "التطوير", "التنفيذ", "التقييم"],
        correct: [],
        seconds: 35,
        points: 1500,
      }),
      q({
        type: "text",
        text: "ما الاختصار الذي يرمز لـ «تحليل الاحتياج التدريبي» بالإنجليزية؟",
        accepted: ["TNA"],
        seconds: 20,
      }),
      q({
        type: "poll",
        text: "ما أكثر شيء يعطّل التدريب في جهة عملك؟",
        options: ["قلة الوقت", "ضعف الدعم", "الميزانية", "غياب المتابعة"],
        seconds: 20,
        points: 0,
      }),
    ],
  };
}
