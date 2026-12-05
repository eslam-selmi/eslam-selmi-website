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
  Lock,
  Folder,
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

type ResFile = { name: string; file: string; size?: string; kind?: string; access?: "free" | "granted" | "locked" };
type ResCategory = { id: string; label: string; files: ResFile[] };

function fileIcon(kind: string | undefined) {
  if (kind === "sheet" || kind === "xlsx" || kind === "csv") return Table2;
  if (kind === "slide" || kind === "pptx") return Presentation;
  if (kind === "doc" || kind === "docx") return FileText;
  return BookOpen;
}


const SHELF_BOOKS: [number, number, number, number][] = [
  [18, 34, 150, 0.10], [56, 26, 190, 0.14], [86, 40, 165, 0.08], [130, 30, 205, 0.12], [164, 34, 140, 0.09],
];
function BooksShelf({ className }: { className: string }) {
  const tone = "fill-[#143569] dark:fill-white";
  return (
    <svg aria-hidden viewBox="0 0 330 290" className={className + " pointer-events-none"}>
      {SHELF_BOOKS.map(([x, w, h, o], i) => (
        <g key={i}>
          <rect x={x} y={262 - h} width={w} height={h} rx={3} className={tone} fillOpacity={o} />
          <rect x={x + 5} y={262 - h + 22} width={w - 10} height={2} className={tone} fillOpacity={o + 0.1} />
          <rect x={x + 5} y={262 - h + 30} width={w - 10} height={2} className={tone} fillOpacity={o + 0.1} />
          {i === 3 && <rect x={x} y={262 - h + 52} width={w} height={3} fill="#50CDCC" fillOpacity={0.6} />}
        </g>
      ))}
      <g transform="rotate(-16 234 262)">
        <rect x={234} y={77} width={34} height={185} rx={3} className={tone} fillOpacity={0.13} />
        <rect x={239} y={99} width={24} height={2} className={tone} fillOpacity={0.24} />
        <rect x={239} y={107} width={24} height={2} className={tone} fillOpacity={0.24} />
      </g>
      <rect x={0} y={262} width={330} height={3} rx={1.5} className={tone} fillOpacity={0.16} />
    </svg>
  );
}

const DEMO_CATS: ResCategory[] = [
  { id: "books", label: "كتب إلكترونية", files: [
    { name: "دليل المدرب لاجتياز اختبار الرخصة المهنية", file: "x", size: "PDF", kind: "pdf", access: "free" },
    { name: "دليل الألعاب في التدريب", file: "x", size: "PDF", kind: "pdf", access: "free" },
    { name: "دليل تصميم برنامج تدريبي", file: "x", size: "PDF", kind: "pdf", access: "locked" },
  ] },
  { id: "templates", label: "قوالب", files: [
    { name: "قالب خطة جلسة تدريبية", file: "x", size: "DOCX", kind: "docx", access: "granted" },
    { name: "قالب تقييم أثر التدريب", file: "x", size: "XLSX", kind: "xlsx", access: "locked" },
  ] },
  { id: "frameworks", label: "أطر عمل", files: [
    { name: "إطار تحليل الاحتياج التدريبي", file: "x", size: "PDF", kind: "pdf", access: "granted" },
    { name: "إطار قياس الأداء بعد التدريب", file: "x", size: "PDF", kind: "pdf", access: "locked" },
  ] },
];

