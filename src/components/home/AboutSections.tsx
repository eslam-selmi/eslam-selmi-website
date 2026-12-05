import { BookingDialog } from "@/components/booking/BookingDialog";
import { TraineeReviews } from "@/components/TraineeReviews";
import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence, useScroll, useTransform, MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Globe2,
  Layers,
  MessageCircle,
  Mail,
  Linkedin,
  Phone,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
  Calendar,
  Target,
  Lightbulb,
  HeartHandshake,
  GraduationCap,
  Award,
  Users,
  TrendingUp,
  BarChart3,
  UserCheck,
  Languages,
  ArrowUp,
  Loader2,
  Briefcase,
  BadgeCheck,
  
  Presentation,
  Moon,
  Sun,
  Mic,
  BookOpen,
  Library as LibraryIcon,
  FileText,
  Download,
  ExternalLink,
  Rocket,
  Wand2,
  Mail as MailIcon,
  Palette,
  Trello,
  Table2,
  Bot,
  Quote,
  ShieldCheck,
  KeyRound,
  LogIn,
  Clock,
  User as UserIcon,
  MessageSquare,
  Check,
  Video,
  PlayCircle,
  CalendarCheck,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useI18n, type Lang } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { LatestAdditionsSection } from "@/components/LatestAdditions";
import { useSiteContent } from "@/lib/site-content";
import { DEFAULT_SERVICES, serviceIcons, useSiteServices, visibleServicePrice } from "@/lib/site-services";
import { SitePopup } from "@/components/SitePopup";
import { UniversalEmbedModal } from "@/components/UniversalEmbedModal";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  COUNTRIES as PHONE_COUNTRIES,
  findCountry as findDialCountry,
  sanitizeNationalNumber,
  validatePhoneForCountry,
} from "@/lib/countries";
import headshotAsset from "@/assets/portfolio/headshot-cutout.png.asset.json";
import brandLogoAsset from "@/assets/brand-logo.webp.asset.json";
import snap1Asset from "@/assets/snapshots/snap-1.jpg.asset.json";
import snap2Asset from "@/assets/snapshots/snap-2.jpg.asset.json";
import snap3Asset from "@/assets/snapshots/snap-3.jpg.asset.json";
import snap4Asset from "@/assets/snapshots/snap-4.jpg.asset.json";
import snap5Asset from "@/assets/snapshots/snap-5.jpg.asset.json";
import snap6Asset from "@/assets/snapshots/snap-6.jpg.asset.json";
import snap7Asset from "@/assets/snapshots/snap-7.jpg.asset.json";
import etecLicenseAsset from "@/assets/etec-license.png.asset.json";
import snap8Asset from "@/assets/snapshots/snap-8.jpg.asset.json";
import logoAramexAsset from "@/assets/clients/aramex.jpg.asset.json";
import logoG4sAsset from "@/assets/clients/g4s.jpg.asset.json";
import logoAllerAquaAsset from "@/assets/clients/aller-aqua.jpg.asset.json";
import logoEvnoAsset from "@/assets/clients/evno.jpg.asset.json";
import logoBadreldinAsset from "@/assets/clients/badreldin.jpg.asset.json";
import logoAmazonEgAsset from "@/assets/clients/amazon-eg.jpg.asset.json";
import logoAlmajarahAsset from "@/assets/clients/almajarah.jpg.asset.json";
import logoImtenanAsset from "@/assets/clients/imtenan.jpg.asset.json";
import logoDaralnokbaAsset from "@/assets/clients/daralnokba.jpg.asset.json";
import logoMallOfEgyptAsset from "@/assets/clients/mall-of-egypt.jpg.asset.json";
import logoNewBrandAsset from "@/assets/clients/new-brand.jpg.asset.json";
import snap10Asset from "@/assets/snapshots/snap-10.jpg.asset.json";
import snap11Asset from "@/assets/snapshots/snap-11.jpg.asset.json";
import snap12Asset from "@/assets/snapshots/snap-12.jpg.asset.json";
import snap13Asset from "@/assets/snapshots/snap-13.jpg.asset.json";
import snap15Asset from "@/assets/snapshots/snap-15.jpg.asset.json";
import snap16Asset from "@/assets/snapshots/snap-16.jpg.asset.json";
import { Footer } from "@/components/home/Footer";
import { fetchContractLogos } from "@/lib/contract-logos";
import { JOURNEY, JourneyItem, PILLARS, PROGRAMS, SERVICES, fadeUp, openCalendly, waServiceLink } from "@/components/home/data";
import { Section } from "@/components/home/shared";
import { useSiteProfile } from "@/lib/site-profile";
import { useSiteMedia } from "@/lib/site-media";
import { programMedia, mediaImage } from "@/lib/site-media-data";
import { CoverReflection } from "@/components/CoverReflection";
import { useSitePrograms, type ProgramTrack } from "@/lib/site-programs";
import { Button } from "@/components/ui/button";
import { DEFAULT_PILLARS, pillarIcons, useSitePillars } from "@/lib/site-pillars";

