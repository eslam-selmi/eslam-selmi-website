import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { useSiteProfile } from "@/lib/site-profile";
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

const BRAND_WALL_CSS = `
.brand-wall{--bg:clamp(16px,3.4vw,48px);--cols:6;display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(22px,3.6vw,52px) var(--bg);align-items:center;padding:clamp(6px,1.6vw,20px) 0}
.brand-logo{position:relative;width:calc((100% - (var(--cols) - 1) * var(--bg)) / var(--cols) - .5px);height:clamp(54px,6vw,72px);display:flex;align-items:center;justify-content:center}
.brand-logo img{position:relative;z-index:1;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;opacity:.62;filter:saturate(.75);transition:opacity .9s ease,filter .9s ease}
.brand-logo img.sq{height:86%;width:auto}
.brand-logo.lit img{opacity:1;filter:none}
/* the active logo gets the brand symbol behind it, same idea as behind his portrait in the hero: flat, soft, eased in and out */
.brand-sym{position:absolute;left:50%;top:50%;width:230%;aspect-ratio:1;max-width:210px;transform:translate(-50%,-50%) scale(.9);background:var(--sy-l) center/contain no-repeat;opacity:0;transition:opacity 1s ease,transform 1.2s cubic-bezier(.22,.7,.2,1);pointer-events:none}
.dark .brand-sym{background-image:var(--sy-d)}
.brand-logo.lit .brand-sym{opacity:.2;transform:translate(-50%,-50%) scale(1)}
.dark .brand-logo.lit .brand-sym{opacity:.26}
/* dark-ink logos on the dark section: a flat light plate so they stay readable (no blur, no glow) */
.dark .brand-logo.ink::after{content:"";position:absolute;inset:-8px -12px;border-radius:14px;background:rgba(232,240,250,.9);z-index:0}
.dark .brand-logo.ink img{opacity:1;filter:none}
@media(max-width:1100px){.brand-wall{--cols:4}}
@media(max-width:640px){.brand-wall{--cols:3;--bg:14px}}
@media(prefers-reduced-motion:reduce){.brand-logo img,.brand-sym{transition:none}}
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
  const { profile } = useSiteProfile();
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
      <div className="brand-wall" role="list" style={{ ["--sy-l" as string]: `url("${profile.logo}")`, ["--sy-d" as string]: `url("${profile.logoDark}")` }}>
        {brandList.map((b, i) => {
          const art = partnerArt(b.src);
          const alt = lang === "ar" ? b.nameAr : b.name;
          const sq = /(aramex|imtenan|badreldin)/.test(b.src);
          const inv = /new-brand|knowledge-city/i.test(b.src);
          const ink = /(amazon|g4s|mall-of-egypt|aller|daralnokba|new-brand|knowledge-city)/i.test(b.src);
          return (
            <div key={`${b.name}-${i}`} role="listitem" className={`brand-logo${i === lit ? " lit" : ""}${ink ? " ink" : ""}`} title={alt}>
              <span className="brand-sym" aria-hidden="true" />
              <img className={`c${sq ? " sq" : ""}${inv ? " inv" : ""}`} src={art?.c ?? b.src} alt={alt} loading="lazy" decoding="async" />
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
