import { useEffect, useState } from "react";
import { A } from "./ui";
import "./landing5.css";
import hero from "@/assets/learn/c5-hero.webp";
import gClass from "@/assets/learn/g-classroom.webp";
import heroM from "@/assets/learn/c5-hero-m.webp";

/** Concept 5: editorial landing. Real game screenshots as duotone plates that
 *  fade into the page. Dark default, hand-designed light, own toggle. */

const THEME_KEY = "c5-landing-theme";

export default function Landing5() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  return (
    <div className="c5" data-c5theme={theme}>
      <button
        className="c5-mode"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        aria-label={theme === "dark" ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن"}
      >
        <span></span>
      </button>

      <header className="hero wrap">
        <div className="htxt">
          <span className="kicker">التعلم باللعب · دليل عملي</span>
          <h1 className="th">
            العب القرار
            <br />
            قبل أن تتخذه
          </h1>
          <p className="lead">
            خمس تجارب تفاعلية تطبّق دليل التعلم القائم على الألعاب كاملا. ادخل قاعة ثلاثية الأبعاد،
            اجمع الأدلة، واحكم بنفسك.
          </p>
          <div className="hbtns">
            <A to="g/classroom" className="btn">
              ابدأ اللعب
            </A>
            <A to="guide/watch" className="btn ghost">
              شاهد الدليل
            </A>
          </div>
        </div>
        <A to="g/market" className="hshot">
          <picture>
            <source media="(max-width:820px)" srcSet={heroM} />
            <img src={hero} alt="قاعة سوق المعلومات ثلاثية الأبعاد من داخل اللعبة" decoding="async" />
          </picture>
          <span className="cap">لقطة حقيقية من داخل لعبة سوق المعلومات</span>
        </A>
      </header>

      <section className="how wrap">
        <h2 className="th sec">كيف تلعب</h2>
        <ol>
          <li>
            <b className="th">١</b>
            <h3>اختر شخصيتك</h3>
            <p>ادخل اللعبة بالبدلة أو بالزي الخليجي، ثم تحرك بالأسهم أو باللمس.</p>
          </li>
          <li>
            <b className="th">٢</b>
            <h3>اتبع السهم الأصفر</h3>
            <p>يدلك على الخطوة التالية. قف على الدائرة لتشتري إجابة بعملة.</p>
          </li>
          <li>
            <b className="th">٣</b>
            <h3>احكم ثم تعلّم</h3>
            <p>بعد الحكم يشرح لك الدليل ما فاتك وما كان يغير قرارك.</p>
          </li>
        </ol>
      </section>

      <section className="games wrap">
        <h2 className="th sec">الألعاب</h2>
        <div className="gcards">
          <A to="g/classroom" className="gc">
            <div className="im">
              <img src={gClass} alt="" loading="lazy" decoding="async" />
            </div>
            <span className="glabel">١ · قرارات سريعة</span>
            <h3 className="th">أزمة القاعة</h3>
            <p>قاعة تدريب ثلاثية الأبعاد. قرر بسرعة قبل أن تنطفئ القاعة.</p>
            <em>العب الآن ←</em>
          </A>
          <A to="g/points" className="gc">
            <div className="im">
              <div className="stat"><b className="th">٤٠</b><span>متدربا يستجيبون لنظام نقاطك</span></div>
            </div>
            <span className="glabel">٢ · التحدي والتقدم</span>
            <h3 className="th">اقتصاد النقاط</h3>
            <p>صمم نظام نقاط وشارات، وشاهد أربعين متدربا يستجيبون أسبوعا بعد أسبوع.</p>
            <em>العب الآن ←</em>
          </A>
          <A to="g/project" className="gc">
            <div className="im">
              <div className="stat"><b className="th">٤</b><span>أسابيع وقرارات لها ثمن</span></div>
            </div>
            <span className="glabel">٣ · التطبيق الكامل</span>
            <h3 className="th">الأسبوع الأخير</h3>
            <p>أنت مدير مشروع بأربعة أسابيع. كل قرار له ثمن، وبعض الثمن يظهر متأخرا.</p>
            <em>العب الآن ←</em>
          </A>
        </div>
        <div className="gmini">
          <A to="g/choice" className="gm">
            <h3 className="th">مفترق الطرق</h3>
            <p>ست حالات تختار فيها النوع المناسب بخريطة القرار، لا بالحماس.</p>
            <em>افتح مفترق الطرق ←</em>
          </A>
          <A to="plan" className="gm">
            <h3 className="th">خطتك في ٣٠ يوما</h3>
            <p>اكتب مشكلتك برقم حالي، فتخرج بخطة أيام جاهزة للطباعة.</p>
            <em>أنشئ خطتك ←</em>
          </A>
        </div>
      </section>

      <section className="block guide wrap">
        <span className="glabel">الدليل الكامل</span>
        <h2 className="gtitle th" style={{ fontSize: "clamp(34px,4.4vw,60px)" }}>
          اقرأه، شاهده، أو خذه معك
        </h2>
        <div className="row">
          <A to="guide/read">اقرأه داخل الصفحة</A>
          <A to="guide/watch">شاهد الفيديو</A>
          <A to="guide/download">حمّل نسخة PDF</A>
        </div>
      </section>

      <section className="final">
        <div className="wrap">
          <h2 className="th">
            أول قرار لك
            <br />
            يبدأ الآن
          </h2>
          <A to="g/market" className="btn">
            ابدأ اللعب
          </A>
        </div>
      </section>
    </div>
  );
}