// Preview-only pillars copy (his pick, version 1): shows on id-preview--*.lovable.app only;
// the published site keeps its database/config text untouched.
const PREVIEW_PILLAR_DESC: Record<string, { ar: string; en: string }> = {
  talent: {
    ar: "تعرف مبكرا من يستحق التطوير في شركتك، وتجد بديلا جاهزا لكل منصب حساس قبل أن تحتاجه.",
    en: "Spot early who in your company deserves development, and have a ready successor for every critical role before you need one.",
  },
  perf: {
    ar: "يعرف كل موظف المطلوب منه بدقة، وترى أثر عمله في نتائج الشركة، بمتابعة مستمرة طوال السنة.",
    en: "Every employee knows exactly what is expected of them, and you see their work reflected in the company's results, with follow-up all year.",
  },
  kpi: {
    ar: "قياس واضح قبل التدريب وبعده، يبين لك أثر كل برنامج وعائده الفعلي.",
    en: "Clear measurement before and after training, showing you each program's impact and real return.",
  },
};
const isPreviewHost = /^id-preview--.*\.lovable\.app$/.test(window.location.hostname);

export function Pillars() {
  const { t, lang } = useI18n();
  const { data: config = DEFAULT_PILLARS } = useSitePillars();
  return (
    <Section id="pillars" eyebrow={lang === "ar" ? config.eyebrowAr : config.eyebrowEn} title={lang === "ar" ? config.titleAr : config.titleEn}>
      <div className="grid md:grid-cols-3 gap-5">
        {config.pillars.filter(p => p.visible).map((p, i) => {
          const Icon = pillarIcons[p.icon];
          return (
          <motion.div
            key={p.key}
            {...fadeUp}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className="relative glass-panel rounded-[2rem] p-7 overflow-hidden group hover:-translate-y-1 transition"
          >
            <div
              className={`absolute -top-20 -end-20 size-48 rounded-full bg-gradient-to-br ${PILLARS[i % PILLARS.length]?.color ?? "from-accent/35 to-primary/10"} blur-3xl opacity-60 group-hover:opacity-100 transition`}
            />
            <div className="relative">
              <div className="size-14 rounded-2xl bg-gradient-to-br from-[var(--gold)] to-[var(--gold-soft)] grid place-items-center text-accent-foreground shadow-lg">
                <Icon className="size-7" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold">{lang === "ar" ? p.titleAr : p.titleEn}</h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                {lang === "ar" ? p.descAr : p.descEn}
              </p>
            </div>
          </motion.div>
        ); })}
      </div>
    </Section>
  );
}

/* ---------- JOURNEY ---------- */

