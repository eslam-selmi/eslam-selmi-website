import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { A } from "./ui";
import { CASES, ORDER, SRC, TOKENS, MarketDebrief } from "./Market";
import type { CaseRes, Q, Src } from "./Market";
import "./market-game.css";

/** سوق المعلومات, reimagined: a cinematic investigation room.
 *  Buy evidence with tokens, read it, assign every card to a suspected cause
 *  (or mark it as not changing the decision), then deliver a verdict and see
 *  the truth, including the evidence you never bought. */

const THEME_KEY = "c5-landing-theme";
const SHORT: Record<Src, string> = {
  perf: "المهارة",
  logs: "السجلات",
  tools: "الأدوات",
  incent: "الحوافز",
  proc: "الإجراءات",
};
type Link = Src | "none";
type Card = { id: string; src: Src; qi: number; q: Q };
type Phase = "intro" | "play" | "reveal" | "end";

function Dust({ theme }: { theme: "dark" | "light" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 700;
    const N = small ? 26 : 56;
    let w = 0,
      h = 0,
      raf = 0,
      alive = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const ps = Array.from({ length: N }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.8,
      s: 0.02 + Math.random() * 0.05,
      d: Math.random() * 6.28,
      a: 0.15 + Math.random() * 0.45,
    }));
    const fit = () => {
      const r = cv.getBoundingClientRect();
      w = r.width;
      h = r.height;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);
    const col = theme === "dark" ? "190,236,232" : "10,22,51";
    let last = performance.now();
    const draw = (t: number) => {
      if (!alive) return;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        if (!reduce) {
          p.y -= p.s * dt;
          p.x += Math.sin(t / 4000 + p.d) * 0.006 * dt * 10;
          if (p.y < -0.02) {
            p.y = 1.02;
            p.x = Math.random();
          }
        }
        // brighter inside the beam (a diagonal band)
        const inBeam = Math.max(0, 1 - Math.abs(p.x - (0.72 - p.y * 0.35)) / 0.2);
        ctx.fillStyle = `rgba(${col},${(p.a * (0.25 + inBeam * 0.9)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, 6.283);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const vis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [theme]);
  return <canvas ref={ref} className="mg-dust" aria-hidden="true" />;
}

function useCount(target: number, run: boolean, ms = 1100) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) {
      setV(0);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const f = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [target, run, ms]);
  return v;
}

function Words({ text, step = 26, delay = 0 }: { text: string; step?: number; delay?: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className="mg-w" style={{ animationDelay: `${delay + i * step}ms` }}>
          {w}{" "}
        </span>
      ))}
    </>
  );
}

function Ring({ left }: { left: number }) {
  const R = 26,
    C = 2 * Math.PI * R,
    seg = C / TOKENS,
    gap = 5;
  return (
    <svg viewBox="0 0 64 64" className="mg-ring" aria-label={`العملات المتبقية ${left}`}>
      {Array.from({ length: TOKENS }).map((_, i) => (
        <circle
          key={i}
          cx="32"
          cy="32"
          r={R}
          fill="none"
          strokeWidth="5"
          strokeLinecap="butt"
          className={i < left ? "on" : "off"}
          strokeDasharray={`${seg - gap} ${C - seg + gap}`}
          strokeDashoffset={-i * seg}
          transform="rotate(-90 32 32)"
        />
      ))}
      <text x="32" y="38" textAnchor="middle" className="mg-ring-n">
        {left}
      </text>
    </svg>
  );
}

export default function MarketGame() {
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
  // keep the site nav in step with the game's own theme while the game is open
  useEffect(() => {
    const h = document.documentElement;
    const was = h.classList.contains("dark");
    h.classList.toggle("dark", theme === "dark");
    return () => {
      h.classList.toggle("dark", was);
    };
  }, [theme]);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !window.matchMedia?.("(hover:hover)").matches) return;
    let raf = 0;
    const mv = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--px", String((e.clientX / innerWidth - 0.5).toFixed(3)));
        el.style.setProperty("--py", String((e.clientY / innerHeight - 0.5).toFixed(3)));
      });
    };
    window.addEventListener("pointermove", mv);
    return () => {
      window.removeEventListener("pointermove", mv);
      cancelAnimationFrame(raf);
    };
  }, []);

  const [phase, setPhase] = useState<Phase>("intro");
  const [ci, setCi] = useState(0);
  const [cards, setCards] = useState<Card[]>([]);
  const [links, setLinks] = useState<Record<string, Link>>({});
  const [open, setOpen] = useState<Src>("perf");
  const [flash, setFlash] = useState("");
  const [sheet, setSheet] = useState(false);
  const [pick, setPick] = useState<Src | null>(null);
  const [rec, setRec] = useState<Src | null>(null);
  const [res, setRes] = useState<CaseRes[]>([]);
  const [step, setStep] = useState(0);
  const c = CASES[ci];
  const spent = cards.reduce((s, x) => s + x.q.cost, 0);
  const left = TOKENS - spent;
  const allLinked = cards.length > 0 && cards.every((k) => links[k.id]);
  const belief = useMemo(() => {
    const n: Record<Src, number> = { perf: 0, logs: 0, tools: 0, incent: 0, proc: 0 };
    cards.forEach((k) => {
      const l = links[k.id];
      if (l && l !== "none") n[l]++;
    });
    return n;
  }, [cards, links]);
  const leader = useMemo(() => {
    const m = Math.max(...ORDER.map((s) => belief[s]));
    return m > 0 ? ORDER.find((s) => belief[s] === m)! : null;
  }, [belief]);
  const maxB = Math.max(1, ...ORDER.map((s) => belief[s]));

  const buy = (src: Src, qi: number) => {
    const q = c.q[src][qi];
    const id = `${src}${qi}`;
    if (cards.some((k) => k.id === id)) return;
    if (q.cost > left) {
      setFlash("عملاتك لا تكفي لهذا السؤال. قرر بما معك.");
      return;
    }
    setFlash("");
    setCards([...cards, { id, src, qi, q }]);
  };
  const startCase = (i: number) => {
    setCi(i);
    setCards([]);
    setLinks({});
    setPick(null);
    setRec(null);
    setSheet(false);
    setFlash("");
    setStep(0);
    setOpen("perf");
    setPhase("play");
    window.scrollTo({ top: 0 });
  };
  const openVerdict = () => {
    setPick(leader);
    setRec(null);
    setSheet(true);
  };
  const deliver = () => {
    if (!pick || !rec) return;
    const noise = cards.filter((k) => k.q.k === "noise").length;
    const correct = pick === c.cause;
    const score = Math.max(0, (correct ? 10 : 0) + (correct ? left : 0) - 2 * noise);
    setRes([
      ...res,
      {
        id: c.id,
        asked: cards.map((k) => k.id),
        spent,
        noise,
        picked: pick,
        rec,
        correct,
        score,
        firstSrc: cards[0]?.src ?? "perf",
      },
    ]);
    setSheet(false);
    setStep(0);
    setPhase("reveal");
  };
  const last = res[res.length - 1];
  useEffect(() => {
    if (phase !== "reveal") return;
    const ts = [700, 1700, 2900, 4100].map((ms, i) => window.setTimeout(() => setStep(i + 1), ms));
    return () => ts.forEach(clearTimeout);
  }, [phase, ci]);
  useEffect(() => {
    if (phase === "reveal" && step === 1)
      document.querySelector(".mg-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [phase, step]);
  useEffect(() => {
    if (phase !== "play" || cards.length === 0 || window.innerWidth > 1020) return;
    const cs = document.querySelectorAll(".mg-card");
    cs[cs.length - 1]?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [cards.length, phase]);
  const total = res.reduce((s, r) => s + r.score, 0);
  const shown = useCount(last?.score ?? 0, phase === "reveal" && step >= 1);
  const totalShown = useCount(total, phase === "end", 1500);
  const rank = total >= 40 ? "محقق جذور" : total >= 26 ? "محلل واعد" : "متعجل يتعلم";
  const restart = useCallback(() => {
    setRes([]);
    setPhase("intro");
    setCi(0);
    window.scrollTo({ top: 0 });
  }, []);
  const missed = useMemo(() => {
    if (phase !== "reveal") return [] as { src: Src; q: Q }[];
    const out: { src: Src; q: Q }[] = [];
    ORDER.forEach((s) =>
      c.q[s].forEach((q, qi) => {
        if (q.k === "key" && !cards.some((k) => k.id === `${s}${qi}`)) out.push({ src: s, q });
      }),
    );
    return out;
  }, [phase, c, cards]);

  const lit = leader ? "mg-lit" : "";
  return (
    <div className="mg" data-mgtheme={theme} ref={rootRef}>
      <div className="mg-bg" aria-hidden="true">
        <div className="mg-beam" />
        <div className="mg-beam b2" />
        <Dust theme={theme} />
        <div className="mg-vig" />
        <div className="mg-grain" />
      </div>
      <button
        className="mg-mode"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        aria-label={theme === "dark" ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن"}
      >
        <span />
      </button>

      {phase === "intro" && (
        <section className="mg-intro">
          <A to="" className="mg-back">
            كل الألعاب ←
          </A>
          <span className="mg-kick mg-rise" style={{ animationDelay: "100ms" }}>
            اللعبة الأولى · التعلم القائم على الألعاب
          </span>
          <h1 className="mg-title th mg-rise" style={{ animationDelay: "250ms" }}>
            سوق
            <br />
            المعلومات
          </h1>
          <p className="mg-lede mg-rise" style={{ animationDelay: "500ms" }}>
            مدير يطلب منك دورة تدريبية. قبل أن تعطيه ما طلب، عليك أن تعرف السبب الحقيقي. أمامك عشر
            عملات لكل حالة، وكل سؤال له ثمن.
          </p>
          <div className="mg-rules mg-rise" style={{ animationDelay: "750ms" }}>
            <div>
              <b>١</b>اشترِ المعلومة بسؤال. السؤال يكلف عملة أو عملتين.
            </div>
            <div>
              <b>٢</b>ضع كل دليل تحت السبب الذي يدعمه، أو علّمه «لا يغير القرار».
            </div>
            <div>
              <b>٣</b>سلّم حكمك، ثم انظر ما كنت ستعرفه لو سألت.
            </div>
          </div>
          <button
            className="mg-cta mg-rise"
            style={{ animationDelay: "950ms" }}
            onClick={() => startCase(0)}
          >
            ادخل غرفة التحقيق
          </button>
          <p className="mg-goal mg-rise" style={{ animationDelay: "1100ms" }}>
            هدف التعلم: أن تطرح أسئلة تكشف السبب الجذري قبل أن توصي بدورة تدريبية.
          </p>
        </section>
      )}

      {(phase === "play" || phase === "reveal") && (
        <section className="mg-room" key={ci}>
          <header className="mg-hud">
            <A to="" className="mg-back">
              كل الألعاب ←
            </A>
            <div className="mg-case">
              <span>
                الحالة {ci + 1} من {CASES.length}
              </span>
              <b className="th">{c.title}</b>
            </div>
            <div className="mg-tok">
              <Ring left={left} />
              <span>عملاتك</span>
            </div>
          </header>

          <div className="mg-brief mg-rise">
            <span className="mg-kick">شكوى المدير</span>
            <p className="th mg-quote">
              <Words text={`«${c.complaint}»`} step={32} />
            </p>
            <p className="mg-want">
              المدير يريد: <b>{c.want}</b>. مطلوب منك توصية. لا تفتح الملف قبل أن تجمع أدلتك.
            </p>
          </div>

          <div className="mg-stage">
            <div className={`mg-sources ${phase === "reveal" ? "dim" : ""}`}>
              <div className="mg-h">
                بنك المعلومات <i>اضغط سؤالا لتشتري إجابته</i>
              </div>
              {ORDER.map((s, si) => (
                <div
                  key={s}
                  className={`mg-src ${open === s ? "open" : ""}`}
                  style={{ ["--i" as string]: si }}
                >
                  <button
                    className="mg-src-h"
                    onClick={() => setOpen(s)}
                    aria-expanded={open === s}
                  >
                    <span className="mg-src-n th">{["١", "٢", "٣", "٤", "٥"][si]}</span>
                    <span>
                      <b>{SRC[s].n}</b>
                      <i>{SRC[s].d}</i>
                    </span>
                    <span className="mg-src-c">
                      {c.q[s].filter((_, qi) => cards.some((k) => k.id === `${s}${qi}`)).length}/2
                    </span>
                  </button>
                  <div className="mg-src-b">
                    <div>
                      {c.q[s].map((q, qi) => {
                        const id = `${s}${qi}`;
                        const done = cards.some((k) => k.id === id);
                        const poor = !done && q.cost > left;
                        return (
                          <button
                            key={id}
                            className={`mg-q ${done ? "done" : ""} ${poor ? "poor" : ""}`}
                            disabled={done || phase === "reveal"}
                            onClick={() => buy(s, qi)}
                          >
                            <span>{q.t}</span>
                            <span className="mg-pips">
                              {Array.from({ length: q.cost }).map((_, i) => (
                                <i key={i} />
                              ))}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
              {flash && <div className="mg-flash">{flash}</div>}
            </div>

            <div className="mg-desk">
              <div className="mg-h">
                لوحة الأدلة <i>{cards.length} بطاقة</i>
              </div>
              {cards.length === 0 && (
                <p className="mg-empty">الطاولة فارغة. التخمين مغامرة، والأسئلة لها ثمن.</p>
              )}
              <div className="mg-cards">
                {cards.map((k, idx) => {
                  const l = links[k.id];
                  const truth = phase === "reveal" && step >= 3;
                  const right =
                    truth &&
                    ((k.q.k !== "noise" && l === c.cause) || (k.q.k === "noise" && l === "none"));
                  return (
                    <article
                      key={k.id}
                      className={`mg-card ${truth ? (right ? "ok" : "no") : ""}`}
                      style={{ ["--d" as string]: `${truth ? idx * 160 : 0}ms` }}
                    >
                      <div className="mg-card-in">
                        <div className="mg-card-top">
                          <span>{SRC[k.src].n}</span>
                          {truth && (
                            <em className={`mg-stamp ${k.q.k}`}>
                              {k.q.k === "key"
                                ? "كشف السبب"
                                : k.q.k === "hint"
                                  ? "تلميح مفيد"
                                  : "لم يغير القرار"}
                            </em>
                          )}
                        </div>
                        <div className="mg-card-q">{k.q.t}</div>
                        <div className="mg-card-a">
                          <Words text={k.q.a} delay={320} />
                        </div>
                        <div className="mg-chips" role="group" aria-label="هذا الدليل يدعم">
                          {ORDER.map((s) => (
                            <button
                              key={s}
                              disabled={phase === "reveal"}
                              className={l === s ? "on" : ""}
                              onClick={() => setLinks((m) => ({ ...m, [k.id]: s }))}
                            >
                              {SHORT[s]}
                            </button>
                          ))}
                          <button
                            disabled={phase === "reveal"}
                            className={`none ${l === "none" ? "on" : ""}`}
                            onClick={() => setLinks((m) => ({ ...m, [k.id]: "none" }))}
                          >
                            لا يغير القرار
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <aside className="mg-wall">
              <div className="mg-h">
                ظنك الحالي <i>يتحرك مع أدلتك</i>
              </div>
              {ORDER.map((s) => (
                <div
                  key={s}
                  className={`mg-bar ${leader === s ? "lead" : ""} ${phase === "reveal" && step >= 2 && c.cause === s ? "truth" : ""}`}
                >
                  <span>{SRC[s].n}</span>
                  <div>
                    <i style={{ width: `${(belief[s] / maxB) * 100}%` }} />
                  </div>
                  <b>{belief[s]}</b>
                </div>
              ))}
              <div className={`mg-file ${phase === "reveal" && step >= 2 ? "open" : ""}`}>
                <div className="mg-file-f">
                  <div className="mg-file-front">
                    <span>بطاقة السبب الجذري</span>
                    <b>مغلقة حتى تسلّم حكمك</b>
                  </div>
                  <div className="mg-file-back">
                    <span>السبب الحقيقي</span>
                    <b className="th">{SRC[c.cause].n}</b>
                    <p>{c.story}</p>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {phase === "play" && (
            <div className="mg-dock">
              <span>
                {cards.length === 0
                  ? "اشترِ سؤالا واحدا على الأقل"
                  : allLinked
                    ? "جاهز للحكم"
                    : `صنّف كل بطاقة: ${cards.filter((k) => links[k.id]).length} من ${cards.length}`}
              </span>
              <button className="mg-cta s" disabled={!allLinked} onClick={openVerdict}>
                قدّم الحكم
              </button>
            </div>
          )}

          {phase === "reveal" && last && (
            <div className="mg-result">
              <div className={`mg-verdict ${last.correct ? "ok" : "no"} ${step >= 1 ? "in" : ""}`}>
                <span>{last.correct ? "حكم صحيح" : "حكم غير صحيح"}</span>
                <b className="th">{shown}</b>
                <i>نقطة</i>
              </div>
              <div className={`mg-notes ${step >= 3 ? "in" : ""}`}>
                <p>
                  {last.correct
                    ? `10 للسبب، و${left} للعملات المتبقية`
                    : "لا نقاط للسبب ولا للعملات المتبقية"}
                  {last.noise > 0
                    ? `، وخصم ${2 * last.noise} لأسئلة لم تغير القرار (${last.noise}).`
                    : ". ولم تسأل سؤالا زائدا."}
                </p>
                {!last.correct && (
                  <p className="bad">
                    اخترت «{SRC[last.picked].n}». السبب الحقيقي «{SRC[c.cause].n}».{" "}
                    {last.firstSrc !== c.cause && (
                      <>سؤالك الأول كان عن «{SRC[last.firstSrc].n}»، أي أنك افترضت قبل أن تسأل.</>
                    )}
                  </p>
                )}
                {last.correct && last.rec !== c.cause && (
                  <p className="warn">
                    حددت السبب صح، لكن توصيتك «{SRC[last.rec].fix}» لا تعالجه. الحل هنا:{" "}
                    {SRC[c.cause].fix}.
                  </p>
                )}
                {last.correct && last.rec === c.cause && (
                  <p className="good">
                    توصيتك تعالج السبب نفسه. المدير طلب «{c.want}»، وأنت وفرت عليه حلا لا يحل شيئا.
                  </p>
                )}
              </div>
              {step >= 4 && missed.length > 0 && (
                <div className="mg-missed mg-rise">
                  <div className="mg-h">أدلة كانت عندك ولم تشترِها</div>
                  {missed.map((m, i) => (
                    <p key={i}>
                      <b>{SRC[m.src].n}</b> · {m.q.t}
                      <br />
                      <span>{m.q.a}</span>
                    </p>
                  ))}
                </div>
              )}
              {step >= 4 && missed.length === 0 && (
                <div className="mg-missed mg-rise">
                  <div className="mg-h">لم يفتك دليل حاسم في هذه الحالة</div>
                </div>
              )}
              {step >= 4 && (
                <button
                  className="mg-cta mg-rise"
                  onClick={() =>
                    ci < CASES.length - 1
                      ? startCase(ci + 1)
                      : (setPhase("end"), window.scrollTo({ top: 0 }))
                  }
                >
                  {ci < CASES.length - 1 ? "الحالة التالية" : "اعرض النتيجة النهائية"}
                </button>
              )}
            </div>
          )}

          {sheet && (
            <div className="mg-sheet" role="dialog" aria-modal="true">
              <div className="mg-sheet-in">
                <div className="mg-h">
                  حكمك: ما السبب الجذري؟ {leader && <i>أدلتك تميل إلى «{SRC[leader].n}»</i>}
                </div>
                <div className="mg-opts">
                  {ORDER.map((s) => (
                    <button key={s} className={pick === s ? "on" : ""} onClick={() => setPick(s)}>
                      {SRC[s].n}
                    </button>
                  ))}
                </div>
                <div className="mg-h" style={{ marginTop: 22 }}>
                  وتوصيتك للمدير
                </div>
                <div className="mg-opts rec">
                  {ORDER.map((s) => (
                    <button key={s} className={rec === s ? "on" : ""} onClick={() => setRec(s)}>
                      {SRC[s].fix}
                    </button>
                  ))}
                </div>
                <div className="mg-sheet-act">
                  <button className="mg-ghost" onClick={() => setSheet(false)}>
                    ارجع للأدلة
                  </button>
                  <button className="mg-cta s" disabled={!pick || !rec} onClick={deliver}>
                    سلّم الحكم
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {phase === "end" && (
        <section className="mg-end">
          <span className="mg-kick mg-rise">نهاية الملفات الثلاثة</span>
          <h2 className="mg-title th mg-rise" style={{ animationDelay: "150ms" }}>
            {rank}
          </h2>
          <div className="mg-total mg-rise" style={{ animationDelay: "300ms" }}>
            <b className="th">{totalShown}</b>
            <span>نقطة</span>
          </div>
          <div className="mg-ends">
            {res.map((r, i) => (
              <div
                key={r.id}
                className={`mg-rise ${r.correct ? "ok" : "no"}`}
                style={{ animationDelay: `${450 + i * 140}ms` }}
              >
                <span>{CASES[i].title}</span>
                <b className="th">{r.score}</b>
                <i>
                  {r.asked.length} أسئلة · {r.spent} عملات
                </i>
              </div>
            ))}
          </div>
          <p className="mg-lede mg-rise" style={{ animationDelay: "900ms" }}>
            لحظة التعلم: من يسأل بعد أن يقرر السبب يجمع أدلة تؤيد ظنه. الرابح هو من سأل عن السبب قبل
            أن يفترض.
          </p>
          <div className="mg-end-act mg-rise" style={{ animationDelay: "1050ms" }}>
            <button className="mg-cta s" onClick={restart}>
              العب من جديد
            </button>
            <A to="" className="mg-ghost">
              كل الألعاب
            </A>
          </div>
          <div className="mg-debrief">
            <MarketDebrief res={res} />
          </div>
        </section>
      )}
    </div>
  );
}
