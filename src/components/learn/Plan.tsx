import { useState } from "react";
import { Printer, Download, ArrowLeft } from "lucide-react";
import { GameShell } from "./ui";
import { templateHtml } from "./debrief";

type Type = "gamification" | "gbl" | "gfl";
const TN: Record<Type, string> = { gamification: "التلعيب", gbl: "التعلم القائم على الألعاب", gfl: "ألعاب التعلم" };
const PROTO: Record<Type, string> = { gamification: "جدول نقاط في صفحة واحدة مع شريط تقدم، على مجموعة صغيرة", gbl: "بطاقات ورقية وبطاقة قواعد، مع أسئلة المراجعة الأربعة مكتوبة", gfl: "نموذج ورقي أو سيناريو متفرع بسيط قابل للعب" };
const METRIC: Record<Type, string> = { gamification: "الإكمال والمشاركة والأداء، مقارنة بما كتبته في اليوم الأول", gbl: "أداء المجموعات في الجولة، وما نفذه كل متدرب بعد الجلسة", gfl: "قرارات اللاعبين، والأداء قبل اللعبة وبعدها" };
export default function Plan() {
  const [prob, setProb] = useState(""); const [num, setNum] = useState(""); const [aud, setAud] = useState("");
  const [motive, setMotive] = useState<boolean | null>(null); const [live, setLive] = useState<boolean | null>(null);
  const [tight, setTight] = useState<"none" | "week" | "noTrainer">("none");
  const [out, setOut] = useState(false);
  const type: Type | null = motive === null ? null : motive ? "gamification" : live === null ? null : live ? "gbl" : "gfl";
  const ready = prob.trim().length >= 15 && num.trim().length >= 2 && aud.trim().length >= 3 && type !== null;
  const smaller = tight === "week" ? "ضيق الوقت: اختر تعلما قائما على الألعاب (نشاط ورقي بقواعد بسيطة، مع مراجعة قوية). هو أسرع طريق لأثر ظاهر." : tight === "noTrainer" ? "لا مدرب في الغرفة: ابدأ بتلعيب بنقطتين وشريط تقدم، وقس الإكمال خلال شهر." : "";
  const rows = type ? [
    { k: "الأيام 1 إلى 3", v: `حدد المشكلة والجمهور واجمع بيانات الوضع الحالي. ما تنتهي به: جملة مشكلة، ورقم حالي، ونوع مختار.\nمشكلتك: ${prob}\nالرقم الحالي: ${num}\nالجمهور: ${aud}\nالنوع بخريطة القرار: ${TN[type]}` },
    { k: "الأيام 4 إلى 7", v: `اكتب هدف التعلم وأدوات القياس، وصمم الفكرة على لوحة التصميم. ما تنتهي به: بطاقة هدف، ولوحة تصميم.${type === "gamification" ? "\nابدأ بعنصرين أو ثلاثة، كل عنصر مرتبط بسلوك مكتوب." : type === "gbl" ? "\nثلاث قواعد على الأكثر، ووقت المراجعة لا يقل عن وقت اللعب." : "\nاجعل القرار في اللعبة هو المهارة نفسها."}` },
    { k: "الأيام 8 إلى 14", v: `ابنِ النموذج الأول: ${PROTO[type]}. ما تنتهي به: نموذج أول قابل للعب.` },
    { k: "الأيام 15 إلى 21", v: "اختبره مع ثلاث مجموعات وعدّل بينها، وجهز المراجعة والمواد. راقب ولا تشرح. ما تنتهي به: نسخة مستقرة وقائمة تعديلات." },
    { k: "الأيام 22 إلى 26", v: `شغّل التجربة مع مجموعة حقيقية صغيرة. اجمع: ${METRIC[type]}. ما تنتهي به: بيانات الجولة الأولى.` },
    { k: "الأيام 27 إلى 30", v: "قيّم النتائج وقارنها بالهدف، وقرر: توسّع، أم تعدّل، أم تغيّر النوع. ما تنتهي به: تقرير من صفحة، وقرار." },
    { k: "كل أسبوع", v: "ماذا لاحظت؟ ماذا تقول الأرقام؟ ما التعديل الواحد؟ اختر تعديلا واحدا فقط للأسبوع القادم. ما الذي فعله الناس فعلا، وليس ما توقعته؟" },
    ...(smaller ? [{ k: "ظروفك الخاصة", v: smaller }] : []),
    { k: "قبل أي شيء", v: "ابدأ. الخطأ الأكبر هو انتظار الفكرة المثالية. صغ نسخة غير جميلة، وجرّبها هذا الأسبوع." },
  ] : [];
  const t = { title: "خطتك في 30 يوما", ref: "خطة الثلاثين يوما · ص 37", intro: "من الفكرة إلى أول تجربة، بحسب مشكلتك ونوعك.", rows };
  const html = templateHtml(t, []);
  const dl = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" })); a.download = "خطتك-في-30-يوما.html"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
  const pr = () => { const f = document.createElement("iframe"); f.style.cssText = "position:fixed;width:0;height:0;border:0"; document.body.appendChild(f); const d = f.contentWindow!.document; d.open(); d.write(html); d.close(); setTimeout(() => { f.contentWindow!.focus(); f.contentWindow!.print(); setTimeout(() => f.remove(), 2000); }, 400); };
  const Tog = ({ on, t, onClick }: { on: boolean; t: string; onClick: () => void }) => <button onClick={onClick} className={`rounded-full px-4 py-2 text-sm transition ${on ? "bg-accent font-bold text-[var(--navy-deep)]" : "bg-white/10 hover:bg-white/20"}`}>{t}</button>;
  const inp = "mt-2 w-full rounded-xl border border-white/15 bg-white/5 p-3 text-white outline-none focus:border-[var(--accent)]";
  return (
    <GameShell n="٣٠" title="خطتك في 30 يوما" tag="مولّد خطة · من مشكلتك إلى أول تجربة" goal="أن تخرج بخطة أيام مكتوبة لمشكلتك أنت، لا لمثال."
      rules={["اكتب مشكلتك برقم حالي.", "اختر النوع بأسئلة خريطة القرار.", "تحصل على خطة أيام جاهزة للطباعة."]}
      guideRefs={["خطة الثلاثين يوما (ص 37)", "جملة مشكلة ورقم حالي ونوع مختار", "خريطة القرار (ص 32)", "إذا كان لديك أسبوع واحد، وإذا لم يكن عندك مدرب"]} compact={out}>
      {!out ? (
        <div className="glass rounded-3xl p-5 sm:p-8 space-y-5">
          <label className="block"><b>ما المشكلة التدريبية؟ جملة واحدة.</b><textarea rows={2} value={prob} onChange={(e) => setProb(e.target.value)} className={inp} placeholder="مثال: 62٪ من متدربي دورة خدمة العملاء لا يكملونها" /></label>
          <label className="block"><b>ما الرقم الحالي؟</b><input value={num} onChange={(e) => setNum(e.target.value)} className={inp} placeholder="مثال: الإكمال 38٪" /></label>
          <label className="block"><b>من الجمهور؟</b><input value={aud} onChange={(e) => setAud(e.target.value)} className={inp} placeholder="مثال: 400 موظف جديد عن بعد" /></label>
          <div><b>هل المشكلة حافز أم مهارة؟</b><div className="mt-2 flex flex-wrap gap-2"><Tog on={motive === true} t="حافز: يتوقفون أو لا يشاركون" onClick={() => setMotive(true)} /><Tog on={motive === false} t="مهارة: يشاركون ولا يطبقون" onClick={() => setMotive(false)} /></div></div>
          {motive === false && <div><b>هل تتعلم المهارة مع آخرين في جلسة مباشرة؟</b><div className="mt-2 flex flex-wrap gap-2"><Tog on={live === true} t="نعم، جماعية" onClick={() => setLive(true)} /><Tog on={live === false} t="لا، فردية بتكرار" onClick={() => setLive(false)} /></div></div>}
          <div><b>هل عندك قيد خاص؟</b><div className="mt-2 flex flex-wrap gap-2"><Tog on={tight === "none"} t="لا" onClick={() => setTight("none")} /><Tog on={tight === "week"} t="أسبوع واحد فقط" onClick={() => setTight("week")} /><Tog on={tight === "noTrainer"} t="لا مدرب في الغرفة" onClick={() => setTight("noTrainer")} /></div></div>
          {type && <div className="rounded-2xl bg-accent/15 p-3 text-sm">النوع الذي توصلت إليه: <b>{TN[type]}</b>.</div>}
          <button className="btn btn-accent" disabled={!ready} onClick={() => setOut(true)}>ولّد خطتي<ArrowLeft className="size-4" /></button>
        </div>
      ) : (
        <div className="glass rounded-3xl p-5 sm:p-8 rise">
          <h3 className="display text-3xl">{t.title}</h3><p className="mt-1 text-white/65">{t.intro}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">{rows.map((r, i) => <div key={i} className="rounded-2xl bg-white/5 p-4 text-sm"><div className="text-xs font-bold text-accent">{r.k}</div><div className="mt-1 whitespace-pre-line text-white/85">{r.v}</div></div>)}</div>
          <div className="mt-5 flex flex-wrap gap-3"><button className="btn btn-accent" onClick={pr}><Printer className="size-4" />اطبع الخطة</button><button className="btn btn-ghost" onClick={dl}><Download className="size-4" />نزّل الملف</button><button className="btn btn-ghost" onClick={() => setOut(false)}>عدّل المدخلات</button></div>
        </div>
      )}
    </GameShell>
  );
}
