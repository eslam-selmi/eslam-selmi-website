import { useI18n } from "@/lib/i18n";
import { DEBRIEF, LEARNING_GOAL, SAMPLE_DECK, SAMPLE_TOPIC } from "@/lib/games/sampleDeck";

/** Facilitator guide shared by both games. Times are suggestions to adjust, not a standard. */
export function Guide({ mode }: { mode: "race" | "cards" }) {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const H = ({ children }: { children: React.ReactNode }) => <h3 className="mt-5 text-base font-extrabold">{children}</h3>;
  const steps = mode === "race"
    ? [["اعرض الشاشة للقاعة، واقسم المشاركين إلى فريقين وأدخل الأسماء.", "Show the screen to the room, split people into two teams and enter the names."], ["اقرأ الموقف بصوت عالٍ. لكل فريق دقيقة للنقاش قبل أن يختار لاعب الدور الإجابة.", "Read the situation aloud. Each team gets one minute to talk before the player whose turn it is picks an answer."], ["بعد الاختيار تظهر الإجابات مع سببها. اقرأ السبب واسأل الفريق الآخر هل يوافق.", "After the pick, all answers show with their reasons. Read the reason and ask the other team if they agree."], ["اضغط «التالي». يتبدل الفريق واللاعب تلقائيًا.", "Press Next. The team and player change by themselves."], ["عند النهاية افتح أسئلة النقاش واستخدم ١٠ إلى ١٥ دقيقة لها.", "At the end, open the debrief questions and give them 10 to 15 minutes."]]
    : [["اطبع الكروت واقصها، واطبع صفحة الإجابات لنفسك فقط.", "Print and cut the cards. Print the answer key for yourself only."], ["قسّم القاعة إلى فريقين، وضع كروت المواقف في كومة مقلوبة.", "Split the room into two teams and put the situation cards face down in a pile."], ["كل جولة يسحب فريق كارتًا، ويناقش دقيقة، ثم يعلن إجابته A أو B أو C.", "Each round one team draws a card, talks for a minute, then announces A, B or C."], ["اقرأ النقاط والسبب من صفحة الإجابات، وسجل النقاط على السبورة.", "Read the points and reason from the answer key and write the scores on the board."], ["بعد آخر كارت اجمعوا النقاط وافتحوا أسئلة النقاش.", "After the last card, add up the points and open the debrief questions."]];
  return (
    <section className="rounded-2xl border border-foreground/15 p-5 text-sm leading-7 print:border-0" aria-label={t("دليل المدرب", "Facilitator guide")}>
      <h2 className="text-xl font-extrabold">{t("دليل المدرب", "Facilitator guide")}</h2>
      <H>{t("هدف التعلم", "Learning goal")}</H><p>{ar ? LEARNING_GOAL.ar : LEARNING_GOAL.en}</p>
      <H>{t("قبل اللعب", "Before you play")}</H>
      <ul className="list-disc ps-5"><li>{t("المدة: حوالي ٤٥ إلى ٦٠ دقيقة مع النقاش. عدّلها حسب مجموعتك.", "Time: about 45 to 60 minutes with the debrief. Adjust for your group.")}</li><li>{t("المجموعة: ٦ إلى ٢٠ مشاركًا في فريقين.", "Group: 6 to 20 people in two teams.")}</li><li>{mode === "race" ? t("المطلوب: شاشة أو بروجكتور، ومتصفح، ولا حاجة لأجهزة المشاركين.", "You need: a screen or projector and a browser. Participants need no devices.") : t("المطلوب: طابعة، مقص، وسبورة للنقاط.", "You need: a printer, scissors and a board for scores.")}</li><li>{t(`الموضوع التجريبي: ${SAMPLE_TOPIC.ar}. غيّر المواقف بحالات من شركتك.`, `Sample topic: ${SAMPLE_TOPIC.en}. Replace the situations with cases from your own company.`)}</li></ul>
      <H>{t("سير اللعب", "How a round runs")}</H>
      <ol className="list-decimal ps-5">{steps.map(([a, e], i) => <li key={i}>{ar ? a : e}</li>)}</ol>
      <H>{t("القواعد", "Rules")}</H>
      <ul className="list-disc ps-5"><li>{t("كل موقف له ثلاث إجابات: ٣ نقاط، نقطة، أو صفر.", "Each situation has three answers: 3 points, 1 point or 0.")}</li><li>{t("الفريق يتقدم بعدد نقاط إجابته. لا يتجاوز النهاية.", "A team moves as many steps as the points of its answer, never past the end.")}</li><li>{t("الفائز من يصل أولًا، وإن لم يصل أحد فالأقرب بعد آخر جولة.", "The first to the end wins. If nobody gets there, the closest after the last round wins.")}</li></ul>
      <H>{t("أسئلة النقاش بعد اللعبة", "Debrief questions")}</H>
      <ol className="list-decimal ps-5">{DEBRIEF.map((q, i) => <li key={i}>{ar ? q.ar : q.en}</li>)}</ol>
      <H>{t("نصائح للمدرب", "Tips")}</H>
      <ul className="list-disc ps-5"><li>{t("لا تعلن الإجابة الأفضل قبل أن يختار الفريق.", "Do not reveal the best answer before the team picks.")}</li><li>{t(`المواقف الستة (${SAMPLE_DECK.length}) نموذج. اختلافهم عن مواقف عملهم هو أهم ما تناقشه.`, `The ${SAMPLE_DECK.length} situations are a sample. How they differ from your people's real work is worth discussing.`)}</li></ul>
    </section>
  );
}
