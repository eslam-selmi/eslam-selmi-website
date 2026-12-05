import { createPortal } from "react-dom";
import { BookingDialog } from "@/components/booking/BookingDialog";
import { TraineeReviews } from "@/components/TraineeReviews";
import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence, useScroll, useTransform, MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  FolderOpen,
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

type ResFile = { name: string; file: string; size?: string; kind?: string };
type ResCategory = { id: string; label: string; files: ResFile[] };

function fileIcon(kind: string | undefined) {
  if (kind === "sheet" || kind === "xlsx" || kind === "csv") return Table2;
  if (kind === "slide" || kind === "pptx") return Presentation;
  if (kind === "doc" || kind === "docx") return FileText;
  return BookOpen;
}

export function Library() {
  const { t, dir } = useI18n();
  const [open, setOpen] = useState(false);
  const [cats, setCats] = useState<ResCategory[] | null>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    if (!open || cats) return;
    fetch("/resources/manifest.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setCats(d?.categories ?? []))
      .catch(() => setCats([]));
  }, [open, cats]);
  const total = (cats ?? []).reduce((n, c) => n + c.files.length, 0);
  return (
    <Section id="library" eyebrow={t("library_eyebrow")} title={t("library_title")}>
      <motion.div {...fadeUp} className="relative mx-auto max-w-5xl rounded-[2rem] overflow-hidden border border-foreground/10" style={{ background: "var(--navy-deep)" }}>
        <div className="absolute inset-x-0 top-0 h-0.5 bg-[var(--lavender)]" />
        <div className="grid md:grid-cols-[1.35fr_1fr]">
          {/* Content */}
          <div className="p-7 sm:p-10 flex flex-col gap-5 text-white order-1">
            <div className="flex items-center gap-4">
              <div className="relative size-14 shrink-0 grid place-items-center">
                <div className="absolute inset-0 rounded-full border border-[var(--lavender)]/30" />
                <div className="absolute inset-1.5 rounded-full border border-[var(--lavender)]/20" />
                <LibraryIcon className="size-6 text-[var(--lavender)]" />
              </div>
              <h3 className="font-display font-extrabold leading-[1.15] text-[clamp(1.5rem,2.6vw,2rem)]">
                {t("library_title")}
              </h3>
            </div>
            <p className="leading-relaxed max-w-xl text-white/70">{t("library_desc")}</p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/70">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lavender)]/25 bg-[var(--lavender)]/10 px-3 py-1.5">
                <FileText className="size-3.5 text-[var(--lavender)]" /> E-books
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lavender)]/25 bg-[var(--lavender)]/10 px-3 py-1.5">
                <Layers className="size-3.5 text-[var(--lavender)]" /> Templates
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lavender)]/25 bg-[var(--lavender)]/10 px-3 py-1.5">
                <Target className="size-3.5 text-[var(--lavender)]" /> Frameworks
              </span>
            </div>
            <div className="h-px bg-white/10" />
            <div>
              <button
                onClick={() => setOpen(true)}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[var(--lavender)] text-[var(--navy-deep)] px-6 py-3.5 text-sm font-bold hover:opacity-90 transition cursor-pointer"
              >
                <LibraryIcon className="size-4" />
                {t("library_btn")}
                <ArrowRight className="size-4 group-hover:translate-x-1 rtl-flip transition" />
              </button>
            </div>
          </div>
          {/* Index panel */}
          <div className="relative hidden md:flex flex-col justify-center gap-0 p-10 order-2 border-s border-white/10">
            <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-[var(--lavender)] mb-5">
              {t("library_meta")}
            </div>
            {([FileText, Layers, Target] as const).map((Icon, i) => (
              <div key={i} className="flex items-center gap-3 py-3.5 border-b border-white/10 last:border-b-0 text-white/85">
                <span className="size-9 grid place-items-center rounded-xl bg-[var(--lavender)]/10 border border-[var(--lavender)]/25">
                  <Icon className="size-4 text-[var(--lavender)]" />
                </span>
                <span className="text-sm font-semibold">{["E-books", "Templates", "Frameworks"][i]}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {open && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          dir={dir}
        >
          <div
            className="relative w-full max-w-2xl max-h-[85vh] rounded-2xl overflow-hidden bg-card shadow-2xl border border-foreground/10 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-foreground/10 shrink-0 gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="size-9 grid place-items-center rounded-xl bg-[var(--lavender-deep)]/10 border border-[var(--lavender-deep)]/25 shrink-0">
                  <LibraryIcon className="size-4 text-[var(--lavender-deep)]" />
                </span>
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm sm:text-base truncate">{t("library_modal_title")}</div>
                  <div className="text-xs text-muted-foreground truncate">{t("library_modal_desc")}</div>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="size-9 grid place-items-center rounded-full hover:bg-foreground/10 transition shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="overflow-y-auto p-5 space-y-6">
              {cats === null ? (
                <div className="py-10 grid place-items-center"><Loader2 className="size-6 animate-spin opacity-60" /></div>
              ) : total === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="mx-auto size-14 grid place-items-center rounded-2xl bg-foreground/5 border border-foreground/10">
                    <FolderOpen className="size-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">{t("library_empty")}</p>
                </div>
              ) : (
                cats.map((c) => (
                  <div key={c.id}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="size-1.5 rounded-full bg-[var(--lavender-deep)]" />
                      <h4 className="font-bold text-sm">{c.label}</h4>
                      <span className="text-xs text-muted-foreground tabular-nums">{c.files.length}</span>
                    </div>
                    <div className="space-y-2">
                      {c.files.map((f, j) => {
                        const FIcon = fileIcon(f.kind);
                        const url = "/resources/files/" + f.file;
                        return (
                          <div key={j} className="flex items-center gap-3 rounded-xl border border-foreground/10 p-3 hover:border-foreground/25 transition">
                            <span className="size-10 grid place-items-center rounded-xl bg-foreground/5 shrink-0">
                              <FIcon className="size-4.5 opacity-70" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-semibold truncate">{f.name}</div>
                              {f.size && <div className="text-xs text-muted-foreground tabular-nums">{f.size}</div>}
                            </div>
                            <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 px-3 py-1.5 text-xs font-semibold hover:bg-foreground/5 transition shrink-0">
                              <ExternalLink className="size-3.5" /> {t("library_open")}
                            </a>
                            <a href={url} download className="inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold hover:opacity-90 transition shrink-0">
                              <Download className="size-3.5" /> {t("library_download")}
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      , document.body)}
    </Section>
  );
}

/* ---------- LEAD FORM ---------- */