/** Preview only: ?journey=a (road) or b (spine). Live keeps the original grid until he picks. */
const JOURNEY_VARIANT: "off" | "a" | "b" | "c" = (() => {
  if (typeof window === "undefined" || !/^id-preview--.*\.lovable\.app$/.test(window.location.hostname)) return "off";
  const v = new URLSearchParams(window.location.search).get("journey");
  return v === "b" ? "b" : v === "c" ? "c" : "a";
})();

/** One continuous dotted road drawn through every milestone, in order, measured from the real dot positions. */
function JourneyRoad({ children, label, count }: { children: React.ReactNode; label: string; count: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{ d: string; w: number; h: number; chevrons: string[] }>({ d: "", w: 0, h: 0, chevrons: [] });
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const rtl = document.documentElement.dir === "rtl";
    const measure = () => {
      const box = el.getBoundingClientRect();
      const pts = Array.from(el.querySelectorAll<HTMLElement>(".jr-dot")).map((n) => {
        const r = n.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
      });
      if (pts.length < 2) return;
      const singleCol = pts.every((q) => Math.abs(q.x - pts[0].x) < 2);
      const endX = rtl ? -12 : box.width + 12;
      const R = 16;
      const chevrons: string[] = [];
      const chev = (px: number, py: number, dx: number, dy: number) => {
        const len = Math.hypot(dx, dy) || 1; const ux = dx / len, uy = dy / len; const nx = -uy, ny = ux;
        chevrons.push(`M${px - ux * 6 + nx * 6},${py - uy * 6 + ny * 6} L${px},${py} L${px - ux * 6 - nx * 6},${py - uy * 6 - ny * 6}`);
      };
      let d = `M${pts[0].x},${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const A = pts[i - 1], B = pts[i];
        if (singleCol || Math.abs(A.y - B.y) < 4) {
          d += ` L${B.x},${B.y}`;
          chev((A.x + B.x) / 2, (A.y + B.y) / 2, B.x - A.x, B.y - A.y);
        } else {
          const yMid = B.y - 26;
          const sx = endX > A.x ? 1 : -1; // direction toward the end side
          const back = B.x > endX ? 1 : -1;
          d += ` L${endX - sx * R},${A.y} Q${endX},${A.y} ${endX},${A.y + R}`;
          d += ` L${endX},${yMid - R} Q${endX},${yMid} ${endX + back * R},${yMid}`;
          d += ` L${B.x - back * R},${yMid} Q${B.x},${yMid} ${B.x},${yMid + R} L${B.x},${B.y}`;
          chev((endX + B.x) / 2, yMid, back, 0);
        }
      }
      setGeo({ d, w: box.width, h: box.height, chevrons });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const t = window.setTimeout(measure, 600);
    return () => { ro.disconnect(); window.clearTimeout(t); };
  }, [count]);
  return (
    <div ref={wrapRef} className="jr-wrap jr-a" aria-label={label}>
      <svg className="jr-road" width={geo.w} height={geo.h} aria-hidden>
        <path d={geo.d} className="jr-road-line" />
        {geo.chevrons.map((c, i) => <path key={i} d={c} className="jr-road-chev" />)}
      </svg>
      {children}
    </div>
  );
}

export function Journey() {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<JourneyItem[]>([]);
  useEffect(() => {
    const logosReq = fetchContractLogos().catch(() => ({} as Record<string, string>));
    supabase
      .from("contracts" as any)
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .then(async ({ data, error }) => {
        if (error || !data) return;
        const logos = await logosReq;
        setItems(
          (data as any[]).map((r) => ({
            year: { en: r.year || "", ar: r.year || "" },
            role: { en: r.role_en || r.role_ar || "", ar: r.role_ar || "" },
            company: { en: r.org_en || r.org_ar, ar: r.org_ar },
            industry: { en: r.industry_en || r.industry_ar || "", ar: r.industry_ar || "" },
            country: r.country_code,
            logo: logos[r.id] || "",
            current: r.is_current,
            countryName: r.country_ar || r.country_en ? { en: r.country_en || r.country_ar, ar: r.country_ar || r.country_en } : undefined,
          })),
        );
      });
  }, []);
  return (
    <Section id="journey" eyebrow={t("journey_eyebrow")} title={t("journey_title")}>
      {(() => {
        const renderCard = (j: JourneyItem, i: number) => {
          const base =
            j.country === "SA"
              ? { flag: "sa", name: { en: "Saudi Arabia", ar: "السعودية" } }
              : j.country === "EG"
                ? { flag: "eg", name: { en: "Egypt", ar: "مصر" } }
                : { flag: String(j.country).toLowerCase(), name: { en: String(j.country), ar: String(j.country) } };
          const country = { flag: base.flag, name: j.countryName || base.name };
          return (
            <motion.div
              key={j.year.en + j.company.en + i}
              {...fadeUp}
              transition={{ delay: i * 0.07, duration: 0.55 }}
              className="group relative rounded-3xl bg-card border border-foreground/10 p-6 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_oklch(0.22_0.06_252/0.35)] transition-all overflow-hidden"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--accent)] via-[var(--accent)]/40 to-transparent opacity-70" />
              <div className="flex items-center justify-between mb-5">
                <span
                  className="font-display text-3xl font-extrabold tracking-tight"
                  style={{ color: "var(--accent)" }}
                >
                  {j.current ? (lang === "ar" ? "حالياً" : "Present") : j.year[lang]}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground bg-foreground/[0.04] rounded-full px-2.5 py-1">
                  <img
                    src={`https://flagcdn.com/${country.flag}.svg`}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-4 h-3 rounded-[2px] object-cover"
                  />
                  {country.name[lang]}
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  {j.logo && <img src={j.logo} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.display = "none"; }} className="size-11 shrink-0 rounded-xl bg-white object-contain p-1.5 border border-foreground/10" />}
                  <div className="font-display font-bold text-xl leading-tight min-w-0">{j.company[lang]}</div>
                </div>
                <div
                  className="text-[11px] uppercase tracking-[0.18em] font-bold mt-1.5"
                  style={{ color: "var(--gold)" }}
                >
                  {j.industry[lang]}
                </div>
                <div className="text-sm text-muted-foreground mt-1.5 leading-snug">
                  {j.role[lang]}
                </div>
              </div>
            </motion.div>
          );
        };
        if (items.length === 0) return null;
        const variant = JOURNEY_VARIANT;
        const firstRow = items.slice(0, 3);
        const secondRow = items.slice(3);
        const last = items.length - 1;
        const cell = (j: JourneyItem, i: number) => (
          <li key={j.year.en + j.company.en + i} className={`jr-cell ${i === last ? "jr-now" : ""}`}>
            <span className="jr-mark" aria-hidden>
              <span className="jr-dot">{variant === "b" ? String(i + 1).padStart(2, "0") : i === last ? (lang === "ar" ? "حاليا" : "Now") : j.year[lang]}</span>
            </span>
            {renderCard(j, i)}
          </li>
        );
        const label = lang === "ar" ? "مسيرة العمل من الوظيفة الأولى حتى اليوم" : "Career path from the first role to today";
        if (variant === "off") {
          return (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{firstRow.map((j, i) => renderCard(j, i))}</div>
              {secondRow.length > 0 && <div className="grid sm:grid-cols-2 gap-5 lg:max-w-[66.5%] lg:mx-auto">{secondRow.map((j, i) => renderCard(j, i + firstRow.length))}</div>}
            </div>
          );
        }
        if (variant === "c") {
          return (
            <div className="space-y-6" aria-label={label}>
              <ol className="jr-c-strip" aria-hidden>
                {items.map((j, i) => (
                  <li key={i} className={`jr-c-stop ${i === last ? "jr-now" : ""}`}>
                    <span className="jr-dot jr-c-dot">{i === last ? (lang === "ar" ? "حاليا" : "Now") : j.year[lang]}</span>
                  </li>
                ))}
              </ol>
              <div className="space-y-5">
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{firstRow.map((j, i) => renderCard(j, i))}</div>
                {secondRow.length > 0 && <div className="grid sm:grid-cols-2 gap-5 lg:max-w-[66.5%] lg:mx-auto">{secondRow.map((j, i) => renderCard(j, i + firstRow.length))}</div>}
              </div>
            </div>
          );
        }
        if (variant === "b") {
          return (
            <div className="jr-wrap jr-b" aria-label={label}>
              <ol className="jr-spine">{items.map((j, i) => cell(j, i))}</ol>
            </div>
          );
        }
        return (
          <JourneyRoad label={label} count={items.length}>
            <ol className="jr-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-1">{firstRow.map((j, i) => cell(j, i))}</ol>
            {secondRow.length > 0 && <ol className="jr-grid jr-grid-2 grid sm:grid-cols-2 gap-x-5 gap-y-1 lg:max-w-[66.5%] lg:mx-auto">{secondRow.map((j, i) => cell(j, i + firstRow.length))}</ol>}
          </JourneyRoad>
        );
      })()}
    </Section>
  );
}

