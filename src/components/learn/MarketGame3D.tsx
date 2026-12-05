import { Suspense, lazy, useState } from "react";
import { A } from "./ui";
import { CASES, MarketDebrief, SRC } from "./Market";
import type { CaseRes } from "./Market";
import "./market-game.css";
import "./market-learn.css";
const World = lazy(() => import("./MarketWorld"));

/** Wrapper: intro, the 3D world per case, then the end screen and debrief. */
export default function MarketGame3D() {
  const [phase, setPhase] = useState<"intro" | "char" | "lesson" | "how" | "play" | "end">("intro");
  const [who, setWho] = useState<"suit" | "gulf">(() => {
    try {
      return localStorage.getItem("mw-char") === "gulf" ? "gulf" : "suit";
    } catch {
      return "suit";
    }
  });
  const pick = (w: "suit" | "gulf") => {
    setWho(w);
    try {
      localStorage.setItem("mw-char", w);
    } catch {
      /* ignore */
    }
  };
  const [ci, setCi] = useState(0);
  const [res, setRes] = useState<CaseRes[]>([]);
  const total = res.reduce((s, r) => s + r.score, 0);
  const rank = total >= 40 ? "محقق جذور" : total >= 26 ? "محلل واعد" : "متعجل يتعلم";
  if (phase === "play")
    return (
      <Suspense fallback={<div style={{ minHeight: "100svh", background: "#050b1c" }} />}>
        <World
          key={ci}
          ci={ci}
          who={who}
          lastCase={ci === CASES.length - 1}
          onDone={(r) => {
            const all = [...res, r];
            setRes(all);
            if (ci < CASES.length - 1) setCi(ci + 1);
            else {
              setPhase("end");
              window.scrollTo({ top: 0 });
            }
          }}
        />
      </Suspense>
    );
  return (
    <div className="mg" data-mgtheme="dark">
      <div className="mg-bg" aria-hidden="true">
        <div className="mg-beam" />
        <div className="mg-vig" />
        <div className="mg-grain" />
      </div>
      {phase === "intro" && (
        <section className="mg-intro">
          <A to="" className="mg-back">
            كل الألعاب ←
          </A>
          <span className="mg-kick mg-rise">اللعبة الأولى · التعلم القائم على الألعاب</span>
          <h1 className="mg-title th mg-rise" style={{ animationDelay: "150ms" }}>
            سوق
            <br />
            المعلومات
          </h1>
          <p className="mg-lede mg-rise" style={{ animationDelay: "350ms" }}>
            أنت محلل يدخل قاعة فيها خمسة أكشاك للمعلومات. مدير ينتظر توصيتك، وعندك عشر عملات ووقت
            محدود. تحرك بين الأكشاك، اشترِ ما تحتاجه، ثم قف على السبب الذي تراه.
          </p>
          <p className="mg-goal">
            لديك ١٠ عملات في كل حالة. كل سؤال تشتريه من كشك يكلف عملة أو عملتين، وما يتبقى معك في
            النهاية يتحول إلى نقاط إضافية، فاشترِ فقط ما يغيّر قرارك. التحكم: الأسهم أو WASD، أو اضغط
            على الأرض للمشي. على الجوال استخدم عصا التحكم.
          </p>
          <button
            className="mg-cta mg-rise"
            style={{ animationDelay: "550ms", marginTop: 28 }}
            onClick={() => {
              setPhase("char");
              window.scrollTo({ top: 0 });
            }}
          >
            اختر شخصيتك
          </button>
        </section>
      )}
      {phase === "char" && (
        <section className="mg-intro mc">
          <span className="mg-kick mg-rise">قبل أن تبدأ</span>
          <h2 className="mg-title th mg-rise ml-t">اختر شخصيتك</h2>
          <p className="mg-lede mg-rise">هي التي ستتحرك في القاعة وتشتري المعلومات. الاختيار شكل فقط ولا يغير اللعب، ويبقى محفوظا للمرة القادمة.</p>
          <div className="mc-grid">
            {(
              [
                ["suit", "المحلل بالبدلة", "/learn/mw/rb/Business_Male_03/thumb.jpg"],
                ["gulf", "المحلل بالثوب والغترة", "/learn/mw/rb/Male_Adult_19/thumb.jpg"],
              ] as const
            ).map(([k, n, img]) => (
              <button
                key={k}
                className={"mc-card" + (who === k ? " on" : "")}
                onClick={() => pick(k)}
                aria-pressed={who === k}
              >
                <img src={img} alt={n} loading="eager" />
                <b>{n}</b>
              </button>
            ))}
          </div>
          <button
            className="mg-cta mg-rise"
            style={{ marginTop: 24 }}
            onClick={() => {
              setPhase("lesson");
              window.scrollTo({ top: 0 });
            }}
          >
            ابدأ بالدرس
          </button>
        </section>
      )}
      {phase === "lesson" && (
        <section className="mg-intro ml">
          <span className="mg-kick mg-rise">
            الدرس قبل الحالة {ci + 1} من {CASES.length}
          </span>
          <h2 className="mg-title th mg-rise ml-t">المشكلة لها خمسة مصادر محتملة</h2>
          <p className="mg-lede mg-rise">
            قبل أن تحكم، تذكر أن كل مصدر يعطي علاجا مختلفا. التدريب هو علاج واحد فقط من هذه
            العلاجات. اشترِ الأسئلة التي تفرق بين المصادر، ولا تشترِ ما لا يغير قرارك.
          </p>
          <div className="ml-grid">
            {(Object.keys(SRC) as (keyof typeof SRC)[]).map((k) => (
              <div className="ml-row" key={k}>
                <b>{SRC[k].n}</b>
                <span>{SRC[k].d}</span>
                <em>العلاج: {SRC[k].fix}</em>
              </div>
            ))}
          </div>
          <p className="mg-goal">الحالة القادمة: {CASES[ci].title}</p>
          <button
            className="mg-cta mg-rise"
            style={{ marginTop: 20 }}
            onClick={() => {
              setPhase("how");
              window.scrollTo({ top: 0 });
            }}
          >
            كيف ألعب؟
          </button>
        </section>
      )}
      {phase === "how" && (
        <section className="mg-intro ml">
          <span className="mg-kick mg-rise">قبل أن تدخل</span>
          <h2 className="mg-title th mg-rise ml-t">كيف تلعب في ثلاث خطوات</h2>
          <div className="ml-grid">
            <div className="ml-row">
              <b>١ تحرك</b>
              <span>أسهم الكيبورد أو WASD، أو اضغط على الأرض بالماوس. على الجوال استخدم العصا.</span>
            </div>
            <div className="ml-row">
              <b>٢ اجمع الأدلة</b>
              <span>السهم الأصفر يدلك على أقرب سؤال. قف على دائرته لحظة لتشتري إجابته بعملة أو اثنتين.</span>
            </div>
            <div className="ml-row">
              <b>٣ احكم</b>
              <span>بعد ثلاثة أدلة أو أكثر، اتبع السهم إلى لوحة السبب الجذري وقف عليها. كلما وفرت عملات زادت نقاطك.</span>
            </div>
          </div>
          <p className="mg-goal">هدفك: اكتشف السبب الحقيقي للشكوى بأقل عدد من العملات، وقبل أن ينتهي الوقت.</p>
          <button
            className="mg-cta mg-rise"
            style={{ marginTop: 20 }}
            onClick={() => {
              setPhase("play");
              window.scrollTo({ top: 0 });
            }}
          >
            ادخل القاعة
          </button>
        </section>
      )}
      {phase === "end" && (
        <section className="mg-end">
          <span className="mg-kick mg-rise">نهاية الملفات</span>
          <h2 className="mg-title th mg-rise">{rank}</h2>
          <div className="mg-total mg-rise">
            <b className="th">{total}</b>
            <span>نقطة</span>
          </div>
          <div className="mg-end-act">
            <button
              className="mg-cta s"
              onClick={() => {
                setRes([]);
                setCi(0);
                setPhase("intro");
              }}
            >
              العب من جديد
            </button>
            <A to="" className="mg-ghost">
              كل الألعاب
            </A>
          </div>
          <div className="ml-sum">
            <h3 className="th">ملخص التعلم</h3>
            {res.map((r, i) => (
              <div className={"ml-case " + (r.correct ? "ok" : "no")} key={r.id}>
                <b>{CASES[i].title}</b>
                <p>
                  السبب الحقيقي: {SRC[CASES[i].cause].n}. العلاج المناسب: {SRC[CASES[i].cause].fix}.
                </p>
                <p>
                  {r.correct
                    ? "وصلت إلى السبب الصحيح."
                    : "اخترت " +
                      SRC[r.picked].n +
                      "، والمصدر الصحيح كان " +
                      SRC[CASES[i].cause].n +
                      "."}{" "}
                  اشتريت {r.asked.length} أسئلة
                  {r.noise > 0 ? "، منها " + r.noise + " لم تغير قرارك" : ""}.
                </p>
              </div>
            ))}
          </div>
          <div className="mg-debrief">
            <MarketDebrief res={res} />
          </div>
        </section>
      )}
    </div>
  );
}
