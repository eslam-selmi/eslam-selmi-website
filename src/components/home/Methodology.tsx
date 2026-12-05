import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useSiteMethod, DEFAULT_METHOD } from "@/lib/site-methodology";


/**
 * Pinned photo story. The stage is pinned with position:fixed while the section scrolls
 * (sticky would break inside the page's overflow-x-hidden wrapper).
 */
export function Methodology() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const { data: cfg = DEFAULT_METHOD } = useSiteMethod();
  const STEPS = cfg.steps.map((x) => ({ n: x.n, t: { ar: x.titleAr, en: x.titleEn }, p: { ar: x.descAr, en: x.descEn }, img: x.img, vis: x.vis ?? cfg.vis }));
  const wrap = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<"before" | "pinned" | "after">("before");
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  // Photos load only when the section is within ~0.4 screen, so they never compete with the first paint.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof IntersectionObserver === "undefined") { setNear(true); return; }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: "40% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Decode every step photo once the section is near, so a switch never waits on the network.
  useEffect(() => {
    if (!near) return;
    STEPS.forEach((s) => { if (!s.img) return; const im = new Image(); im.decoding = "async"; im.src = s.img; if (im.decode) im.decode().catch(() => {}); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / total));
      setMode(r.top > 0 ? "before" : r.bottom < window.innerHeight ? "after" : "pinned");
      setProgress(p);
      setIdx(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length * 0.999)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const pos =
    mode === "pinned"
      ? "fixed inset-x-0 top-0"
      : mode === "after"
        ? "absolute inset-x-0 bottom-0"
        : "absolute inset-x-0 top-0";

  return (
    <section
      ref={wrap}
      id="methodology"
      aria-label={ar ? cfg.eyebrowAr : cfg.eyebrowEn}
      className="mth relative"
      style={{ height: "430vh", background: "var(--background)" }}
    >
      <style>{CSS}</style>
      <div className={`mth-stage ${pos}`} style={{ height: "100vh", overflow: "hidden", background: "#071027" }}>
        <div className="mth-photos" aria-hidden="true">
          {STEPS.map((s, i) => (
            <div
              key={s.n}
              className={`mth-photo${i === idx ? " on" : ""}${i < idx ? " past" : ""}`}
              style={near ? { backgroundImage: `url(${s.img})`, ['--mv' as string]: s.vis / 100 } : { ['--mv' as string]: s.vis / 100 }}
            />
          ))}
          <div className="mth-grade" />
          <div className="mth-grain" />
          <div className="mth-shade" />
        </div>
        <div className="mth-fade" aria-hidden="true" style={{ opacity: mode === "before" ? 1 : 0 }} />
        <div className="mth-fade mth-fade-b" aria-hidden="true" style={{ opacity: mode === "after" || progress > 0.94 ? 1 : 0 }} />
        <div className="mth-inner mx-auto max-w-7xl px-4 sm:px-6">
          <p className="mth-label">
            <i />
            {ar ? cfg.eyebrowAr : cfg.eyebrowEn}
          </p>
          <div className="mth-steps">
            {STEPS.map((s, i) => (
              <div key={s.n} className={`mth-step${i === idx ? " on" : ""}`}>
                <b>{s.n}</b>
                <h3>{s.t[ar ? "ar" : "en"]}</h3>
                <p>{s.p[ar ? "ar" : "en"]}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mth-rail" aria-hidden="true" style={{ display: mode === "after" || progress > 0.94 ? "none" : undefined }}>
          <i style={{ transform: `scaleX(${progress})` }} />
        </div>
      </div>
    </section>
  );
}

const CSS = `
.mth{color:#fff}
.mth-photos{position:absolute;inset:0}
.mth-photo{position:absolute;inset:0;background-size:cover;background-position:center;filter:grayscale(calc(1 - var(--mv,.32)*1.2)) saturate(.92);opacity:0;transform:scale(1.04);transition:opacity .5s ease .3s,transform 1.6s cubic-bezier(.22,.7,.2,1);will-change:opacity}
.mth-photo.on{opacity:var(--mv,.32);transform:scale(1.06);transition:opacity .7s ease 0s,transform 1.6s cubic-bezier(.22,.7,.2,1)}
.mth-grade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(160deg,rgba(7,16,39,.35),rgba(82,205,203,.14) 55%,rgba(7,16,39,.3));mix-blend-mode:soft-light}
.mth-grain{position:absolute;inset:-20%;pointer-events:none;opacity:.16;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");background-size:240px 240px}
.mth-shade{position:absolute;inset:0;background:linear-gradient(270deg,rgba(7,16,39,.92) 0%,rgba(7,16,39,.72) 40%,rgba(7,16,39,.25) 100%)}
[dir="ltr"] .mth-shade{background:linear-gradient(90deg,rgba(7,16,39,.92) 0%,rgba(7,16,39,.72) 40%,rgba(7,16,39,.25) 100%)}
.mth-fade{position:absolute;inset-inline:0;top:0;height:clamp(140px,26vh,260px);z-index:2;pointer-events:none;background:linear-gradient(180deg,var(--background) 0%,color-mix(in oklab,var(--background) 70%,transparent) 30%,color-mix(in oklab,var(--background) 25%,transparent) 65%,transparent 100%);transition:opacity .5s ease}
.mth-fade-b{top:auto;bottom:-2px;height:calc(clamp(140px,26vh,260px) + 2px);background:linear-gradient(0deg,var(--background) 0%,color-mix(in oklab,var(--background) 70%,transparent) 30%,color-mix(in oklab,var(--background) 25%,transparent) 65%,transparent 100%)}
.mth-inner{position:relative;height:100%;display:flex;flex-direction:column;justify-content:center;gap:34px}
.mth-label{display:inline-flex;align-items:center;gap:10px;font-weight:700;font-size:14px;letter-spacing:.04em;color:var(--accent,#52cdcb)}
.mth-label i{display:block;width:8px;height:22px;border-radius:4px;background:var(--accent,#52cdcb)}
.mth-steps{position:relative;min-height:320px}
.mth-step{position:absolute;top:0;inset-inline-start:0;max-width:620px;opacity:0;transform:translateY(40px);transition:opacity .7s ease,transform .9s cubic-bezier(.22,.7,.2,1);pointer-events:none}
.mth-step.on{opacity:1;transform:none}
.mth-step b{display:block;font-size:clamp(90px,14vw,220px);line-height:.9;font-weight:800;color:transparent;-webkit-text-stroke:2px var(--accent,#52cdcb)}
.mth-step h3{font-size:clamp(44px,6vw,92px);line-height:1.15;margin-top:6px;font-weight:800}
.mth-step p{font-size:clamp(18px,1.8vw,26px);color:rgba(255,255,255,.86);margin-top:12px;max-width:24em;line-height:1.7}
.mth-rail{position:absolute;inset-inline-end:clamp(20px,5vw,72px);bottom:44px;width:min(260px,40vw);height:3px;background:rgba(255,255,255,.2);border-radius:2px;overflow:hidden}
.mth-rail i{position:absolute;inset:0;background:var(--accent,#52cdcb);transform-origin:100% 50%;transform:scaleX(0)}
[dir="ltr"] .mth-rail i{transform-origin:0 50%}
@media(max-width:980px){.mth{height:380vh!important}.mth-shade{background:linear-gradient(0deg,rgba(7,16,39,.96) 0%,rgba(7,16,39,.8) 55%,rgba(7,16,39,.4) 100%)!important}.mth-inner{justify-content:flex-end;padding-bottom:90px}.mth-step{max-width:none}.mth-step b{-webkit-text-stroke-width:1.5px}}
@media(max-width:600px){.mth-steps{min-height:270px}}
@media(prefers-reduced-motion:reduce){.mth-photo,.mth-step{transition:none}}
`;
