import { useEffect, useState } from "react";

const SLIDES = ["/hero/h1.webp", "/hero/h2.webp", "/hero/h3.webp", "/hero/h4.webp"];

/** Photo backdrop for the hero: slow crossfade between real training photos, dimmed and softly blurred.
 *  Only the first photo loads with the page; the rest load after the window load event so they never compete with it. */
export function HeroBackdrop() {
  const [more, setMore] = useState(false);
  const [cur, setCur] = useState(0);

  useEffect(() => {
    const go = () => setMore(true);
    if (document.readyState === "complete") { const t = setTimeout(go, 600); return () => clearTimeout(t); }
    window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, []);

  useEffect(() => {
    if (!more || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setCur((c) => (c + 1) % SLIDES.length), 6500);
    return () => clearInterval(id);
  }, [more]);

  return (
    <div className="hero-backdrop pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      {SLIDES.map((src, i) => (i === 0 || more) && (
        <img
          key={src}
          src={src}
          alt=""
          width={1500}
          height={1000}
          decoding="async"
          fetchPriority={i === 0 ? "high" : "low"}
          className={`hero-backdrop-img${i === cur ? " on" : ""}`}
        />
      ))}
      <div className="hero-backdrop-shade" />
    </div>
  );
}
