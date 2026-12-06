import { useMemo, useState } from "react";
import { TOOL_SLUGS } from "@/lib/toolkit/slugs";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Search, Lock, BarChart3, Target, GraduationCap, Clock, CircleSlash, Stethoscope, Gauge, Coins, PencilRuler, TrendingUp, Users, Briefcase, LayoutGrid, HeartPulse, FileText, ListChecks, BookOpen } from "lucide-react";
import { TOOL_CATS, type ToolCat, type ToolDef } from "@/lib/toolkit/registry";
import { effectiveState, hubTools, priceLabel, settingOf, type ToolkitConfig, type ToolState } from "@/lib/toolkit/config";

const CAT_ICON: Record<ToolCat, typeof Stethoscope> = { diag: Stethoscope, kpi: Gauge, impact: Coins, design: PencilRuler, grow: TrendingUp, hr: Users, biz: Briefcase, self: HeartPulse };
/** The task each category answers, shown as the outcome navigation. */
const OUTCOME: Record<ToolCat, { ar: string; en: string }> = {
  diag: { ar: "أحدد المشكلة", en: "Find the problem" },
  kpi: { ar: "أضع مؤشرًا", en: "Set a measure" },
  impact: { ar: "أثبت الأثر", en: "Prove the impact" },
  design: { ar: "أصمّم تدريبًا", en: "Design training" },
  grow: { ar: "أطوّر شخصًا", en: "Develop someone" },
  hr: { ar: "أقيس فريقًا", en: "Measure a team" },
  biz: { ar: "أدير نشاطًا", en: "Run a business" },
  self: { ar: "أفهم نفسي", en: "Know myself" },
};

const TONE: Record<ToolCat, string> = {
  diag: "bg-teal-100 text-teal-900", kpi: "bg-amber-100 text-amber-900", impact: "bg-emerald-100 text-emerald-900", design: "bg-indigo-100 text-indigo-900",
  grow: "bg-rose-100 text-rose-900", hr: "bg-sky-100 text-sky-900", biz: "bg-slate-200 text-slate-900", self: "bg-cyan-100 text-cyan-900",
};
const START = ["t1", "t14", "t3"];

