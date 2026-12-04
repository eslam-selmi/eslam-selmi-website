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

const BRAND_WALL_CSS = `
.brand-wall{--bg:clamp(18px,4vw,56px);--cols:4;display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(14px,3vw,40px) var(--bg);align-items:center;padding:clamp(8px,2vw,24px) 0}
.brand-logo{width:calc((100% - (var(--cols) - 1) * var(--bg)) / var(--cols) - .5px);height:clamp(60px,7vw,92px);position:relative;display:flex;align-items:center;justify-content:center}
.brand-logo img{max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply;opacity:.62;filter:saturate(.6);transform:scale(.96);transition:opacity .9s ease,filter .9s ease,transform .9s ease}
.brand-logo.lit img{opacity:1;filter:saturate(1.08) drop-shadow(0 6px 18px rgba(82,205,203,.55));transform:scale(1.06)}
.dark .brand-wall{background:#fff;border-radius:28px;padding:clamp(18px,3vw,40px)}
@media(max-width:1000px){.brand-wall{--cols:3}}
@media(max-width:600px){.brand-wall{--cols:2}}
@media(prefers-reduced-motion:reduce){.brand-logo img{transition:none}}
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
  const [lit, setLit] = useState(0);
  useEffect(() => {
    if (brands.length < 2) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setLit((i) => (i + 1) % brands.length), 2000);
    return () => window.clearInterval(id);
  }, [brands.length]);

  return (
    <Section id="brands" eyebrow={t("brands_eyebrow")} title={t("brands_title")}>
      <style>{BRAND_WALL_CSS}</style>
      <div className="grid lg:grid-cols-[1fr_auto] gap-6 items-end mb-10">
        <p className="text-muted-foreground max-w-2xl">{t("brands_desc")}</p>
        <div className="flex items-center gap-3 text-sm">
          <span className="font-display text-4xl font-bold text-gradient-gold leading-none">
            {brands.length}+
          </span>
          <span className="text-muted-foreground uppercase tracking-widest text-xs leading-tight">
            {t("brands_meta")}
          </span>
        </div>
      </div>
      <div className="brand-wall" role="list">
        {brands.map((b, i) => (
          <div key={`${b.name}-${i}`} role="listitem" className={`brand-logo${i === lit ? " lit" : ""}`} title={lang === "ar" ? b.nameAr : b.name}>
            <img src={b.src} alt={lang === "ar" ? b.nameAr : b.name} loading="lazy" decoding="async" />
          </div>
        ))}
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
