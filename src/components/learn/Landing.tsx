import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BookOpen, Moon, Play, Sun } from "lucide-react";
import { A } from "./ui";
import "./landing3.css";
import ptAlt from "@/assets/learn/pt_alt.webp";
import mkAlt from "@/assets/learn/mk_alt.webp";
import mkMain from "@/assets/learn/mk_main.webp";
import ptMain from "@/assets/learn/pt_main.webp";
import pjMain from "@/assets/learn/pj_main.webp";
import pjAlt from "@/assets/learn/pj_alt.webp";
import chMain from "@/assets/learn/ch_main.webp";
import plMain from "@/assets/learn/pl_main.webp";

/** Concept 3 "المعرض الحي": dark-by-default landing with a hand-designed light
 *  mode (own toggle, self-contained colors), real UI screenshots of the games
 *  as live previews, and a fixed progress rail. Approved by the owner. */

const THEME_KEY = "c3-landing-theme";

function Bar({ url }: { url?: string }) {
  return (
    <div className="bar">
      <i></i>
      <i></i>
      <i></i>
      {url ? <span>{url}</span> : null}
    </div>
  );
}

function Rail({ active, onJump }: { active: string; onJump: (id: string) => void }) {
  const items: [string, string, string][] = [
    ["top", "٠١", "البداية"],
    ["g1", "٠٢", "سوق المعلومات"],
    ["g2", "٠٣", "اقتصاد النقاط"],
    ["g3", "٠٤", "مشروع الأسبوع"],
    ["final", "٠٥", "الختام"],
  ];
  return (
    <aside className="rail" aria-hidden="true">
      <div className="line"></div>
      {items.map(([id, n, label]) => (
        <button
          key={id}
          className={active === id ? "on" : ""}
          onClick={() => onJump(id)}
          tabIndex={-1}
        >
          <b>{n}</b>
          {label}
        </button>
      ))}
    </aside>
  );
}