export function HubHome({ cfg, ar, builtin }: { cfg: ToolkitConfig; ar: boolean; builtin: { id: string; ar: string; en: string; icon: typeof BarChart3 }[] }) {
  const t = (a: string, e: string) => (ar ? a : e);
  const [cat, setCat] = useState<ToolCat | "all">("all");
  const [q, setQ] = useState("");
  const all = hubTools(cfg);
  const open = all.filter((x) => effectiveState(cfg, x) === "open");
  const match = (x: ToolDef) => (cat === "all" || x.cat === cat) && (!q.trim() || `${x.ar} ${x.en} ${x.descAr} ${x.descEn}`.toLowerCase().includes(q.trim().toLowerCase()));
  const shownOpen = useMemo(() => open.filter(match), [cfg, cat, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const rest = useMemo(() => all.filter((x) => effectiveState(cfg, x) !== "open" && match(x)), [cfg, cat, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const stateTxt: Record<ToolState, { ar: string; en: string; Icon: typeof Clock }> = { open: { ar: "متاحة", en: "Open", Icon: Clock }, closed: { ar: "مغلقة حاليًا", en: "Closed for now", Icon: CircleSlash }, coming_soon: { ar: "قريبًا", en: "Coming soon", Icon: Clock } };
  const catName = (id: ToolCat) => { const c = TOOL_CATS.find((k) => k.id === id); return c ? (ar ? c.ar : c.en) : ""; };
  const freeTxt = (x: ToolDef) => { const pr = priceLabel(settingOf(cfg, x.id)); return pr.kind === "free" ? null : <span className="inline-flex items-center gap-1 text-xs text-foreground/70"><Lock className="size-3" />{pr.kind === "priced" ? pr.text : t("السعر غير محدد", "Price not set")} · {t("الشراء غير متاح بعد", "buying not available yet")}</span>; };
  const featured = !q.trim() && cat === "all" ? (START.map((id) => open.find((x) => x.id === id)).filter(Boolean) as ToolDef[]) : [];
  const Row = ({ x }: { x: ToolDef }) => { const Ic = CAT_ICON[x.cat]; return (
    <Link to="/toolkit/$slug" params={{ slug: TOOL_SLUGS[x.id] }} className="group flex items-center gap-4 rounded-2xl px-3 py-3 transition hover:bg-foreground/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${TONE[x.cat]}`}><Ic className="size-5" /></span>
      <span className="min-w-0 flex-1"><span className="block font-bold leading-snug">{ar ? x.ar : x.en}</span><span className="line-clamp-1 text-sm leading-6 text-foreground/75">{ar ? x.descAr : x.descEn}</span>{freeTxt(x)}</span>
      <Arrow className="size-4 shrink-0 text-foreground/40 transition group-hover:text-accent-ink" />
    </Link>); };
  const groups = TOOL_CATS.map((c) => ({ c, items: shownOpen.filter((x) => x.cat === c.id) })).filter((g) => g.items.length);
  const pill = (on: boolean) => `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-start text-sm font-bold ${on ? "bg-foreground text-background" : "bg-foreground/[0.05] lg:bg-transparent hover:bg-foreground/[0.08]"}`;
  return (
    <div className="space-y-10">
      <header className="pt-2">
        <p className="text-sm font-bold text-accent-ink">{t("أدوات الأداء والتدريب", "Performance and training tools")}</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-extrabold leading-[1.2] tracking-tight sm:text-5xl">{t("ماذا تريد أن تنجز اليوم؟", "What do you need to get done today?")}</h1>
        <p className="mt-3 max-w-2xl text-base leading-8 text-foreground/75">{t("اختر النتيجة التي تريدها وستجد أداة تقودك إلى قرار أو حساب جاهز. الأدوات الجديدة تعمل في متصفحك ولا ترسل ما تكتبه. بعضها يحفظ إدخالك على هذا الجهاز وتذكر ذلك، وأدوات المنصة القديمة تحتاج حسابًا.", "Pick the result you need and a tool takes you to a decision or a ready calculation. The new tools run in your browser and send nothing you type. Some keep your entries on this device and say so. The older platform tools need an account.")}</p>
        <label className="relative mt-6 block max-w-xl">
          <Search className="absolute start-4 top-1/2 size-5 -translate-y-1/2 text-foreground/50" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("ابحث: عائد، مؤشر، فجوة، أهداف…", "Search: ROI, KPI, gap, objectives…")} aria-label={t("ابحث عن أداة", "Search tools")} className="h-14 w-full rounded-2xl border border-foreground/15 bg-card pe-4 ps-12 text-base shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30" />
        </label>
      </header>

      {featured.length > 0 && (
        <section aria-label={t("ابدأ من هنا", "Start here")}>
          <h2 className="text-sm font-extrabold text-foreground/60">{t("ابدأ من هنا", "Start here")}</h2>
          <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-3 md:gap-3">
            {featured.map((x) => { const Ic = CAT_ICON[x.cat]; return (
              <Link key={x.id} to="/toolkit/$slug" params={{ slug: TOOL_SLUGS[x.id] }} className="group flex flex-col rounded-2xl bg-[#0c2a4d] p-3.5 text-white sm:rounded-3xl sm:p-6 transition hover:-translate-y-0.5 hover:shadow-xl">
                <span className="grid size-8 place-items-center rounded-lg bg-white/15 sm:size-11 sm:rounded-xl"><Ic className="size-5" /></span>
                <span className="mt-2 text-base font-extrabold leading-snug sm:mt-6 sm:text-xl">{ar ? x.ar : x.en}</span>
                <span className="mt-1 text-sm leading-6 text-white/80 line-clamp-1 sm:mt-2 sm:line-clamp-2 sm:leading-7">{ar ? x.descAr : x.descEn}</span>
                <span className="mt-2 hidden items-center gap-1.5 text-sm font-bold text-teal-200 sm:mt-5 sm:inline-flex">{t("ابدأ", "Start")}<Arrow className="size-4" /></span>
              </Link>); })}
          </div>
        </section>)}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
        <nav aria-label={t("التصنيفات", "Categories")} className="lg:sticky lg:top-24 lg:self-start">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")} className={pill(cat === "all")}>
              <LayoutGrid className="size-4" /><span className="flex-1 whitespace-nowrap">{t("كل الأدوات", "All tools")}</span><span className="text-xs tabular-nums opacity-70">{open.length}</span></button>
            {TOOL_CATS.map((c) => { const Ic = CAT_ICON[c.id]; const n = open.filter((x) => x.cat === c.id).length; return (
              <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className={pill(cat === c.id)}>
                <Ic className="size-4" /><span className="flex-1 whitespace-nowrap">{ar ? OUTCOME[c.id].ar : OUTCOME[c.id].en}</span><span className="text-xs tabular-nums opacity-70">{n}</span></button>); })}
          </div>
        </nav>

        <div className="min-w-0 space-y-10">
          <section aria-label={t("أدوات تعمل الآن", "Working now")}>
            {shownOpen.length === 0 ? <p className="text-foreground/80">{t("لا توجد أداة مفتوحة تطابق بحثك. جرّب كلمة أخرى أو كل التصنيفات.", "No open tool matches. Try another word or all categories.")}</p> : (
              <div className="space-y-8">
                {groups.map((g) => (
                  <div key={g.c.id}>
                    <h2 className="px-3 text-sm font-extrabold text-foreground/60">{ar ? OUTCOME[g.c.id].ar : OUTCOME[g.c.id].en}<span className="ms-2 font-medium">{catName(g.c.id)}</span></h2>
                    <div className="mt-1 divide-y divide-foreground/10">{g.items.map((x) => <Row key={x.id} x={x} />)}</div>
                  </div>))}
              </div>)}
          </section>

          {cat === "all" && !q.trim() && (
            <section aria-label={t("موارد إضافية", "More resources")}>
              <h2 className="text-sm font-extrabold text-foreground/60">{t("موارد مع الأدوات", "Alongside the tools")}</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {[{ to: "/templates", Ic: FileText, a: "مكتبة القوالب", e: "Template library", da: "قوالب بشعار شركتك، تعدّلها وتصدّرها Excel أو PowerPoint أو PDF.", de: "Templates with your logo. Edit, then export to Excel, PowerPoint or PDF." },
                  { to: "/sop", Ic: ListChecks, a: "بناء إجراء (SOP)", e: "SOP builder", da: "خطوات ومسؤول وتوقيت ونقطة تحقق مع تصدير جاهز.", de: "Steps, owner, timing and checks with ready export." },
                  { to: "/guide", Ic: BookOpen, a: "دليل الاستخدام", e: "Usage guide", da: "شرح الأدوات والقوالب والإجراءات، ويُحفظ PDF.", de: "How to use the tools, templates and SOP builder. Save as PDF." }].map((r) => (
                  <Link key={r.to} to={r.to as never} className="rounded-2xl border border-foreground/10 bg-card p-4 transition hover:border-accent"><r.Ic className="size-5 text-accent-ink" /><span className="mt-3 block font-extrabold">{ar ? r.a : r.e}</span><span className="mt-1 block text-sm leading-6 text-foreground/75">{ar ? r.da : r.de}</span></Link>))}
              </div>
            </section>)}

          {rest.length > 0 && (
            <details className="rounded-2xl border border-foreground/10 p-4">
              <summary className="cursor-pointer text-sm font-extrabold">{t("بقية المكتبة", "Rest of the library")} <span className="font-bold text-foreground/70">({rest.length})</span> <span className="font-medium text-foreground/70">{t("تُفتح أداةً أداةً بعد بنائها واختبارها", "opened one by one after each is built and tested")}</span></summary>
              <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
                {rest.map((x) => { const s = stateTxt[effectiveState(cfg, x)]; return (
                  <li key={x.id} className="flex items-start justify-between gap-3 border-b border-foreground/10 py-2.5">
                    <div className="min-w-0"><div className="text-sm font-bold">{ar ? x.ar : x.en}</div><div className="line-clamp-1 text-xs leading-6 text-foreground/75">{ar ? x.descAr : x.descEn}</div></div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-foreground/30 px-2 py-0.5 text-[11px] font-bold"><s.Icon className="size-3" />{ar ? s.ar : s.en}</span>
                  </li>); })}
              </ul>
            </details>)}

          {builtin.length > 0 && cat === "all" && !q.trim() && (
            <div className="rounded-2xl border border-foreground/10 p-4">
              <p className="text-sm font-bold">{t("أدوات المنصة الحالية (تحتاج حسابًا وصلاحية)", "Existing platform tools (need an account and access)")}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {builtin.map((b) => <Link key={b.id} to="/tools" search={{ t: b.id } as never} className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-3.5 py-2 text-sm font-bold hover:border-accent"><b.icon className="size-4 text-accent-ink" />{ar ? b.ar : b.en}</Link>)}
              </div>
            </div>)}
        </div>
      </div>
    </div>
  );
}
