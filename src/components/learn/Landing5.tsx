import { useTheme } from "@/lib/theme";
import { useEffect, useState } from "react";
import { A } from "./ui";
import "./games-home.css";
import { useSiteContent } from "@/lib/site-content";
import { gameVisible } from "@/lib/games-visibility";
import gClass from "@/assets/learn/g-classroom.webp";
import imMk from "@/assets/learn/mk_main.webp";
import imPt from "@/assets/learn/pt_main.webp";
import imPj from "@/assets/learn/pj_main.webp";
import imCh from "@/assets/learn/ch_main.webp";
import imPl from "@/assets/learn/pl_main.webp";

/** Concept 5: editorial landing. Real game screenshots as duotone plates that
 *  fade into the page. Dark default, hand-designed light, own toggle. */


export default function Landing5() {
  const { theme } = useTheme();
  const { isVisible } = useSiteContent();
  const v = (id: string) => gameVisible(isVisible, id);
  const anyGame = ['classroom', 'market', 'points', 'project', 'choice'].some(v);
  const first = v('classroom') ? 'g/classroom' : v('market') ? 'g/market' : v('points') ? 'g/points' : v('project') ? 'g/project' : 'g/choice';

  const poster = [
    { id: "classroom", to: "g/classroom", img: gClass, n: "قرارات سريعة", h: "أزمة القاعة", p: "قاعة تدريب ثلاثية الأبعاد. قرر بسرعة قبل أن تنطفئ القاعة." },
    { id: "market", to: "g/market", img: imMk, n: "التعلم بالتجربة", h: "سوق المعلومات", p: "شكوى من مدير وعشر عملات. اصل إلى السبب الحقيقي قبل أن توصي بدورة." },
    { id: "points", to: "g/points", img: imPt, n: "التحدي والتقدم", h: "اقتصاد النقاط", p: "صمم نظام نقاط وشارات، وشاهد أربعين متدربا يستجيبون أسبوعا بعد أسبوع." },
    { id: "project", to: "g/project", img: imPj, n: "التطبيق الكامل", h: "الأسبوع الأخير", p: "أنت مدير مشروع بأربعة أسابيع. كل قرار له ثمن، وبعضه يظهر متأخرا." },
    { id: "choice", to: "g/choice", img: imCh, n: "اختيار النوع", h: "مفترق الطرق", p: "ست حالات تختار فيها النوع المناسب بخريطة القرار، لا بالحماس." },
    { id: "plan", to: "plan", img: imPl, n: "أداة جاهزة", h: "خطتك في ٣٠ يوما", p: "اكتب مشكلتك برقم حالي، فتخرج بخطة أيام جاهزة للطباعة." },
  ].filter((x) => v(x.id));
  const tiles = [
    { c: "r", s: "▲", t: "تحديد الاحتياج" },
    { c: "b", s: "◆", t: "كتابة الأهداف" },
    { c: "y", s: "●", t: "اختيار الطريقة" },
    { c: "g", s: "■", t: "قياس الأثر" },
  ];
  const board = [
    { n: "نورة", s: "٤٬٨٢٠" },
    { n: "خالد", s: "٤٬٣١٠" },
    { n: "ريم", s: "٣٬٩٠٠" },
    { n: "ماجد", s: "٣٬٥٤٠" },
  ];
  return (
    <div className="gh-root" data-c5theme={theme}>
      <header className="gh">
        <div className="gh-bg" aria-hidden="true" />
        <div className="gh-wrap gh-in">
          <div className="gh-chips">
            <span>تعلّم باللعب</span>
            <span>مباشر مع القاعة</span>
            <span>من دليل المدرب</span>
          </div>
          {anyGame ? (
            <h1 className="gh-h1 th">
              العب القرار <mark>قبل</mark> أن تتخذه
            </h1>
          ) : (
            <h1 className="gh-h1 th">
              حوّل قاعتك إلى <mark>منافسة</mark> حيّة
            </h1>
          )}
          <p className="gh-lead">
            {anyGame
              ? "ألعاب ثلاثية الأبعاد تطبّق دليل التعلم القائم على الألعاب. قرر، وجرّب، ثم تعلّم من النتيجة."
              : "اكتب أسئلتك، وشارك رمز الدخول، وشاهد الترتيب يتغير لحظة بلحظة على شاشة القاعة."}
          </p>
          <div className="gh-cta">
            {anyGame ? (
              <A to={first} className="gh-btn">
                <span>ابدأ اللعب</span>
                <span className="gh-ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none"><path d="M15 4.5 7.5 12 15 19.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </A>
            ) : (
              <a href="/quiz" className="gh-btn">
                <span>أنشئ مسابقتك</span>
                <span className="gh-ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none"><path d="M15 4.5 7.5 12 15 19.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </a>
            )}
            <A to="guide/watch" className="gh-ghost">
              <span className="gh-ic" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M17 6.5 6 12l11 5.5Z" fill="currentColor" /></svg>
              </span>
              شاهد الدليل
            </A>
          </div>

          {anyGame && v("classroom") ? (
            <A to="g/classroom" className="gh-shot">
              <img src={gClass} alt="قاعة التدريب ثلاثية الأبعاد من داخل لعبة أزمة القاعة" decoding="async" />
              <span className="gh-hud a">طاقة القاعة ٧٢٪</span>
              <span className="gh-hud b">القرار ٣ / ٧</span>
            </A>
          ) : (
            <div className="gh-stage" aria-hidden="true">
              <div className="gh-phone">
                <div className="gh-pn" />
                <div className="gh-pq">اختر الإجابة</div>
                <div className="gh-pt">
                  {tiles.map((t) => (
                    <i key={t.c} className={"t " + t.c}>{t.s}</i>
                  ))}
                </div>
              </div>
              <div className="gh-screen">
                <div className="gh-top">
                  <span className="gh-code">رمز الدخول ٤٨٢ ٩١٧</span>
                  <span className="gh-q">السؤال ٣ من ٦</span>
                  <span className="gh-ring"><b>١٢</b></span>
                </div>
                <h3 className="gh-qt th">ما أول خطوة قبل تصميم أي برنامج تدريبي؟</h3>
                <div className="gh-tiles">
                  {tiles.map((t) => (
                    <div key={t.c} className={"tile " + t.c}>
                      <i>{t.s}</i>
                      <span>{t.t}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="gh-board">
                <div className="gh-bt">لوحة الترتيب</div>
                {board.map((r, i) => (
                  <div key={r.n} className="row" style={{ animationDelay: `${i * 0.12}s` }}>
                    <b>{i + 1}</b>
                    <i className={"av a" + i} />
                    <span>{r.n}</span>
                    <em>{r.s}</em>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="gh-stats">
            <div><b className="th">٦</b><span>أرقام تكفي للدخول</span></div>
            <div><b className="th">٦</b><span>أنواع أسئلة</span></div>
            <div><b className="th">حي</b><span>ترتيب يتغير لحظيا</span></div>
          </div>
        </div>
      </header>

      <section className="gh-wrap gh-sec">
        <div className="gh-sh">
          <span className="gh-k">الأدوات والألعاب</span>
          <h2 className="th">ابدأ من هنا</h2>
        </div>
        {v("quiz") && (
          <a href="/quiz" className="gh-feat">
            <div className="gh-fv" aria-hidden="true">
              <div className="gh-ftiles">
                {tiles.map((t) => (
                  <div key={t.c} className={"tile " + t.c}>
                    <i>{t.s}</i>
                  </div>
                ))}
              </div>
              <span className="gh-fcode">٤٨٢ ٩١٧</span>
            </div>
            <div className="gh-ft">
              <span className="gh-pill">جديد · للمدربين</span>
              <h3 className="th">مسابقة تفاعلية مباشرة</h3>
              <p>ابنِ مسابقة بأنواع أسئلة متعددة، شارك الرابط مع المتدربين، وشاهدوا لوحة الترتيب الحية على الشاشة حتى يظهر الفائز.</p>
              <span className="gh-btn sm">
                <span>أنشئ مسابقتك</span>
                <span className="gh-ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none"><path d="M15 4.5 7.5 12 15 19.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </span>
            </div>
          </a>
        )}
        {poster.length > 0 && (
          <div className="gh-grid">
            {poster.map((g) => (
              <A key={g.id} to={g.to} className="gh-card">
                <img src={g.img} alt="" loading="lazy" decoding="async" />
                <div className="gh-ct">
                  <span className="gh-pill">{g.n}</span>
                  <h3 className="th">{g.h}</h3>
                  <p>{g.p}</p>
                </div>
              </A>
            ))}
          </div>
        )}
      </section>

      <section className="gh-wrap gh-sec">
        <div className="gh-guide">
          <div>
            <span className="gh-k">الدليل الكامل</span>
            <h2 className="th">اقرأه، شاهده، أو خذه معك</h2>
          </div>
          <div className="gh-grow">
            <A to="guide/read" className="gh-ghost">اقرأه داخل الصفحة</A>
            <A to="guide/watch" className="gh-ghost">شاهد الفيديو</A>
            <A to="guide/download" className="gh-ghost">حمّل نسخة PDF</A>
          </div>
        </div>
      </section>
    </div>
  );
}