/* ---------- SERVICES ---------- */

/** Preview only: ?diag=a (slim line), b (under the header), c (fifth card). Default a. */
const DIAG_VARIANT: "a" | "b" | "c" = (() => {
  if (typeof window === "undefined" || !/^id-preview--.*\.lovable\.app$/.test(window.location.hostname)) return "a";
  const v = new URLSearchParams(window.location.search).get("diag");
  return v === "b" ? "b" : v === "c" ? "c" : "a";
})();


export function Services() {
  const { t, lang } = useI18n();
  const { links } = useSiteProfile();
  const { data: config = DEFAULT_SERVICES } = useSiteServices();
  return (
    <Section id="services" eyebrow={t("services_eyebrow")} title={(lang === "ar" ? config.titleAr : config.titleEn) || t("services_title")}>
      <p className="-mt-6 mb-10 text-center text-base text-muted-foreground max-w-2xl mx-auto">
        {(lang === "ar" ? config.subtitleAr : config.subtitleEn) || t("services_subtitle")}
      </p>
      {DIAG_VARIANT === "b" && (
        <div className="-mt-5 mb-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <span className="text-sm text-foreground/75">{lang === "ar" ? "جلسة تشخيص من ثلاثين دقيقة نحدد فيها هدفك وفجوة الأداء." : "A thirty minute diagnostic session to define your goal and performance gap."}</span>
          <button type="button" onClick={openCalendly} className="inline-flex items-center gap-2 rounded-full border border-accent/60 px-4 py-1.5 text-[13px] font-extrabold text-accent hover:bg-accent/10 transition cursor-pointer">
            <Calendar className="size-4" />{lang === "ar" ? "احجز جلسة التشخيص" : "Book the session"}
          </button>
        </div>
      )}
      <div className={`grid sm:grid-cols-2 gap-4 ${DIAG_VARIANT === "c" ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
        {config.services.filter(s => s.visible).map((s, i) => {
          const Icon = serviceIcons[s.icon];
          const title = lang === "ar" ? s.titleAr : s.titleEn;
          const price = visibleServicePrice(config, s);
          return (
          <motion.div
            key={s.key}
            {...fadeUp}
            transition={{ delay: i * 0.08, duration: 0.6 }}
            className="relative glass-panel rounded-3xl p-5 group overflow-hidden transition hover:-translate-y-1 flex flex-col"
          >
            <div className="absolute -top-12 -end-12 size-32 rounded-full bg-[var(--gold)]/20 blur-2xl opacity-0 group-hover:opacity-100 transition" />
            <Icon className="size-6 text-accent" />
            <div className="mt-2 text-xs text-muted-foreground font-mono">0{i + 1}</div>
            <h3 className="mt-1 font-semibold text-lg leading-tight">{title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{lang === "ar" ? s.descAr : s.descEn}</p>
            {price !== null && <p className="mt-4 text-lg font-semibold text-accent" data-service-price>{new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-US").format(price)} <span className="text-sm">{s.currency}</span></p>}
            <div className="mt-auto pt-3">
              <a
                href={`${links.whatsapp}?text=${encodeURIComponent(lang === "ar" ? `مرحبًا إسلام، أرغب في طلب خدمة: ${title}. هل يمكننا التحدث؟` : `Hi Eslam, I'd like to request the "${title}" service. Can we chat?`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group/btn relative inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold overflow-hidden transition-all duration-300 hover:translate-y-[-1px]"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(11,23,54,0.95) 0%, rgba(20,35,80,0.95) 100%)",
                  color: "var(--gold)",
                  border: "1px solid color-mix(in oklab, var(--gold) 45%, transparent)",
                  boxShadow:
                    "0 10px 30px -14px color-mix(in oklab, var(--gold) 60%, transparent), inset 0 1px 0 color-mix(in oklab, var(--gold) 20%, transparent)",
                }}
                aria-label={`${t("svc_request_btn")}, ${title}`}
              >
                <span
                  className="absolute inset-0 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"
                  style={{
                    background:
                      "linear-gradient(135deg, color-mix(in oklab, var(--gold) 18%, transparent), transparent 60%)",
                  }}
                />
                <span
                  className="absolute -inset-px rounded-full opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(120px 40px at 50% 0%, color-mix(in oklab, var(--gold) 35%, transparent), transparent 70%)",
                  }}
                />
                <Rocket className="relative size-4" />
                <span className="relative tracking-wide">{t("svc_request_btn")}</span>
                <ArrowRight className="relative size-4 group-hover/btn:translate-x-1 rtl-flip transition" />
              </a>
            </div>
          </motion.div>
        ); })}
        {DIAG_VARIANT === "c" && (
          <motion.div {...fadeUp} className="relative glass-panel rounded-3xl p-5 flex flex-col" style={{ border: "1px solid color-mix(in oklab, var(--accent) 45%, transparent)" }}>
            <Calendar className="size-6 text-accent" />
            <div className="mt-2 text-[11px] font-extrabold tracking-[0.2em] text-accent">{lang === "ar" ? "الخطوة الأولى" : "STEP ONE"}</div>
            <h3 className="mt-1 text-lg font-bold leading-snug">{lang === "ar" ? "جلسة تشخيص مع إسلام" : "Diagnostic session with Eslam"}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{lang === "ar" ? "جلسة مركزة نحدد فيها هدفك وفجوة الأداء، ونخرج بتوصية واضحة بالخطوة التالية." : "A focused session to define your goal and performance gap, ending with a clear next step."}</p>
            <div className="mt-auto pt-3">
              <button type="button" onClick={openCalendly} className="w-full inline-flex items-center justify-center gap-2 rounded-full py-2 text-[13px] font-extrabold cursor-pointer" style={{ background: "var(--accent)", color: "var(--navy-deep)" }}>
                <Calendar className="size-4" />{lang === "ar" ? "احجز جلسة التشخيص" : "Book the session"}
              </button>
            </div>
          </motion.div>
        )}
      </div>
      {DIAG_VARIANT === "a" && (
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {lang === "ar" ? "لست متأكدًا أي خدمة تناسبك؟ " : "Not sure which service fits? "}
          <button type="button" onClick={openCalendly} className="font-extrabold text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent cursor-pointer">
            {lang === "ar" ? "ابدأ بجلسة تشخيص مع إسلام" : "Start with a diagnostic session"}
          </button>
        </p>
      )}
    </Section>
  );
}

