import { useTheme } from "@/lib/theme";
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

/** /games home — premium editorial landing. Dark default, hand-designed light, own toggle. */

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
            <h1 className="gh-h1 th">العب القرار <mark>قبل</mark> أن تتخذه</h1>
          ) : (
            <h1 className="gh-h1 th">حوّل قاعتك إلى <mark>منافسة حيّة</mark></h1>
          )}
          <p className="gh-lead">
            {anyGame
              ? "ألعاب ثلاثية الأبعاد تطبّق دليل التعلم القائم على الألعاب. قرر، وجرّب، ثم تعلّم من النتيجة."
              : "اكتب أسئلتك، وشارك رمز الدخول، وشاهد الترتيب يتغير لحظة بلحظة على شاشة القاعة."}
          </p>
          <div className="gh-cta">
            {anyGame ? (
              <A to={first} className="gh-btn">ابدأ اللعب</A>
            ) : (
              <a href="/quiz" className="gh-btn">أنشئ مسابقتك</a>
            )}
            <A to="guide/watch" className="gh-ghost">شاهد الدليل</A>
          </div>

          {anyGame && v("classroom") ? (
            <A to="g/classroom" className="gh-shot">
              <img src={gClass} alt="قاعة التدريب ثلاثية الأبعاد من داخل لعبة أزمة القاعة" decoding="async" />
              <span className="gh-hud a">طاقة القاعة ٧٢٪</span>
              <span className="gh-hud b">القرار ٣ / ٧</span>
            </A>
          ) : (
            <div className="gh-scene">
              <div className="gh-qscreen" aria-hidden="true">
                <div className="gh-qs-top">
                  <span className="gh-qs-chip">رمز الدخول ٤٨٢ ٩١٧</span>
                  <span className="gh-qs-q">السؤال ٣ من ٦</span>
                  <span className="gh-qs-ring"><b>١٢</b></span>
                </div>
                <div className="gh-qs-h th">
                  ما أول خطوة قبل تصميم أي برنامج تدريبي؟
                  <span className="gh-qs-live">أجاب ١٨ من ٢٤ متدربا</span>
                </div>
                <div className="gh-qs-tiles">
                  {tiles.map((t) => (
                    <div key={t.c} className={"gh-qt " + t.c}><i>{t.s}</i>{t.t}</div>
                  ))}
                </div>
              </div>
              <div className="gh-qboard" aria-hidden="true">
                <h5>لوحة الترتيب</h5>
                {board.map((r, i) => (
                  <div key={r.n} className="gh-qb-row">
                    <b>{i + 1}</b>
                    <i className={"av" + i} />
                    <span>{r.n}</span>
                    <em>{r.s}</em>
                  </div>
                ))}
              </div>
              <div className="gh-qphone" aria-hidden="true">
                <div className="notch" />
                <div className="plbl">اختر الإجابة</div>
                <div className="pgrid">
                  <i className="av0" /><i className="av1" /><i className="av2" /><i className="av3" />
                </div>
              </div>
            </div>
          )}
          {!anyGame && (
            <>
              <div className="gh-floor" aria-hidden="true" />
              <div className="gh-stats">
                <div><b className="th">٦</b><span>أرقام تكفي للدخول</span></div>
                <div><b className="th">٦</b><span>أنواع أسئلة مختلفة</span></div>
                <div><b className="th">لحظي</b><span>ترتيب يتغير أمام القاعة</span></div>
              </div>
            </>
          )}
        </div>
      </header>

      {v("quiz") && !anyGame && (
        <section className="gh-wrap gh-sec">
          <div className="gh-eyebrow">كيف تشتغل</div>
          <h2 className="th">ثلاث خطوات، والقاعة كلها معك</h2>
          <div className="gh-steps">
            <div className="gh-step">
              <b className="th">٠١</b>
              <h3>اكتب أسئلتك</h3>
              <p>اختيار من متعدد، صح وخطأ، ترتيب، وإجابة قصيرة. كل سؤال له وقته ونقاطه.</p>
            </div>
            <div className="gh-step">
              <b className="th">٠٢</b>
              <h3>شارك الرمز</h3>
              <p>ستة أرقام تظهر على الشاشة، والمتدرب يدخل باسمه من موبايله من غير أي تسجيل.</p>
            </div>
            <div className="gh-step">
              <b className="th">٠٣</b>
              <h3>شاهد الفائز</h3>
              <p>لوحة ترتيب حية بعد كل سؤال، ومنصة تتويج تعلن الأوائل في النهاية.</p>
            </div>
          </div>
        </section>
      )}

      <section className="gh-wrap gh-sec">
        <div className="gh-eyebrow">{anyGame ? "الأدوات والألعاب" : "الأداة"}</div>
        <h2 className="th">ابدأ من هنا</h2>
        {v("quiz") && (
          <a href="/quiz" className="gh-feat">
            <div className="gh-ft">
              <span className="gh-pill">جديد · للمدربين</span>
              <h3 className="th">مسابقة تفاعلية مباشرة</h3>
              <p>ابنِ مسابقتك في دقائق، شارك الرابط مع المتدربين، وتابع لوحة الترتيب الحية على شاشة القاعة حتى تتويج الفائز.</p>
              <span className="gh-btn sm">أنشئ مسابقتك</span>
            </div>
            <div className="gh-fv" aria-hidden="true">
              <span className="gh-fcode">٤٨٢ ٩١٧</span>
              <div className="gh-ftiles">
                {tiles.map((t) => (<div key={t.c} className={t.c}>{t.s}</div>))}
              </div>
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
        <div className="gh-eyebrow">الدليل الكامل</div>
        <h2 className="th">اقرأه، شاهده، أو خذه معك</h2>
        <div className="gh-guide">
          <A to="guide/read"><span>اقرأ الدليل داخل الصفحة</span><em>←</em></A>
          <A to="guide/watch"><span>شاهد الفيديو</span><em>←</em></A>
          <A to="guide/download"><span>حمّل نسخة PDF</span><em>←</em></A>
        </div>
      </section>
    </div>
  );
}
