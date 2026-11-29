import { useI18n } from "@/lib/i18n";
import { DEBRIEF, LEARNING_GOAL, SAMPLE_TOPIC } from "@/lib/games/sampleDeck";

/** Facilitator guide for the one-player level. Times are suggestions to adjust, not a standard. */
export function PlatformGuide() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const H = ({ children }: { children: React.ReactNode }) => <h3 className="mt-5 text-base font-extrabold">{children}</h3>;
  return (
    <section className="rounded-2xl border border-foreground/15 p-5 text-sm leading-7" aria-label={t("دليل المدرب", "Facilitator guide")}>
      <h2 className="text-xl font-extrabold">{t("دليل المدرب لهذه المرحلة", "Facilitator guide for this level")}</h2>
      <H>{t("هدف التعلم", "Learning goal")}</H><p>{ar ? LEARNING_GOAL.ar : LEARNING_GOAL.en}</p>
      <p className="mt-1">{t("الموضوع التجريبي", "Sample topic")}: {ar ? SAMPLE_TOPIC.ar : SAMPLE_TOPIC.en}. {t("المواقف الثلاثة تُختار عشوائيًا من ست مواقف كتبتها لهذه الصفحة، وليست من مصدر منشور. تغييرها الآن يحتاج تعديلًا في الكود، ولا توجد شاشة تحرير بعد.", "The three gate situations are picked at random from six written for this page, not from a published source. Changing them now needs a code change. There is no editor screen yet.")}</p>
      <H>{t("طريقتان للاستخدام", "Two ways to use it")}</H>
      <ul className="list-disc ps-5">
        <li><b>{t("فردي:", "Alone:")}</b> {t("المتدرب يلعب المرحلة (حوالي ٣ إلى ٨ دقائق) ثم يجيب أسئلة النقاش كتابةً.", "The trainee plays the level (about 3 to 8 minutes), then answers the debrief questions in writing.")}</li>
        <li><b>{t("جماعي على شاشة واحدة:", "Group on one screen:")}</b> {t("اعرض اللعبة على الشاشة. فريقان يتبادلان مقبض اللعب: كل فريق يلعب حتى بوابة. عند ظهور الموقف يتناقش الفريق دقيقة ثم يختار. سجّل أنت على السبورة: بوابة من أول محاولة = نقطة، وكل قلب ضاع = ناقص نقطة. هذا أسلوب إدارة تقترحه هذه الصفحة، وليس تسجيلًا للفرق داخل اللعبة.", "Show the game on a screen. Two teams share the controller: each team plays until a gate. When the situation appears, the team talks for one minute, then picks. You keep score on a board: a gate on the first try is 1 point, each lost heart is minus 1. This is a facilitation method suggested here, not team scoring built into the game.")}</li>
      </ul>
      <H>{t("اللعب", "Controls")}</H>
      <ul className="list-disc ps-5"><li>{t("الحركة: الأسهم أو A و D. القفز: مسطرة أو السهم لأعلى (اضغط أطول لقفزة أعلى).", "Move: arrow keys or A and D. Jump: Space or Up (hold longer to jump higher).")}</li><li>{t("إيقاف: P. على الجوال: أزرار تحت المشهد.", "Pause: P. On a phone: buttons under the scene.")}</li><li>{t("النجوم تُجمع للمتعة ولا تدخل في الدرجة. القفز على الوحش يزيله، ولمسه أو لمس المسامير يخسّر قلبًا.", "Stars are for fun and do not count toward learning. Jump on a monster to remove it. Touching it or the spikes costs a heart.")}</li><li>{t("البوابة تُفتح بالإجابة الأفضل فقط. الإجابة الأخرى تخسّر قلبًا وتُظهر السبب، ويمكن المحاولة مرة أخرى.", "A gate opens only with the best answer. Another answer costs a heart and shows the reason, and the player can try again.")}</li></ul>
      <H>{t("سير الجلسة", "Session flow")}</H>
      <ol className="list-decimal ps-5"><li>{t("اشرح الهدف في دقيقة قبل البدء.", "Explain the goal in one minute before starting.")}</li><li>{t("اللعب: المرحلة كاملة.", "Play the whole level.")}</li><li>{t("في الملخص انظر: بوابات من أول محاولة، وعدد مرات الإعادة.", "On the summary screen look at gates passed on the first try and the number of restarts.")}</li><li>{t("ناقش أسئلة النقاش (١٠ إلى ١٥ دقيقة).", "Run the debrief questions (10 to 15 minutes).")}</li></ol>
      <H>{t("أسئلة النقاش", "Debrief questions")}</H>
      <ol className="list-decimal ps-5">{DEBRIEF.map((q, i) => <li key={i}>{ar ? q.ar : q.en}</li>)}</ol>
      <H>{t("حدود هذا النموذج", "Limits of this prototype")}</H>
      <p>{t("لاعب واحد، مرحلة واحدة، مواقف تجريبية، رسم مكتوب بالكود. اللعب والقفز إطار فقط، والتعلم في البوابات والنقاش.", "One player, one level, sample situations, art drawn by code. Running and jumping is the frame only. The learning is in the gates and the debrief.")}</p>
    </section>
  );
}