/* ---------- PROGRAMS ---------- */

export function Programs() {
  const { t, lang } = useI18n();
  const { data: media } = useSiteMedia();
  const { data: tracksData } = useSitePrograms();
  const tracks = tracksData ?? [];
  const [active, setActive] = useState(0);
  // Wait for his saved programs and images: never show the built-in defaults while they load.
  if (!tracksData || !media) return <div id="programs" className="home-section-placeholder" aria-busy="true" />;
  if (!tracks.length) return null;
  const idx = Math.min(active, tracks.length - 1);
  const ar = lang === "ar";
  const img = (tr: ProgramTrack, i: number) =>
    tr.image || mediaImage(media?.media ?? {}, `program:${tr.key}`, (programMedia.find((p) => p.key === tr.key) ?? programMedia[i % 3]).image);
  const cur = tracks[idx];
  return (
    <Section id="programs" eyebrow={t("programs_eyebrow")} title={t("programs_title")}>
      <div className="prog-shell prog-panel">
        <div className="prog-index" role="tablist" aria-orientation="vertical" aria-label={t("programs_title")}>
          {tracks.map((tr, i) => (
            <Button key={tr.key} variant="ghost" type="button" role="tab" id={`program-tab-${tr.key}`} aria-controls="program-detail" aria-selected={i === idx} tabIndex={i === idx ? 0 : -1} onClick={() => setActive(i)} onKeyDown={(event) => {
              let next = i;
              if (event.key === "ArrowDown") next = (i + 1) % tracks.length;
              else if (event.key === "ArrowUp") next = (i - 1 + tracks.length) % tracks.length;
              else if (event.key === "Home") next = 0;
              else if (event.key === "End") next = tracks.length - 1;
              else return;
              event.preventDefault();
              setActive(next);
              const nextTrack = tracks[next];
              if (nextTrack) document.getElementById(`program-tab-${nextTrack.key}`)?.focus();
            }} className="prog-tab" data-active={i === idx}>
              <span className="prog-tab-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="prog-tab-title">{ar ? tr.titleAr : tr.titleEn}</span>
              <span className="prog-tab-count">{ar ? (tr.modules.length === 1 ? "محور واحد" : tr.modules.length === 2 ? "محوران" : tr.modules.length <= 10 ? `${tr.modules.length} محاور` : `${tr.modules.length} محورًا`) : `${tr.modules.length} ${tr.modules.length === 1 ? "module" : "modules"}`}</span>
              <ArrowRight className="prog-tab-arrow rtl-flip" aria-hidden="true" />
            </Button>
          ))}
        </div>
        <motion.article key={cur.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="prog-feature" role="tabpanel" id="program-detail" aria-labelledby={`program-tab-${cur.key}`}>
          <div className="group/cover clear-glass-cover prog-cover">
            <img src={img(cur, idx)} alt={ar ? cur.titleAr : cur.titleEn} width={1280} height={720} loading="lazy" decoding="async" />
            <CoverReflection />
            <span className="prog-cover-num" aria-hidden>{String(idx + 1).padStart(2, "0")}</span>
          </div>
          <div className="prog-body">
            <div className="prog-kicker">{t("programs_track")} · {String(idx + 1).padStart(2, "0")}</div>
            <h3 className="prog-title">{ar ? cur.titleAr : cur.titleEn}</h3>
            {(ar ? cur.introAr : cur.introEn) && <p className="prog-intro">{ar ? cur.introAr : cur.introEn}</p>}
            <ol className="prog-modules">
              {cur.modules.map((m, k) => (
                <li key={k}>
                  <span className="prog-mod-num">{String(k + 1).padStart(2, "0")}</span>
                  <div>
                    <div className="prog-mod-name">{ar ? m.nameAr : m.nameEn}</div>
                    {(ar ? m.descAr : m.descEn) && (() => {
                      const pts = (ar ? m.descAr : m.descEn).split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
                      return pts.length > 1
                        ? <div className="prog-points" role="list">{pts.map((x, j) => <div key={j} role="listitem" className="prog-pt">{x}</div>)}</div>
                        : <div className="prog-mod-desc">{pts[0]}</div>;
                    })()}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </motion.article>
      </div>
    </Section>
  );
}

/* ---------- CLIENTS ---------- */
