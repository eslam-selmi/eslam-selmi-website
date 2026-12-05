import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { BadgeCheck, ChevronLeft, ChevronRight, Linkedin, Mail } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useIsMobile } from "@/hooks/use-mobile";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import etecLicenseAsset from "@/assets/etec-license.png.asset.json";
import { useSiteProfile } from "@/lib/site-profile";
import { portraitSources } from "@/lib/optimized-images";
import { ThemeLogo } from "@/components/ThemeLogo";
import { Button } from "@/components/ui/button";

export function Hero() {
  const { profile, links } = useSiteProfile();
  const portrait = portraitSources(profile.portrait);
  const { t, lang } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const reduceMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const y = useTransform(scrollYProgress, [0, 1], [0, 60]);

  const [licenseOpen, setLicenseOpen] = useState(false);

  const nameEn = "Eslam Selmi";
  const nameAr = "إسلام سلمي";

  // Preview-only hero copy: shows on the Lovable preview host (id-preview--…), never on the
  // published site, whose text keeps coming from the shared database overrides.
  const isPreviewHost = /^id-preview--.*\.lovable\.app$/.test(window.location.hostname);
  const kicker = isPreviewHost
    ? (lang === "ar" ? "التعلم والتطوير وإدارة المواهب" : "Learning, Development & Talent Management")
    : (lang === "ar" ? "استشارات التعلم والتطوير وإدارة المواهب" : "Learning & Development and Talent Consulting");
  const title = isPreviewHost
    ? (lang === "ar" ? "تدريب يُقاس أثره بالأرقام" : "Training measured by results")
    : (lang === "ar" ? "تطوير الكفاءات وإدارة الأداء" : "Capability Development & Performance Management");
  const intro = isPreviewHost
    ? (lang === "ar"
        ? "إسلام سلمي. ٩ سنوات أصمم برامج تدريب لشركات في التجزئة والسلع الاستهلاكية واللوجستيات والتعليم. كل برنامج يبدأ من فجوة أداء حقيقية وينتهي بأرقام توضح ما تغير."
        : "Eslam Selmi. 9 years designing training programs for companies in retail, FMCG, logistics and education. Every program starts from a real performance gap and ends with numbers that show what changed.")
    : t("hero_intro");

  return (
    <section
      id="home"
      ref={ref}
      className="relative min-h-[100svh] pt-28 pb-8 lg:pt-32 lg:pb-8 overflow-hidden flex flex-col justify-center"
    >
      {/* Soft background wash */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 85% 12%, oklch(0.72 0.13 180 / 0.18), transparent 60%), radial-gradient(ellipse 50% 40% at 5% 90%, oklch(0.22 0.06 252 / 0.10), transparent 60%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background: "linear-gradient(90deg, transparent, var(--accent), transparent)",
          opacity: 0.4,
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left: Copy */}
        <motion.div style={{ y: isMobile || reduceMotion ? 0 : y }} className="lg:col-span-7 order-2 lg:order-1 space-y-7">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.28em]"
            style={{ color: "var(--accent-ink)" }}
          >
            <span className="h-px w-8" style={{ background: "var(--accent)" }} />
            {kicker}
          </motion.div>

          <motion.h1
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.7 }}
            className="font-display font-extrabold text-balance leading-[1.05] text-[clamp(2rem,4.6vw,4.25rem)] text-foreground"
          >
{title}
          </motion.h1>

          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground"
          >
            {intro}
          </motion.p>

          {/* ETEC certified trainer credential — opens license popup */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38 }}
            className="max-w-xl"
          >
            <Button
              variant="ghost"
              onClick={() => setLicenseOpen(true)}
              className="credential-badge group inline-flex h-auto w-auto max-w-full whitespace-normal items-center gap-2.5 rounded-full border border-foreground/10 bg-card/70 px-2.5 py-2 text-start shadow-none transition-colors hover:border-accent/40 hover:bg-secondary/70 hover:text-foreground"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
                <BadgeCheck className="!size-5" />
              </span>
              <span className="min-w-0 flex-1 whitespace-normal text-sm leading-snug">
                <span className="font-bold text-foreground">
                  {lang === "ar" ? "مدرب معتمد" : "Certified Trainer"}
                </span>
                <span className="text-muted-foreground">
                  {lang === "ar"
                    ? " · هيئة تقويم التعليم والتدريب"
                    : " · Education & Training Evaluation Commission"}
                </span>
              </span>
              <span className="mx-0.5 hidden h-4 w-px bg-foreground/15 sm:block" />
              <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-accent">
                {lang === "ar" ? "عرض الشهادة" : "View license"}
                {lang === "ar" ? (
                  <ChevronLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
                ) : (
                  <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                )}
              </span>
            </Button>
          </motion.div>

          <Dialog open={licenseOpen} onOpenChange={setLicenseOpen}>
            <DialogContent className="max-w-3xl w-[calc(100%-1.5rem)] max-h-[85dvh] bottom-auto top-[50%] translate-y-[-50%] rounded-2xl p-2 sm:p-3 bg-card data-[state=open]:slide-in-from-bottom-0 data-[state=closed]:slide-out-to-bottom-0">
              <img
                src={etecLicenseAsset.url}
                alt={lang === "ar" ? "رخصة مدرب مهنية — هيئة تقويم التعليم والتدريب" : "Professional Trainer License — ETEC"}
                className="w-full h-auto rounded-lg"
              />
            </DialogContent>
          </Dialog>

          {/* Social row */}
          <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex items-center gap-3 pt-3"
          >
            <a
              href={links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="size-10 rounded-full border border-foreground/15 grid place-items-center text-foreground/70 hover:text-foreground hover:border-foreground/30 transition"
            >
              <Linkedin className="size-4" />
            </a>
            <a
              href={links.email}
              aria-label="Email"
              className="size-10 rounded-full border border-foreground/15 grid place-items-center text-foreground/70 hover:text-foreground hover:border-foreground/30 transition"
            >
              <Mail className="size-4" />
            </a>
          </motion.div>
        </motion.div>

        {/* Transparent portrait with open editorial linework, no statistics or frame. */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="lg:col-span-5 order-1 lg:order-2 relative"
        >
          <div className="hero-portrait-stage relative mx-auto w-full max-w-[400px] sm:max-w-[440px] lg:max-w-[480px]">
            {/* the brand symbol, large, behind the portrait */}
            <div className="hero-sym-clip" aria-hidden style={{ ["--pu" as string]: `url("${portrait.src}")`, ["--sy-l" as string]: `url("${profile.logo}")`, ["--sy-d" as string]: `url("${profile.logoDark}")` }}><div className="hero-sym">
              <img src={profile.logo} alt="" className="dark:hidden" />
              <img src={profile.logoDark} alt="" className="hidden dark:block" />
              <span className="hero-sym-glass" />
              <span className="hero-sym-sweep" />
            </div></div>

            {/* portrait — transparent cutout, floating */}
            <motion.img
              src={portrait.src}
              srcSet={portrait.srcSet}
              sizes="(min-width: 1024px) 480px, (min-width: 640px) 440px, (min-width: 432px) 400px, calc(100vw - 32px)"
              loading="eager"
              alt={lang === "ar" ? nameAr : nameEn}
              width={1024}
              height={1024}
              fetchPriority="high"
              decoding="async"
              className="hero-portrait relative z-10 mx-auto w-full"
            />

            {/* name plate — editorial, no frame */}
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="relative z-20 -mt-16 sm:-mt-20 flex flex-col items-center text-center"
            >
              <span className="mt-5 flex items-center gap-4 sm:gap-5">
                <ThemeLogo size={56} className="h-11 sm:h-14 w-auto opacity-80" alt="" />
                <span className="h-10 sm:h-12 w-px bg-foreground/25" aria-hidden />
                <span
                  className={lang === "ar" ? "text-[2rem] sm:text-[2.6rem] leading-none text-foreground" : "text-[1.6rem] sm:text-[2.1rem] leading-none tracking-tight text-foreground"}
                  style={lang === "ar" ? { fontFamily: '"Thmanyah Serif Display", serif', fontWeight: 700 } : { fontFamily: "var(--font-heading-en)", fontWeight: 700 }}
                  lang={lang === "ar" ? "ar" : "en"}
                  dir={lang === "ar" ? "rtl" : "ltr"}
                >
                  {lang === "ar" ? nameAr : nameEn}
                </span>
              </span>
            </motion.div>

          </div>
        </motion.div>
      </div>
    </section>
  );
}
