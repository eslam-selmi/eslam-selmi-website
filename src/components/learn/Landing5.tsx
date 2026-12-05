import { useTheme } from "@/lib/theme";
import { useEffect, useState } from "react";
import { A } from "./ui";
import "./landing5.css";
import { useSiteContent } from "@/lib/site-content";
import { gameVisible } from "@/lib/games-visibility";
import gClass from "@/assets/learn/g-classroom.webp";

/** Concept 5: editorial landing. Real game screenshots as duotone plates that
 *  fade into the page. Dark default, hand-designed light, own toggle. */


export default function Landing5() {
  const { theme } = useTheme();
  const { isVisible } = useSiteContent();
  const v = (id: string) => gameVisible(isVisible, id);
  const anyGame = ['classroom', 'market', 'points', 'project', 'choice'].some(v);
  const first = v('classroom') ? 'g/classroom' : v('market') ? 'g/market' : v('points') ? 'g/points' : v('project') ? 'g/project' : 'g/choice';

  return (
    <div className="c5" data-c5theme={theme}>

      <header className="hero wrap">
        <div className="htxt">
          <span className="kicker">التعلم باللعب · دليل عملي</span>
          <h1 className="th">
            العب القرار
            <br />
            قبل أن تتخذه
          </h1>
          <p className="lead">
            {anyGame
              ? "ألعاب ثلاثية الأبعاد تطبّق دليل التعلم القائم على الألعاب. قرر، وجرّب، ثم تعلّم من النتيجة."
              : "مسابقة مباشرة تديرها بنفسك مع القاعة: اكتب الأسئلة، وشارك الرمز، وشاهد الترتيب لحظة بلحظة."}
          </p>
          <div className="hbtns">
            {anyGame ? (
              <A to={first} className="btn">
                ابدأ اللعب
              </A>
            ) : (
              <a href="/quiz" className="btn">
                افتح المسابقة
              </a>
            )}
            <A to="guide/watch" className="btn ghost">
              شاهد الدليل
            </A>
          </div>
        </div>
        {v("classroom") && (
          <A to="g/classroom" className="hshot">
            <img src={gClass} alt="قاعة التدريب ثلاثية الأبعاد من داخل لعبة أزمة القاعة" decoding="async" />
            <span className="cap">لقطة حقيقية من داخل لعبة أزمة القاعة</span>
          </A>
        )}
      </header>

      {anyGame && <section className="how wrap">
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
      </section>}

      <section className="games wrap">
        <h2 className="th sec">الألعاب</h2>
        <div className="gcards">
          {v("quiz") && (
            <a href="/quiz" className="gc">
              <div className="im">
                <div className="stat"><b className="th">٦</b><span>أرقام هي رمز دخول القاعة للمنافسة المباشرة</span></div>
              </div>
              <span className="glabel">جديد · للمدربين</span>
              <h3 className="th">مسابقة تفاعلية مباشرة</h3>
              <p>ابنِ مسابقة بأنواع أسئلة متعددة، شارك الرابط مع المتدربين، وشاهدوا لوحة الترتيب الحية على الشاشة حتى يظهر الفائز.</p>
              <em>أنشئ مسابقتك ←</em>
            </a>
          )}
          {v("classroom") && <A to="g/classroom" className="gc">
            <div className="im">
              <img src={gClass} alt="" loading="lazy" decoding="async" />
            </div>
            <span className="glabel">١ · قرارات سريعة</span>
            <h3 className="th">أزمة القاعة</h3>
            <p>قاعة تدريب ثلاثية الأبعاد. قرر بسرعة قبل أن تنطفئ القاعة.</p>
            <em>العب الآن ←</em>
          </A>}
          {v("points") && <A to="g/points" className="gc">
            <div className="im">
              <div className="stat"><b className="th">٤٠</b><span>متدربا يستجيبون لنظام نقاطك</span></div>
            </div>
            <span className="glabel">٢ · التحدي والتقدم</span>
            <h3 className="th">اقتصاد النقاط</h3>
            <p>صمم نظام نقاط وشارات، وشاهد أربعين متدربا يستجيبون أسبوعا بعد أسبوع.</p>
            <em>العب الآن ←</em>
          </A>}
          {v("project") && <A to="g/project" className="gc">
            <div className="im">
              <div className="stat"><b className="th">٤</b><span>أسابيع وقرارات لها ثمن</span></div>
            </div>
            <span className="glabel">٣ · التطبيق الكامل</span>
            <h3 className="th">الأسبوع الأخير</h3>
            <p>أنت مدير مشروع بأربعة أسابيع. كل قرار له ثمن، وبعض الثمن يظهر متأخرا.</p>
            <em>العب الآن ←</em>
          </A>}
        </div>
        {(v("choice") || v("plan")) && <div className="gmini">
          {v("choice") && <A to="g/choice" className="gm">
            <h3 className="th">مفترق الطرق</h3>
            <p>ست حالات تختار فيها النوع المناسب بخريطة القرار، لا بالحماس.</p>
            <em>افتح مفترق الطرق ←</em>
          </A>}
          {v("plan") && <A to="plan" className="gm">
            <h3 className="th">خطتك في ٣٠ يوما</h3>
            <p>اكتب مشكلتك برقم حالي، فتخرج بخطة أيام جاهزة للطباعة.</p>
            <em>أنشئ خطتك ←</em>
          </A>}
        </div>}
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
          {anyGame ? (
            <A to={first} className="btn">
              ابدأ اللعب
            </A>
          ) : (
            <a href="/quiz" className="btn">
              افتح المسابقة
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
