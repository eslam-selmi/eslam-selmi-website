import { useEffect, useState } from "react";
import { A } from "./ui";
import "./landing5.css";
import mk from "@/assets/learn/c5-mk.webp";
import mkM from "@/assets/learn/c5-mk-m.webp";
import mk2 from "@/assets/learn/c5-mk2.webp";
import mk2M from "@/assets/learn/c5-mk2-m.webp";
import pt from "@/assets/learn/c5-pt.webp";
import ptM from "@/assets/learn/c5-pt-m.webp";
import pj from "@/assets/learn/c5-pj.webp";
import pjM from "@/assets/learn/c5-pj-m.webp";

/** Concept 5: editorial landing. Real game screenshots as duotone plates that
 *  fade into the page. Dark default, hand-designed light, own toggle. */

const THEME_KEY = "c5-landing-theme";

function Plate({
  cls,
  desk,
  mob,
  cap,
  to,
}: {
  cls?: string;
  desk: string;
  mob: string;
  cap: string;
  to: string;
}) {
  return (
    <A to={to} className={`plate ${cls ?? ""}`}>
      <picture>
        <source media="(max-width:640px)" srcSet={mob} />
        <img src={desk} alt={cap} loading="lazy" decoding="async" />
      </picture>
      <span className="cap">{cap}</span>
    </A>
  );
}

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
        <span className="kicker">التعلم باللعب · دليل عملي</span>
        <h1 className="th">
          من يلعب
          <br />
          يفهم أسرع
          <br />
          <em>ممن يسمع</em>
        </h1>
        <p className="lead">
          ثلاث ألعاب تفاعلية تطبّق دليل التعلم القائم على الألعاب كاملا، خطوة بخطوة، حتى تتقن الفكرة
          بيدك لا بأذنك.
        </p>
        <A to="g/market" className="btn">
          ابدأ اللعب
        </A>
      </header>
      <Plate cls="heroplate" to="g/market" desk={mk} mob={mkM} cap="من داخل لعبة سوق المعلومات" />

      <section className="block g1 wrap">
        <div className="grid">
          <div className="txt">
            <span className="glabel">اللعبة الأولى · التعلم بالتجربة</span>
            <h2 className="gtitle th">
              سوق
              <br />
              المعلومات
            </h2>
            <p className="gline">
              تصلك شكوى من مدير وعشرة رموز لتشتري بها إجابات. هل تصل إلى السبب الحقيقي قبل أن توصي
              بدورة؟
            </p>
            <A to="g/market" className="glink">
              العب الآن ←
            </A>
          </div>
          <Plate to="g/market" desk={mk2} mob={mk2M} cap="جولة تفاوض حقيقية من اللعبة" />
        </div>
      </section>

      <section className="block g2 wrap">
        <Plate to="g/points" desk={pt} mob={ptM} cap="لوحة النقاط أثناء اللعب" />
        <span className="glabel" style={{ marginTop: 56 }}>
          اللعبة الثانية · التحدي والتقدم
        </span>
        <h2 className="gtitle th">
          اقتصاد
          <br />
          النقاط
        </h2>
        <p className="gline">
          صمم نظام نقاط وشارات ومستويات، وشاهد أربعين متدربا يستجيبون أسبوعا بعد أسبوع، ثم عدّل قبل
          أن يفوت الأوان.
        </p>
        <A to="g/points" className="glink">
          العب الآن ←
        </A>
      </section>

      <section className="block g3 wrap">
        <div className="head">
          <span className="glabel">اللعبة الثالثة · التطبيق الكامل</span>
          <h2 className="gtitle th">الأسبوع الأخير</h2>
          <p className="gline">
            أنت مدير مشروع بأربعة أسابيع. كل قرار له ثمن، وبعض الثمن يظهر متأخرا.
          </p>
          <A to="g/project" className="glink">
            العب الآن ←
          </A>
        </div>
        <Plate to="g/project" desk={pj} mob={pjM} cap="لوحة المشروع النهائية" />
      </section>

      <section className="block duo wrap">
        <div className="cols">
          <div>
            <h3 className="th">مفترق الطرق</h3>
            <p>ست حالات تختار فيها النوع المناسب بخريطة القرار، لا بالحماس.</p>
            <A to="g/choice" className="glink">
              افتح مفترق الطرق ←
            </A>
          </div>
          <div>
            <h3 className="th">خطتك في ٣٠ يوما</h3>
            <p>اكتب مشكلتك برقم حالي، فتخرج بخطة أيام جاهزة للطباعة.</p>
            <A to="plan" className="glink">
              أنشئ خطتك ←
            </A>
          </div>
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
