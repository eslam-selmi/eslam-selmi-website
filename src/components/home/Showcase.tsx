import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { COUNTRIES, SNAPSHOTS, fadeUp } from "@/components/home/data";
import { Section } from "@/components/home/shared";
import { CountriesMap } from "@/components/home/CountriesMap";
import { snapshotThumbnail } from "@/lib/optimized-images";

export function Clients() {
  const { t, lang } = useI18n();
  return (
    <Section id="clients" eyebrow={t("clients_eyebrow")} title={t("clients_title")}>
      <motion.div {...fadeUp} className="world-panel">
        <div className="world-stage-frame">
          <CountriesMap />
        </div>
      </motion.div>
    </Section>
  );
}

/* ---------- BRANDS / LOGO MARQUEE ---------- */

const PARTNER_FILES = import.meta.glob("@/assets/partners/*.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const PARTNER_ALIAS: Record<string, string> = { "new-brand": "knowledge-city-education" };
/** Cleaned transparent PNGs (color + white version) for the logos he provided; anything else uses its own uploaded file. */
function partnerArt(src: string): { c: string; w?: string } | null {
  const base = (src.split("?")[0].split("/").pop() || "").replace(/\.[a-z0-9]+$/i, "").toLowerCase();
  const key = PARTNER_ALIAS[base] ?? base;
  const find = (suffix: string) => Object.entries(PARTNER_FILES).find(([k]) => k.endsWith(`/${key}${suffix}.png`))?.[1];
  const c = find("");
  return c ? { c, w: find("-w") } : null;
}

/** Natural aspect ratio (w/h) of each cleaned PNG, used for optical sizing so every logo carries a similar visual weight. */
const LOGO_RATIO: Record<string, number> = { "aller-aqua": 1.95, almajarah: 0.9, "amazon-eg": 3.32, aramex: 1.1, badreldin: 1, daralnokba: 1.875, evno: 2.88, g4s: 1.18, imtenan: 1.03, "knowledge-city-education": 2.13, "mall-of-egypt": 1 };
const TILES = new Set(["aramex", "badreldin", "imtenan"]);
function logoBox(key: string | null): { w: number; h: number } {
  const r = (key && LOGO_RATIO[key]) || 2;
  const area = key && TILES.has(key) ? 3900 : 6600; // colored squares carry more visual weight, so they get less area
  let h = Math.sqrt(area / r), w = h * r;
  if (w > 160) { w = 160; h = w / r; }
  if (h > 72) { h = 72; w = h * r; }
  return { w: Math.round(w), h: Math.round(h) };
}

const BRAND_WALL_CSS = `
.brand-wall{--k:1;--cols:6;--gx:clamp(8px,1.6vw,24px);display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(10px,2vw,28px) var(--gx);padding:clamp(6px,1.6vw,20px) 0}
.brand-logo{width:calc((100% - (var(--cols) - 1) * var(--gx)) / var(--cols) - .5px);height:clamp(88px,9vw,108px);display:grid;place-items:center}
.brand-fig{position:relative;width:calc(var(--w) * 1px * var(--k));height:calc(var(--h) * 1px * var(--k));transition:transform 1.1s cubic-bezier(.22,.7,.2,1)}
.brand-fig img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:.62;filter:saturate(.8);transition:opacity .9s ease,filter .9s ease}
.brand-fig img.w{display:none}
/* Dark theme, true brand colors: the whole row sits on one full-width soft light band so dark inks stay readable (no card, no per-logo plate). */
.dark .brand-wall{position:relative;background:#e8eef5;box-shadow:0 0 0 100vmax #e8eef5;clip-path:inset(0 -100vmax);padding-block:clamp(22px,3vw,40px)}
/* alternative (not default): white versions on the dark section */
.dark .brand-wall.alt-white{background:transparent;box-shadow:none;clip-path:none}
.dark .brand-wall.alt-white .brand-fig.ink img.c{display:none}
.dark .brand-wall.alt-white .brand-fig.ink img.w{display:block}
.dark .brand-wall.alt-white .brand-fig.inv-w img.c{filter:brightness(0) invert(1)}
/* the light-on / light-off pulse of the hero glass shape, applied to the logo itself: glassy sweep through its own shape, no halo */
.brand-fig::after{content:"";position:absolute;inset:0;opacity:0;pointer-events:none;-webkit-mask-image:var(--m);mask-image:var(--m);-webkit-mask-size:contain;mask-size:contain;-webkit-mask-position:center;mask-position:center;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;background:linear-gradient(105deg,transparent 22%,rgba(255,255,255,.95) 43%,rgba(210,245,245,.6) 56%,transparent 78%);background-size:250% 100%;background-repeat:no-repeat;background-position:125% 0}
.brand-logo.lit .brand-fig{transform:translateY(-4px) scale(1.08)}
.brand-logo.lit .brand-fig img{opacity:1;filter:none}
.brand-logo.lit .brand-fig::after{animation:bl-sweep 1500ms cubic-bezier(.4,0,.2,1) both,bl-flash 1800ms ease-out both}
html[dir="rtl"] .brand-logo.lit .brand-fig::after{animation-name:bl-sweep-rtl,bl-flash}
@keyframes bl-flash{0%{opacity:0}18%{opacity:1}55%{opacity:.65}100%{opacity:0}}
@keyframes bl-sweep{0%{background-position:125% 0}100%{background-position:-25% 0}}
@keyframes bl-sweep-rtl{0%{background-position:-25% 0}100%{background-position:125% 0}}
@media(max-width:1000px){.brand-wall{--cols:4}}
@media(max-width:700px){.brand-wall{--cols:2;--k:.85}}
@media(prefers-reduced-motion:reduce){.brand-fig,.brand-fig img{transition:none}.brand-logo.lit .brand-fig::after{animation:none}.brand-logo.lit .brand-fig{transform:none}}
`;

export function Brands() {
  const { t, lang } = useI18n();
  const { data: brands = [] } = useQuery({
    queryKey: ["home", "active-partners"],
    staleTime: 300_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("partners")
        .select("logo_url,name_en,name_ar,industry_en,industry_ar")
        .eq("is_active", true).order("display_order", { ascending: true });
      if (error) throw error;
      return (data ?? []).filter(r => r.logo_url).map(r => ({
        src: r.logo_url ?? "", name: r.name_en || r.name_ar, nameAr: r.name_ar,
        specEn: r.industry_en || r.industry_ar || "", specAr: r.industry_ar || "",
      }));
    },
  });
  // The "Knowledge City Schools" row shows his Knowledge City Education logo instead (his request).
  const brandList = brands.map((b) => /new-brand|knowledge-city/i.test(b.src)
    ? { ...b, name: "Knowledge City Education", nameAr: "شركة مدينة المعرفة للتعليم" } : b);
  const [lit, setLit] = useState(0);
  useEffect(() => {
    if (brandList.length < 2) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setLit((i) => (i + 1) % brandList.length), 2000);
    return () => window.clearInterval(id);
  }, [brandList.length]);

  return (
    <Section id="brands" eyebrow={t("brands_eyebrow")} title={t("brands_title")}>
      <style>{BRAND_WALL_CSS}</style>
      <div className="grid lg:grid-cols-[1fr_auto] gap-6 items-end mb-10">
        <p className="text-muted-foreground max-w-2xl">{t("brands_desc")}</p>
        <div className="flex items-center gap-3 text-sm">
          <span className="font-display text-4xl font-bold text-gradient-gold leading-none">
            {brandList.length}+
          </span>
          <span className="text-muted-foreground uppercase tracking-widest text-xs leading-tight">
            {t("brands_meta")}
          </span>
        </div>
      </div>
      <div className="brand-wall" role="list">
        {brandList.map((b, i) => {
          const art = partnerArt(b.src);
          const alt = lang === "ar" ? b.nameAr : b.name;
          const base = (b.src.split("?")[0].split("/").pop() || "").replace(/\.[a-z0-9]+$/i, "").toLowerCase();
          const key = PARTNER_ALIAS[base] ?? base;
          const inv = key === "knowledge-city-education";
          const box = logoBox(art ? key : null);
          const src = art?.c ?? b.src;
          return (
            <div key={`${b.name}-${i}`} role="listitem" className={`brand-logo${i === lit ? " lit" : ""}`} title={alt}>
              <div className={`brand-fig${art?.w ? " ink" : ""}${inv ? " inv-w" : ""}`} style={{ ["--w" as string]: box.w, ["--h" as string]: box.h, ["--m" as string]: `url("${src}")` }}>
                <img className="c" src={src} alt={alt} loading="lazy" decoding="async" />
                {art?.w && <img className="w" src={art.w} alt="" aria-hidden="true" loading="lazy" decoding="async" />}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

/* ---------- SNAPSHOTS w/ LIGHTBOX ---------- */

export function Snapshots() {
  const { data: dbShotsData, isSuccess: shotsReady } = useQuery({
    queryKey: ["home", "visible-snapshots"],
    staleTime: 300_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("snapshots")
        .select("image_url").eq("is_visible", true)
        .order("display_order", { ascending: true }).order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map(r => r.image_url).filter(Boolean);
    },
  });
  const dbShots = dbShotsData ?? [];
  // Built-in snapshots only when his list loaded and is empty; never while loading.
  const shots = !shotsReady ? [] : dbShots.length > 0 ? dbShots : SNAPSHOTS;
  const { t, dir } = useI18n();
  // Split snapshots across two tracks so the rows don't show the same images
  const half = Math.ceil(shots.length / 2);
  const setA = shots.slice(0, half);
  const setB = shots.slice(half);
  const trackA = [setA, setA, setA];
  const trackBSet = setB.slice().reverse();
  const trackB = [trackBSet, trackBSet, trackBSet];
  const marqueeClass = dir === "rtl" ? "marquee-track-rtl" : "marquee-track";
  const marqueeSlowClass = dir === "rtl" ? "marquee-track-rtl" : "marquee-track";

  const Card = ({ src, originalIndex }: { src: string; i: number; originalIndex: number }) => (
    <div
      role="img"
      aria-label={`Snapshot ${originalIndex + 1}`}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className="snap-card relative shrink-0 w-[200px] sm:w-[240px] lg:w-[260px] aspect-[4/5] overflow-hidden rounded-2xl border border-foreground/10 shadow-[0_18px_50px_-30px_var(--foreground)] bg-foreground/[0.04]"
    >
      <img
        src={snapshotThumbnail(src)}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        width={260}
        height={325}
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
    </div>
  );

  return (
    <Section id="snapshots" eyebrow={t("snapshots_eyebrow")} title={t("snapshots_title")}>
      <div className="space-y-6 marquee-mask">
        <div className="mobile-swipe-rail overflow-hidden" dir="ltr">
          <div
            className={`flex gap-7 w-max ${marqueeClass} hover:[animation-play-state:paused]`}
            style={{ animationDuration: "34s" }}
          >
            {trackA.map((set, copy) => (
              <div key={`a-copy-${copy}`} className="flex shrink-0 gap-7" aria-hidden={copy > 0}>
                {set.map((src, idx) => (
                  <Card
                    key={`a-${copy}-${idx}`}
                    src={snapshotThumbnail(src)}
                    i={idx}
                    originalIndex={shots.indexOf(src)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mobile-swipe-rail overflow-hidden" dir="ltr">
          <div
            className={`flex gap-7 w-max ${marqueeSlowClass} hover:[animation-play-state:paused]`}
            style={{ animationDuration: "44s" }}
          >
            {trackB.map((set, copy) => (
              <div key={`b-copy-${copy}`} className="flex shrink-0 gap-7" aria-hidden={copy > 0}>
                {set.map((src, idx) => (
                  <Card
                    key={`b-${copy}-${idx}`}
                    src={snapshotThumbnail(src)}
                    i={idx}
                    originalIndex={shots.indexOf(src)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

    </Section>
  );
}

/* ---------- TESTIMONIALS (admin-managed) ---------- */
