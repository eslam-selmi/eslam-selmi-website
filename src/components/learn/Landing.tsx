import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, Download, Play, Repeat, Target, Users } from "lucide-react";
import { Nav, Footer, Loop, A } from "./ui";

function HeroVisual() {
  const [a, setA] = useState(0);
  useEffect(() => { const t = setInterval(() => setA((x) => (x + 1) % 4), 1400); return () => clearInterval(t); }, []);
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="glass rounded-3xl p-5">
        <div className="mb-3 text-xs font-bold text-white/60">حلقة اللعب · تتكرر مع كل قرار</div>
        <Loop active={a} />
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-white/5 p-3"><div className="flex justify-center gap-0.5">{Array.from({ length: 10 }).map((_, i) => <i key={i} className={`size-2 rounded-full ${i < 10 - a * 2 ? "bg-accent" : "bg-white/15"}`} />)}</div><div className="mt-2 text-[11px] text-white/60">رموز</div></div>
          <div className="rounded-2xl bg-white/5 p-3"><svg viewBox="0 0 60 30" className="mx-auto h-6"><path d="M2 4 C20 4 25 10 35 18 S52 24 58 26" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" /><path d="M2 4 C20 5 30 7 40 7 S52 8 58 8" fill="none" stroke="white" strokeOpacity=".4" strokeDasharray="3 3" /></svg><div className="mt-2 text-[11px] text-white/60">إكمال</div></div>
          <div className="rounded-2xl bg-white/5 p-3"><div className="space-y-1">{[7, 5, 8].map((v, i) => <div key={i} className="h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: (v + (a % 2 ? (i === 1 ? -2 : 1) : 0)) * 10 + "%" }} /></div>)}</div><div className="mt-2 text-[11px] text-white/60">مؤشرات</div></div>
        </div>
      </div>
    </div>
  );
}

const GAMES = [
  { id: "market", n: "1", type: "التعلم القائم على الألعاب", t: "سوق المعلومات", d: "تصلك شكوى من مدير: «موظفونا ضعفاء، نريد دورة». لديك 10 رموز لتشتري إجابات. هل تصل إلى السبب الحقيقي قبل أن توصي بدورة؟", chips: ["3 حالات", "رموز بثمن", "مراجعة بأربع محطات"], skill: "تشخيص السبب الجذري" },
  { id: "points", n: "2", type: "التلعيب", t: "اقتصاد النقاط", d: "دورة يتسرب منها 60٪ من المتدربين. صمم نظام نقاط وشارات ومستويات، وشاهد 40 متدربا يستجيبون أسبوعا بعد أسبوع. ثم عدّل قبل أن يفوت الأوان.", chips: ["محاكاة 8 أسابيع", "4 أنماط متدربين", "لوحة أرقام"], skill: "تصميم الحافز دون قتل الدافعية" },
  { id: "project", n: "3", type: "ألعاب التعلم", t: "مشروع الأسبوع الأخير", d: "أنت مدير مشروع بأربعة أسابيع. جدول وميزانية وجودة، وثقة عميل ومعنويات فريق مخفية. كل قرار له ثمن، وبعض الثمن يظهر متأخرا.", chips: ["8 قرارات", "مؤشرات مخفية", "إعادة اللعب"], skill: "الموازنة بين الوقت والتكلفة والجودة" },
];

export default function Landing() {
  return (
    <div>
      <div className="dark-sec relative overflow-hidden grain">
        <Nav />
        <div className="absolute inset-0" style={{ background: "radial-gradient(55% 45% at 15% 10%, color-mix(in oklab, var(--accent) 14%, transparent), transparent 70%)" }} />
        <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-24 pt-36 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-sm text-white/80"><span className="size-2 rounded-full bg-accent" />ثلاث ألعاب تُلعب في المتصفح · ودليل كامل</div>
            <h1 className="display text-5xl sm:text-7xl">من يلعب<br />يفهم أسرع<br /><span className="text-accent">ممن يسمع</span></h1>
            <p className="mt-6 max-w-xl text-lg text-white/75">لا نشرح لك كيف تعمل الألعاب في التدريب. نترك لك أن تلعبها: تقرر، تخطئ، ترى النتيجة فورا، ثم نراجع معا ماذا حدث. وكل ما فيها مأخوذ من دليل عملي من 39 صفحة، تقرؤه هنا أو تشاهده أو تحمّله.</p>
            <div className="mt-8 flex flex-wrap gap-3"><A to="g/market" className="btn btn-accent"><Play className="size-4" />ابدأ اللعب</A><A to="guide" className="btn btn-ghost"><BookOpen className="size-4" />اقرأ الدليل</A></div>
          </div>
          <HeroVisual />
        </section>
      </div>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="max-w-2xl"><div className="text-sm font-bold text-[var(--accent-ink)]">ثلاثة مصطلحات، ثلاث ألعاب</div><h2 className="display mt-2 text-4xl sm:text-5xl">كل لعبة تعلّمك نوعا مختلفا</h2><p className="mt-3 text-[color-mix(in_oklab,var(--foreground)_70%,transparent)]">كثير من المدربين يخلطون بين التعلم القائم على الألعاب والتلعيب وألعاب التعلم. العب الثلاثة، وستفهم الفرق بنفسك.</p></div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {GAMES.map((g) => (
            <A key={g.id} to={`g/${g.id}`} className="group flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--card)] p-7 transition hover:-translate-y-1 hover:border-[var(--accent)]">
              <div className="flex items-center justify-between"><span className="display text-6xl text-[var(--accent)]">{g.n}</span><span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-bold">{g.type}</span></div>
              <h3 className="display mt-4 text-3xl">{g.t}</h3>
              <p className="mt-3 text-[color-mix(in_oklab,var(--foreground)_72%,transparent)]">{g.d}</p>
              <div className="mt-4 flex flex-wrap gap-2">{g.chips.map((c) => <span key={c} className="rounded-full bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] px-3 py-1 text-xs font-semibold">{c}</span>)}</div>
              <div className="mt-6 flex items-center gap-2 border-t border-[var(--border)] pt-4 text-sm"><Target className="size-4 text-[var(--accent-ink)]" /><span>المهارة: <b>{g.skill}</b></span></div>
              <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-[var(--accent-ink)]">العب الآن<ArrowLeft className="size-4 transition group-hover:-translate-x-1" /></span>
            </A>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="grid gap-6 md:grid-cols-2">
          <A to="g/choice" className="group rounded-3xl border border-[var(--border)] bg-[var(--card)] p-7 transition hover:-translate-y-1 hover:border-[var(--accent)]">
            <div className="text-sm font-bold text-[var(--accent-ink)]">محطة قرار · اللعبة 4</div><h3 className="display mt-2 text-3xl">مفترق الطرق</h3>
            <p className="mt-3 text-[color-mix(in_oklab,var(--foreground)_72%,transparent)]">ست حالات تختار فيها النوع المناسب بخريطة القرار، لا بالحماس: حافز أم مهارة؟ جلسة مباشرة أم فردية؟ هل تكفي الميزانية؟ ثم برنامج كامل تدمج فيه الأنواع.</p>
            <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-[var(--accent-ink)]">العب الآن<ArrowLeft className="size-4 transition group-hover:-translate-x-1" /></span>
          </A>
          <A to="plan" className="group rounded-3xl border border-[var(--border)] bg-[var(--card)] p-7 transition hover:-translate-y-1 hover:border-[var(--accent)]">
            <div className="text-sm font-bold text-[var(--accent-ink)]">مولّد خطة</div><h3 className="display mt-2 text-3xl">خطتك في 30 يوما</h3>
            <p className="mt-3 text-[color-mix(in_oklab,var(--foreground)_72%,transparent)]">اكتب مشكلتك برقم حالي، وأجب عن أسئلة الخريطة، فتخرج بخطة أيام من الفكرة إلى أول تجربة، جاهزة للطباعة.</p>
            <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-[var(--accent-ink)]">ابنِ خطتك<ArrowLeft className="size-4 transition group-hover:-translate-x-1" /></span>
          </A>
        </div>
      </section>

      <section className="dark-sec py-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="max-w-2xl"><div className="text-sm font-bold text-accent">الدليل</div><h2 className="display mt-2 text-4xl sm:text-5xl">ثلاث طرق لتأخذ الدليل</h2><p className="mt-3 text-white/70">الألعاب تطبيق لما في الدليل. والدليل نفسه بين يديك بالطريقة التي تناسبك الآن.</p></div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[["read", BookOpen, "اقرأ في الموقع", "فهرس، تنقل بين الصفحات وتكبير، دون تحميل أي شيء."], ["watch", Play, "شاهد الفيديو", "شرح مصور بترجمة مكتوبة، يعمل داخل الصفحة نفسها."], ["download", Download, "حمّل الملف", "PDF كامل بالقوالب وخطة الثلاثين يوما."]].map(([k, I, t, d]: any) => (
              <A key={k} to={`guide/${k}`} className="glass group rounded-3xl p-7 transition hover:-translate-y-1"><I className="size-8 text-accent" /><h3 className="display mt-4 text-2xl">{t}</h3><p className="mt-2 text-white/70">{d}</p><span className="mt-5 inline-flex items-center gap-1.5 font-bold text-accent">افتح<ArrowLeft className="size-4 transition group-hover:-translate-x-1" /></span></A>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div><div className="text-sm font-bold text-[var(--accent-ink)]">لماذا تنجح</div><h2 className="display mt-2 text-4xl sm:text-5xl">اللعبة وحدها لا تكفي</h2>
            <p className="mt-4 text-[color-mix(in_oklab,var(--foreground)_75%,transparent)]">أفضل النتائج في الدراسات جاءت حين أُضيفت اللعبة إلى طرق تعليم أخرى وتكررت الجلسات. لذلك تنتهي كل لعبة هنا بمراجعة من أربع محطات، وبتعهد مكتوب بما ستطبقه في عملك.</p>
            <ul className="mt-6 space-y-3">{[[Repeat, "تكرار آمن: أخطئ كما تشاء، لا خسارة حقيقية"], [Target, "القرار داخل اللعبة هو المهارة نفسها"], [Users, "مراجعة تربط ما حدث بعملك الحقيقي"]].map(([I, t]: any, i) => <li key={i} className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--accent)_16%,transparent)]"><I className="size-5 text-[var(--accent-ink)]" /></span>{t}</li>)}</ul></div>
          <div className="dark-sec rounded-3xl p-6"><Loop /><div className="mt-5 grid grid-cols-4 gap-2 text-center text-xs text-white/70">{["تجربة اللعب", "ملاحظة وتأمل", "استخلاص المبدأ", "تطبيق في العمل"].map((s, i) => <div key={i} className="rounded-xl bg-white/5 p-3"><div className="display text-2xl text-accent">{i + 1}</div>{s}</div>)}</div><div className="mt-3 text-center text-xs text-white/50">دورة كولب للتعلم بالتجربة · المراجعة بعد اللعب</div></div>
        </div>
      </section>

      <section className="dark-sec relative overflow-hidden grain py-24 text-center"><div className="relative mx-auto max-w-3xl px-5"><h2 className="display text-4xl sm:text-6xl">جرّب أول قرار الآن</h2><p className="mt-4 text-white/70">خمس عشرة دقيقة وتخرج بسؤال تسأله لمديرك في أول طلب تدريب قادم.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><A to="g/market" className="btn btn-accent"><Play className="size-4" />ابدأ بسوق المعلومات</A><A to="guide" className="btn btn-ghost">أو افتح الدليل</A></div></div></section>
      <Footer />
    </div>
  );
}