function GameText({
  n,
  type,
  title,
  desc,
  meta,
  skill,
  to,
}: {
  n: string;
  type: string;
  title: string;
  desc: string;
  meta: string[];
  skill: string;
  to: string;
}) {
  return (
    <div className="gtxt">
      <div className="gnum">{n}</div>
      <span className="gtype">{type}</span>
      <h3 className="display">{title}</h3>
      <p className="gd">{desc}</p>
      <div className="gmeta">
        {meta.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <div className="gskill">
        المهارة: <b>{skill}</b>
      </div>
      <A to={to} className="gplay">
        <i>▶</i>العب الآن
      </A>
    </div>
  );
}

export default function Landing() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [active, setActive] = useState("top");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const ids = ["top", "g1", "g2", "g3", "final"];
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    ids.forEach((id) => {
      const el = root.querySelector(`#${id}`);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const jump = (id: string) => {
    const el = rootRef.current?.querySelector(`#${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="c3" data-c3theme={theme} ref={rootRef}>
      <button
        className="c3-mode"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        title={theme === "dark" ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن"}
        aria-label="تبديل وضع الألوان"
      >
        {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
      </button>

      <Rail active={active} onJump={jump} />

      <header className="hero" id="top">
        <div>
          <span className="badge">
            <i></i>ثلاث ألعاب تُلعب في المتصفح · ودليل من ٣٩ صفحة
          </span>
          <h1 className="display">
            من يلعب
            <br />
            <span className="a">يفهم أسرع</span>
            <br />
            ممن يسمع
          </h1>
          <p className="lead">
            لا نشرح لك كيف تعمل الألعاب في التدريب. نتركك تلعبها: تقرر، تخطئ، ترى النتيجة فورا، ثم
            نراجع معا ماذا حدث. وكل ما فيها مأخوذ من دليل عملي تقرؤه هنا أو تشاهده أو تحمّله.
          </p>
          <div className="cta">
            <A to="g/market" className="btn btn-acc">
              <Play className="size-4" />
              ابدأ اللعب
            </A>
            <A to="guide" className="btn btn-ghost">
              <BookOpen className="size-4" />
              اقرأ الدليل
            </A>
          </div>
          <div className="stats">
            <div>
              <b>٣</b>
              <span>ألعاب كاملة</span>
            </div>
            <div>
              <b>٤</b>
              <span>محطات مراجعة</span>
            </div>
            <div>
              <b>١٥</b>
              <span>دقيقة للعبة</span>
            </div>
          </div>
        </div>
        <div className="stack">
          <A to="g/points" className="frame front" style={{ display: "block" }}>
            <span className="tag-live">واجهة حقيقية من اللعبة</span>
            <Bar url="eslam-selmi.com/games" />
            <img src={ptAlt} alt="لوحة نتائج اقتصاد النقاط" />
          </A>
          <div className="frame back">
            <Bar />
            <img src={mkAlt} alt="" />
          </div>
        </div>
      </header>

      <div className="shead">
        <div className="kicker">ثلاثة مصطلحات، ثلاث ألعاب</div>
        <h2 className="display">كل لعبة تعلّمك مصطلحا بلعبته</h2>
        <p>
          كثير من المدربين يخلطون بين التعلم القائم على الألعاب والتلعيب وألعاب التعلم. العب
          الثلاثة، وستفهم الفرق بنفسك. اللقطات أدناه من الألعاب نفسها، لا رسوما توضيحية.
        </p>
      </div>

      <section className="game" id="g1">
        <GameText
          n="٠١"
          type="التعلم القائم على الألعاب"
          title="سوق المعلومات"
          to="g/market"
          desc="تصلك شكوى من مدير: «موظفونا ضعفاء، نريد دورة». لديك ١٠ عملات لتشتري إجابات. هل تصل إلى السبب الحقيقي قبل أن توصي بدورة؟"
          meta={["٣ حالات", "عملات بثمن", "مراجعة بأربع محطات"]}
          skill="تشخيص السبب الجذري"
        />
        <A to="g/market" className="gviz stack">
          <div className="frame front">
            <Bar url="eslam-selmi.com/games" />
            <img src={mkMain} alt="بنك المعلومات في سوق المعلومات" />
          </div>
          <div className="frame back">
            <Bar />
            <img src={mkAlt} alt="" />
          </div>
        </A>
      </section>

      <section className="game rev" id="g2">
        <GameText
          n="٠٢"
          type="التلعيب"
          title="اقتصاد النقاط"
          to="g/points"
          desc="دورة يتسرب منها ٦٠٪ من المتدربين. صمم نظام نقاط وشارات ومستويات، وشاهد ٤٠ متدربا يستجيبون أسبوعا بعد أسبوع. ثم عدّل قبل أن يفوت الأوان."
          meta={["محاكاة ٨ أسابيع", "٤ أنماط متدربين", "لوحة أرقام"]}
          skill="تصميم الحافز دون قتل الدافعية"
        />
        <A to="g/points" className="gviz stack">
          <div className="frame front">
            <Bar url="eslam-selmi.com/games" />
            <img src={ptMain} alt="اختيار عناصر التلعيب" />
          </div>
          <div className="frame back">
            <Bar />
            <img src={ptAlt} alt="" />
          </div>
        </A>
      </section>

      <section className="game3" id="g3">
        <div className="top">
          <div>
            <div className="gnum">٠٣</div>
            <span className="gtype">ألعاب التعلم</span>
            <h3
              className="display"
              style={{ fontSize: "clamp(34px,3.4vw,50px)", margin: "10px 0 0" }}
            >
              مشروع الأسبوع الأخير
            </h3>
          </div>
          <div>
            <p className="gd">
              أنت مدير مشروع بأربعة أسابيع. جدول وميزانية وجودة، وثقة عميل ومعنويات فريق مخفية. كل
              قرار له ثمن، وبعض الثمن يظهر متأخرا.
            </p>
            <div className="gmeta">
              <span>٨ قرارات</span>
              <span>مؤشرات مخفية</span>
              <span>إعادة اللعب</span>
            </div>
            <div className="gskill">
              المهارة: <b>الموازنة بين الوقت والتكلفة والجودة</b>
            </div>
            <A to="g/project" className="gplay">
              <i>▶</i>العب الآن
            </A>
          </div>
        </div>
        <A to="g/project" className="wide gviz">
          <div className="frame front">
            <Bar url="eslam-selmi.com/games" />
            <img src={pjMain} alt="قرار مورد ناقص في مشروع الأسبوع الأخير" />
          </div>
          <div className="frame back">
            <Bar />
            <img src={pjAlt} alt="" />
          </div>
        </A>
      </section>

      <section className="duo">
        <div className="in">
          <div className="cell">
            <span className="tag">محطة قرار · اللعبة ٤</span>
            <h4 className="display">مفترق الطرق</h4>
            <p>
              ست حالات تختار فيها النوع المناسب بخريطة القرار، لا بالحماس: حافز أم مهارة؟ جلسة
              مباشرة أم فردية؟ هل تكفي الميزانية؟
            </p>
            <A to="g/choice" className="frame" style={{ display: "block" }}>
              <Bar url="eslam-selmi.com/games" />
              <img src={chMain} alt="حالة من مفترق الطرق" />
            </A>
            <A to="g/choice" className="open">
              افتح مفترق الطرق
              <ArrowLeft className="size-4" />
            </A>
          </div>
          <div className="cell">
            <span className="tag">مولّد خطة</span>
            <h4 className="display">خطتك في ٣٠ يوما</h4>
            <p>
              اكتب مشكلتك برقم حالي، وأجب عن أسئلة الخريطة، فتخرج بخطة أيام من الفكرة إلى أول تجربة،
              جاهزة للطباعة.
            </p>
            <A to="plan" className="frame" style={{ display: "block" }}>
              <Bar url="eslam-selmi.com/games" />
              <img src={plMain} alt="خطة الثلاثين يوما" />
            </A>
            <A to="plan" className="open">
              أنشئ خطتك
              <ArrowLeft className="size-4" />
            </A>
          </div>
        </div>
      </section>

      <section className="guide">
        <div className="kicker">الدليل وراء الألعاب</div>
        <h2 className="display" style={{ fontSize: "clamp(30px,3vw,44px)", marginTop: 18 }}>
          ٣٩ صفحة تتحول إلى عادة
        </h2>
        <div className="rows">
          <A to="guide/read" className="grow">
            <span className="n">أ</span>
            <div>
              <h4>اقرأ الدليل كاملا</h4>
              <p>المصطلحات الثلاثة، خريطة القرار، وقائمة الأخطاء الشائعة.</p>
            </div>
            <span className="go">←</span>
          </A>
          <A to="guide/watch" className="grow">
            <span className="n">ب</span>
            <div>
              <h4>شاهد الشرح بالفيديو</h4>
              <p>جولة قصيرة داخل الدليل والألعاب، دون مغادرة الصفحة.</p>
            </div>
            <span className="go">←</span>
          </A>
          <A to="guide/download" className="grow">
            <span className="n">ج</span>
            <div>
              <h4>حمّل نسختك</h4>
              <p>PDF جاهز للطباعة والمراجعة مع فريقك.</p>
            </div>
            <span className="go">←</span>
          </A>
        </div>
      </section>

      <section className="final" id="final">
        <h2 className="display">
          جرّب <span className="a">أول قرار</span> الآن
        </h2>
        <p>خمس عشرة دقيقة وتخرج بسؤال تسأله لمديرك في أول طلب تدريب قادم.</p>
        <div className="cta">
          <A to="g/market" className="btn btn-acc">
            <Play className="size-4" />
            ابدأ بسوق المعلومات
          </A>
          <A to="guide" className="btn btn-ghost">
            أو افتح الدليل
          </A>
        </div>
      </section>
    </div>
  );
}
