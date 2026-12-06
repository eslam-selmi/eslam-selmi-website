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

/** /games home — «بوب» premium game energy. Dark default, own toggle, brand navy + turquoise. */

const Crown = () => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 7.5 7.5 11 12 4.5 16.5 11 21 7.5 19.5 18h-15z"/></svg>
);
const Bolt = () => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 5 13.5h5L9.5 22 19 10h-5.5z"/></svg>
);
const Trophy = () => (
  <svg width=".9em" height=".9em" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ verticalAlign: "-.12em" }}><path d="M6 2h12v2h3v3a5 5 0 0 1-5 5h-.4A6 6 0 0 1 13 15.9V18h3v2H8v-2h3v-2.1A6 6 0 0 1 8.4 12H8a5 5 0 0 1-5-5V4h3V2zM5 6v1a3 3 0 0 0 2 2.8V6H5zm14 0h-2v3.8A3 3 0 0 0 19 7V6h0z"/></svg>
);
const Phone = () => (
  <svg width="1.1em" height="1.1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18.5h2"/></svg>
);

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
          <div className="gh-copy">
            <span className="gh-badge">{anyGame ? "تعلّم باللعب" : "لعبة جماعية مباشرة"}</span>
            {anyGame ? (
              <h1 className="gh-h1 th">العب القرار <mark>قبل</mark> أن تتخذه</h1>
            ) : (
              <h1 className="gh-h1 th">اللعب أسرع طريق <mark>للتعلّم</mark></h1>
            )}
            <p className="gh-lead">
              {anyGame
                ? "ألعاب ثلاثية الأبعاد تطبّق دليل التعلم القائم على الألعاب. قرر، وجرّب، ثم تعلّم من النتيجة."
                : "حوّل أي تدريب إلى مسابقة مباشرة: أسئلة ملونة، نقاط وسرعة، لوحة ترتيب تشتعل، وتتويج في النهاية. المتدرب يدخل برمز من موبايله في ثواني."}
            </p>
            <div className="gh-cta">
              {anyGame ? (
                <A to={first} className="gh-btn">ابدأ اللعب</A>
              ) : (
                <a href="/quiz" className="gh-btn">أنشئ مسابقتك</a>
              )}
              <A to="guide/watch" className="gh-ghost">شاهد الدليل</A>
            </div>
          </div>

          <div className="gh-comp">
            {anyGame && v("classroom") ? (
              <A to="g/classroom" className="gh-shot">
                <img src={gClass} alt="قاعة التدريب ثلاثية الأبعاد من داخل لعبة أزمة القاعة" decoding="async" />
                <span className="gh-hud a">طاقة القاعة ٧٢٪</span>
                <span className="gh-hud b">القرار ٣ / ٧</span>
              </A>
            ) : (
              <>
                <div className="gh-qscreen" aria-hidden="true">
                  <div className="gh-qs-top">
                    <span className="gh-qs-chip">رمز الدخول ٤٨٢ ٩١٧</span>
                    <span className="gh-qs-q">السؤال ٣ من ٦ · ١٢ ث</span>
                  </div>
                  <div className="gh-qs-h th">ما أول خطوة قبل تصميم أي برنامج تدريبي؟</div>
                  <div className="gh-qs-tiles">
                    {tiles.map((t) => (
                      <div key={t.c} className={"gh-qt " + t.c}><i>{t.s}</i>{t.t}</div>
                    ))}
                  </div>
                </div>
                <span className="gh-stk k1"><Crown /> +٤٨٠ نقطة</span>
                <span className="gh-stk k4">✦ سلسلة ٥ صح</span>
                <span className="gh-stk k2"><Bolt /> أسرع إجابة</span>
                <span className="gh-stk k3">✓ إجابة صحيحة!</span>
                <div className="gh-qboard" aria-hidden="true">
                  <h5><Crown /> لوحة الترتيب</h5>
                  {board.map((r, i) => (
                    <div key={r.n} className="gh-qb-row">
                      <i className={"av" + i} />
                      <span>{r.n}</span>
                      <em>{r.s}</em>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {v("quiz") && !anyGame && (
        <section className="gh-wrap gh-sec">
          <div className="gh-sech">
            <h2 className="th">تلعب في ٣ خطوات</h2>
            <p>من فتح الصفحة إلى تتويج البطل، كل شيء يشتغل في دقائق.</p>
          </div>
          <div className="gh-steps">
            <div className="gh-step s1">
              <b className="num th">١</b>
              <div className="ic2">✎</div>
              <h3>اكتب أسئلتك</h3>
              <p>اختيار من متعدد، صح وخطأ، ترتيب، وإجابة قصيرة. كل سؤال له وقته ونقاطه.</p>
            </div>
            <div className="gh-step s2">
              <b className="num th">٢</b>
              <div className="ic2"><Phone /></div>
              <h3>شارك الرمز</h3>
              <p>٦ أرقام تظهر على الشاشة، والمتدرب داخل من موبايله بلا تسجيل ولا تطبيق.</p>
            </div>
            <div className="gh-step s3">
              <b className="num th">٣</b>
              <div className="ic2"><Trophy /></div>
              <h3>توّج البطل</h3>
              <p>لوحة ترتيب حية بعد كل سؤال، ومنصة تتويج تعلن الأوائل أمام القاعة.</p>
            </div>
          </div>
        </section>
      )}

      {v("quiz") && !anyGame && (
        <section className="gh-wrap gh-sec">
          <div className="gh-join">
            <div className="gh-jt">
              <h2 className="th">رمز واحد… <span>والقاعة كلها جوّه</span></h2>
              <p>اعرض الرمز على شاشة القاعة أو خلّيهم يمسحون QR، وشاهد الأسماء تظهر واحدا ورا واحد في اللوبي المباشر.</p>
              <div className="gh-cta">
                <a href="/quiz" className="gh-btn">جرّب الآن</a>
              </div>
            </div>
            <div className="gh-code6" dir="ltr" aria-hidden="true">
              <b>٤</b><b>٨</b><b>٢</b><b>٩</b><b>١</b><b>٧</b>
            </div>
          </div>
        </section>
      )}

      <section className="gh-wrap gh-sec">
        <div className="gh-eyebrow">{anyGame ? "الأدوات والألعاب" : "الأداة"}</div>
        <h2 className="th gh-h2">ابدأ من هنا</h2>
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
        <h2 className="th gh-h2">اقرأ الدليل أو شاهده أو حمّله</h2>
        <div className="gh-guide">
          <A to="guide/read" className="gh-gcard">
            <span className="gh-gic g1"><svg width="1.15em" height="1.15em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span>
            <span className="gh-gtx"><b>اقرأ الدليل</b><i>داخل الصفحة · ١٣ دقيقة قراءة</i></span>
            <em>←</em>
          </A>
          <A to="guide/watch" className="gh-gcard">
            <span className="gh-gic g2"><svg width="1.1em" height="1.1em" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></span>
            <span className="gh-gtx"><b>شاهد الفيديو</b><i>٨ دقائق</i></span>
            <em>←</em>
          </A>
          <A to="guide/download" className="gh-gcard">
            <span className="gh-gic g3"><svg width="1.1em" height="1.1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></span>
            <span className="gh-gtx"><b>حمّل نسخة PDF</b><i>جاهزة للطباعة</i></span>
            <em>←</em>
          </A>
        </div>
      </section>

      <section className="gh-wrap">
        <div className="gh-outro">
          <span className="gh-osh o1" aria-hidden="true">▲</span>
          <span className="gh-osh o2" aria-hidden="true">◆</span>
          <span className="gh-osh o3" aria-hidden="true">●</span>
          <span className="gh-osh o4" aria-hidden="true">■</span>
          <span className="gh-ostk">✦ مجانا بالكامل</span>
          <h2 className="th">جاهز تشعل المنافسة؟ <span className="gh-trophy"><Trophy /></span></h2>
          <p className="gh-op">ثلاث خطوات تفصلك عن أول مسابقة: اكتب أسئلتك، شارك الرمز، وتوّج بطل القاعة.</p>
          <div className="gh-cta">
            {anyGame ? (
              <A to={first} className="gh-btn">ابدأ اللعب</A>
            ) : (
              <a href="/quiz" className="gh-btn">أنشئ مسابقتك مجانا</a>
            )}
            <A to="guide/read" className="gh-ghost">اقرأ الدليل</A>
          </div>
        </div>
      </section>
    </div>
  );
}
