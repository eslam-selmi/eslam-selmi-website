import { createPortal } from "react-dom";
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
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useI18n, type Lang } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { LatestAdditionsSection } from "@/components/LatestAdditions";
import { useSiteContent } from "@/lib/site-content";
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
import { LIBRARY_EMBED_URL, LIBRARY_OPEN_URL, fadeUp } from "@/components/home/data";
import { Section } from "@/components/home/shared";

export function Library() {
  const { t } = useI18n();
  return (
    <Section id="library" eyebrow={t("library_eyebrow")} title={t("library_title")}>
      <motion.div
        {...fadeUp}
        className="relative mx-auto max-w-5xl rounded-[2rem] overflow-hidden bg-card border border-foreground/10 shadow-[0_30px_80px_-40px_oklch(0.22_0.06_252/0.35)]"
      >
        <div className="grid md:grid-cols-[1.2fr_1fr]">
          {/* Content */}
          <div className="p-7 sm:p-10 flex flex-col gap-5 order-2 md:order-1">
            <div className="inline-flex md:hidden items-center gap-2 self-start rounded-full bg-[var(--lavender-deep)]/10 text-[var(--lavender-deep)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em]">
              <LibraryIcon className="size-3.5" /> {t("library_eyebrow")}
            </div>
            <h3 className="font-display font-extrabold text-foreground leading-[1.15] text-[clamp(1.5rem,2.6vw,2rem)]">
              {t("library_title")}
            </h3>
            <p className="text-muted-foreground leading-relaxed max-w-xl">{t("library_desc")}</p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground/[0.04] px-3 py-1.5">
                <FileText className="size-3.5" /> E-books
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground/[0.04] px-3 py-1.5">
                <Layers className="size-3.5" /> Templates
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground/[0.04] px-3 py-1.5">
                <Target className="size-3.5" /> Frameworks
              </span>
            </div>
            <div className="rule" />
            <div>
              <a
                href={LIBRARY_OPEN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 rounded-full bg-primary text-primary-foreground px-6 py-3.5 text-sm font-bold hover:opacity-90 transition shadow-lg"
              >
                <LibraryIcon className="size-4" />
                {t("library_btn")}
                <ArrowRight className="size-4 group-hover:translate-x-1 rtl-flip transition" />
              </a>
            </div>
          </div>
          {/* Accent panel: flat brand navy with turquoise detailing */}
          <div
            className="relative hidden md:block p-10 overflow-hidden order-1 md:order-2"
            style={{ background: "var(--navy-deep)" }}
          >
            <div className="absolute inset-y-0 start-0 w-1 bg-[var(--lavender)]" />
            <div className="relative h-full flex flex-col justify-between text-white">
              <div className="flex items-start justify-between">
                <div className="size-14 grid place-items-center rounded-2xl bg-[var(--lavender)]/10 border border-[var(--lavender)]/40 text-[var(--lavender)]">
                  <LibraryIcon className="size-7" />
                </div>
                <Download className="size-5 text-[var(--lavender)]/70" />
              </div>
              <div>
                <div className="h-px w-16 bg-[var(--lavender)]/40 mb-5" />
                <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-[var(--lavender)]">
                  {t("library_meta")}
                </div>
                <div className="mt-3 font-display text-3xl font-extrabold leading-tight">
                  {t("library_eyebrow")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Section>
  );
}

/* ---------- LEAD FORM ---------- */