export function Library() {
  const { t, dir } = useI18n();
  const [open, setOpen] = useState(false);
  const [variant, setVariant] = useState("b");
  useEffect(() => { setVariant(new URLSearchParams(window.location.search).get("card") === "a" ? "a" : "b"); }, []);
  const [cats, setCats] = useState<ResCategory[] | null>(null);
  const [demo, setDemo] = useState<string | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const d = q.get("demo");
    if (d) { setDemo(d); setOpen(true); setCats(DEMO_CATS); }
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    if (!open || cats || demo) return;
    fetch("/resources/manifest.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setCats(d?.categories ?? []))
      .catch(() => setCats([]));
  }, [open, cats]);
  const total = (cats ?? []).reduce((n, c) => n + c.files.length, 0);
  return (
    <Section id="library" compact eyebrow="" title={t("library_title")}>
      <motion.div {...fadeUp} className={variant === "b"
        ? "relative mx-auto max-w-5xl rounded-[1.75rem] overflow-hidden border border-[#143569]/15 bg-white dark:bg-[#0c1b34] dark:border-white/10 shadow-[0_1px_0_rgba(255,255,255,.6)_inset] dark:shadow-none"
        : "relative mx-auto max-w-5xl rounded-[1.75rem] overflow-hidden"}
        style={variant === "b" ? undefined : { background: "linear-gradient(135deg,#0d2145 0%,#0a1a36 55%,#081428 100%)", border: "1px solid rgba(80,205,204,.16)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.06)" }}>
        {variant === "b" ? (
          <>
            <div className="absolute inset-y-10 start-0 w-1 rounded-e-full bg-[#50CDCC]" />
            <BooksShelf className="absolute bottom-0 end-8 h-[88%] w-auto hidden md:block" />
            <div className="relative p-8 sm:p-12 max-w-2xl flex flex-col gap-5 items-start">
              <span className="size-14 grid place-items-center rounded-2xl bg-[#143569]"><LibraryIcon className="size-6 text-[#50CDCC]" /></span>
              <h3 className="font-display font-extrabold leading-[1.15] text-[clamp(1.6rem,2.8vw,2.2rem)] text-[#143569] dark:text-white">{t("library_card_title")}</h3>
              <p className="leading-relaxed text-[#143569]/70 dark:text-white/70 max-w-xl">{t("library_desc")}</p>
              <button onClick={() => setOpen(true)} className="group inline-flex items-center gap-2.5 rounded-full bg-[#143569] text-white dark:bg-[#50CDCC] dark:text-[#0a1830] px-7 py-3.5 text-sm font-bold hover:opacity-90 transition cursor-pointer">
                {t("library_btn")}
                <ArrowRight className="size-4 group-hover:translate-x-1 rtl-flip transition" />
              </button>
            </div>
            <BooksShelf className="block md:hidden h-28 w-auto mx-auto -mt-2" />
          </>
        ) : (
          <>
            <div className="absolute inset-y-0 end-0 w-1/3 hidden md:flex items-end justify-center gap-3 pb-0 pe-10" aria-hidden>
              {[["#10264d", "62%"], ["#143569", "82%"], ["#0f2a55", "48%"]].map(([c, h], i) => (
                <div key={i} className="w-12 rounded-t-xl relative" style={{ background: c, height: h }}>
                  {i === 1 && <div className="absolute inset-x-0 top-0 h-1 rounded-t-xl bg-[#50CDCC]" />}
                </div>
              ))}
            </div>
            <div className="relative p-8 sm:p-12 max-w-2xl flex flex-col gap-5 items-start text-white">
              <span className="size-14 grid place-items-center rounded-2xl border border-[#50CDCC]/30"><LibraryIcon className="size-6 text-[#50CDCC]" /></span>
              <h3 className="font-display font-extrabold leading-[1.15] text-[clamp(1.6rem,2.8vw,2.2rem)]">{t("library_title")}</h3>
              <p className="leading-relaxed text-white/70 max-w-xl">{t("library_desc")}</p>
              <button onClick={() => setOpen(true)} className="group inline-flex items-center gap-2.5 rounded-full bg-[#50CDCC] text-[#0a1830] px-7 py-3.5 text-sm font-bold hover:opacity-90 transition cursor-pointer">
                {t("library_btn")}
                <ArrowRight className="size-4 group-hover:translate-x-1 rtl-flip transition" />
              </button>
            </div>
          </>
        )}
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
                      <Folder className="size-4 text-[#143569] dark:text-[#50CDCC]" />
                      <h4 className="font-bold text-sm">{c.label}</h4>
                      <span className="text-xs text-muted-foreground tabular-nums">{c.files.length}</span>
                    </div>
                    <div className="space-y-2">
                      {c.files.map((f, j) => {
                        const FIcon = fileIcon(f.kind);
                        const url = "/resources/files/" + f.file;
                        const acc = demo === "visitor" ? (f.access === "free" ? "free" : "locked") : demo === "none" ? "locked" : (f.access ?? "free");
                        const locked = acc === "locked";
                        return (
                          <div key={j} className={"flex items-center gap-3 rounded-xl border p-3 transition " + (locked ? "border-foreground/10 bg-foreground/[0.03]" : "border-foreground/10 hover:border-[#50CDCC]/50")}>
                            <span className={"size-10 grid place-items-center rounded-xl shrink-0 " + (locked ? "bg-foreground/5" : "bg-[#143569]/10 dark:bg-[#50CDCC]/10")}>
                              {locked ? <Lock className="size-4 opacity-60" /> : <FIcon className="size-4.5 text-[#143569] dark:text-[#50CDCC]" />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className={"text-sm font-semibold truncate " + (locked ? "opacity-60" : "")}>{f.name}</div>
                              <div className="text-xs text-muted-foreground flex items-center gap-2">
                                {f.size && <span className="tabular-nums">{f.size}</span>}
                                <span className={"rounded-full px-2 py-0.5 text-[10px] font-bold " + (acc === "free" ? "bg-[#50CDCC]/15 text-[#0e7c7b] dark:text-[#50CDCC]" : acc === "granted" ? "bg-[#143569]/10 text-[#143569] dark:bg-white/10 dark:text-white" : "bg-foreground/10 text-muted-foreground")}>
                                  {acc === "free" ? "مجاني" : acc === "granted" ? "مفتوح لحسابك" : "للمتدربين المسجلين"}
                                </span>
                              </div>
                            </div>
                            {locked ? (
                              <a href="/auth?mode=signup" className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 px-3 py-1.5 text-xs font-semibold hover:bg-foreground/5 transition shrink-0">
                                <Lock className="size-3.5" /> إنشاء حساب
                              </a>
                            ) : (<>
                              <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 px-3 py-1.5 text-xs font-semibold hover:bg-foreground/5 transition shrink-0">
                                <ExternalLink className="size-3.5" /> {t("library_open")}
                              </a>
                              <a href={url} download className="inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold hover:opacity-90 transition shrink-0">
                                <Download className="size-3.5" /> {t("library_download")}
                              </a>
                            </>)}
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
