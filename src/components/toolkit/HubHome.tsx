import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Search, Lock, BarChart3, Target, GraduationCap, Clock, CircleSlash, Stethoscope, Gauge, Coins, PencilRuler, TrendingUp, Users, Briefcase } from "lucide-react";
import { TOOL_CATS, type ToolCat, type ToolDef } from "@/lib/toolkit/registry";
import { effectiveState, hubTools, priceLabel, settingOf, type ToolkitConfig, type ToolState } from "@/lib/toolkit/config";
import { computeRoi, EMPTY_ROI } from "@/lib/toolkit/roi";

const CAT_ICON: Record<ToolCat, typeof Stethoscope> = { diag: Stethoscope, kpi: Gauge, impact: Coins, design: PencilRuler, grow: TrendingUp, hr: Users, biz: Briefcase };
/** The task each category answers, shown as the outcome navigation. */
const OUTCOME: Record<ToolCat, { ar: string; en: string }> = {
  diag: { ar: "أحدد المشكلة", en: "Find the problem" },
  kpi: { ar: "أضع مؤشرًا", en: "Set a measure" },
  impact: { ar: "أثبت الأثر", en: "Prove the impact" },
  design: { ar: "أصمّم تدريبًا", en: "Design training" },
  grow: { ar: "أطوّر شخصًا", en: "Develop someone" },
  hr: { ar: "أقيس فريقًا", en: "Measure a team" },
  biz: { ar: "أدير نشاطًا", en: "Run a business" },
};

const roi = computeRoi({ ...EMPTY_ROI, participants: "25", costs: { ...EMPTY_ROI.costs, delivery: "60000", materials: "28000" }, benefits: "230000", isolation: "100" }).result;

function Preview({ id, ar }: { id: string; ar: boolean }) {
  const t = (a: string, e: string) => (ar ? a : e);
  const row = "flex items-baseline justify-between gap-3 border-b border-white/10 py-1.5 last:border-0";
  if (id === "t14") return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 rounded-lg bg-white/5 px-3 py-2"><div className="text-xs text-white/70">{t("نسبة المنفعة إلى التكلفة", "Benefit-cost ratio")}</div><div className="text-3xl font-extrabold tabular-nums text-teal-300" dir="ltr">{roi.bcr?.toFixed(2)}</div></div>
      <div className="flex items-center justify-between gap-3 rounded-lg bg-white/5 px-3 py-2"><div className="text-xs text-white/70">{t("العائد على الاستثمار", "ROI")}</div><div className="text-3xl font-extrabold tabular-nums text-teal-300" dir="ltr">{roi.roiPct?.toFixed(2)}%</div></div>
      <p className="text-xs text-white/70">{t("مثال منشور من معهد ROI: تكلفة 88,000 ومنافع 230,000 بنفس العملة.", "Published ROI Institute example: cost 88,000 and benefits 230,000 in the same currency.")}</p>
    </div>
  );
  if (id === "t15") return (
    <ol className="space-y-1.5 text-sm">
      {[[1, t("التفاعل", "Reaction"), "0"], [2, t("التعلم", "Learning"), "0"], [3, t("السلوك", "Behavior"), "60"], [4, t("النتائج", "Results"), "120"]].map(([n, l, d]) => (
        <li key={String(n)} className="flex items-center justify-between gap-3 rounded-lg bg-white/5 px-3 py-1.5"><span className="font-bold">{n}. {l}</span><span className="tabular-nums text-teal-300 font-extrabold" dir="ltr">{d} {t("يوم", "d")}</span></li>))}
      <p className="text-xs text-white/70 pt-1">{t("مثال: متى يُقاس كل مستوى بعد انتهاء التدريب.", "Example: when each level is measured after training ends.")}</p>
    </ol>
  );
  if (id === "t7") return (
    <dl className="text-sm">
      <div className={row}><dt className="text-white/70">{t("المؤشر", "Indicator")}</dt><dd className="font-bold text-end">{t("نسبة تطبيق التدريب بعد ٩٠ يومًا", "Training application rate after 90 days")}</dd></div>
      <div className={row}><dt className="text-white/70">{t("المعادلة", "Formula")}</dt><dd className="text-end">{t("المتدربون الذين طبقوا ÷ إجمالي المتدربين", "Applied ÷ all trainees")}</dd></div>
      <div className={row}><dt className="text-white/70">{t("من", "From")}</dt><dd className="font-bold tabular-nums" dir="ltr">40%</dd></div>
      <div className={row}><dt className="text-white/70">{t("إلى", "To")}</dt><dd className="font-bold tabular-nums text-teal-300" dir="ltr">70%</dd></div>
      <div className={row}><dt className="text-white/70">{t("المصدر", "Source")}</dt><dd className="text-end">{t("استبيان المدير بعد ٩٠ يومًا", "Manager survey at 90 days")}</dd></div>
    </dl>
  );
  if (id === "t1") return (
    <div className="text-sm space-y-2">
      <p className="rounded-lg bg-white/5 p-3 text-lg font-extrabold leading-snug">{t("غالبًا ليست مشكلة تدريب، لكن فجوة المهارة غير مؤكدة", "Probably not a training problem, but the skill gap is unconfirmed")}</p>
      <p className="text-white/80">{t("نتيجة مؤقتة: بعض الإجابات كانت «غير متأكد». تظهر لكل سبب محتمل خطوة تالية.", "Provisional: some answers were not sure. Each likely cause comes with a next step.")}</p>
    </div>
  );
  return null;
}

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
  return (
    <>
      <header className="rounded-3xl bg-[#0c2a4d] px-4 py-4 sm:px-10 sm:py-9 text-white">
        <h1 className="text-xl sm:text-4xl font-extrabold tracking-tight">{t("ابدأ من النتيجة التي تريدها", "Start from the result you need")}</h1>
        <p className="mt-1 max-w-2xl text-white/80 text-sm sm:text-base leading-7 hidden sm:block">{t("أدوات تعطيك قرارًا أو مؤشرًا أو حسابًا جاهزًا. ما تكتبه لا يُحفظ ولا يُرسل إلا حيث تذكر الأداة ذلك.", "Tools that give you a decision, a measure or a ready calculation. What you type is not saved or sent unless a tool says so.")}</p>
        <div className="mt-3 sm:mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>button]:shrink-0 [&>button]:whitespace-nowrap" role="group" aria-label={t("التصنيف حسب الهدف", "Browse by goal")}>
          <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")} className={`rounded-full border px-3.5 py-1.5 text-[13px] font-bold ${cat === "all" ? "border-accent bg-accent text-accent-foreground" : "border-white/30 text-white hover:bg-white/10"}`}>{t("كل الأهداف", "All goals")}</button>
          {TOOL_CATS.map((c) => { const Ic = CAT_ICON[c.id]; const n = open.filter((x) => x.cat === c.id).length; return (
            <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-bold ${cat === c.id ? "border-accent bg-accent text-accent-foreground" : "border-white/30 text-white hover:bg-white/10"}`}>
              <Ic className="size-3.5" />{ar ? OUTCOME[c.id].ar : OUTCOME[c.id].en}{n > 0 && <span className="rounded-full bg-white/20 px-1.5 text-[11px] tabular-nums">{n}</span>}
            </button>); })}
        </div>
        <label className="relative mt-3 sm:mt-4 block max-w-sm">
          <Search className="absolute top-1/2 -translate-y-1/2 start-3 size-4 text-white/70" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("ابحث في الأدوات الـ٤٢", "Search the 42 tools")} aria-label={t("ابحث عن أداة", "Search tools")} className="w-full rounded-full border border-white/30 bg-white/10 ps-9 pe-4 py-2 text-sm text-white placeholder:text-white/60 outline-none focus:border-accent" />
        </label>
      </header>

      <section className="mt-6 sm:mt-8" aria-label={t("أدوات تعمل الآن", "Working now")}>
        <h2 className="text-lg font-extrabold">{t("تعمل الآن", "Working now")} <span className="text-foreground/70 text-sm font-bold">({shownOpen.length})</span></h2>
        {shownOpen.length === 0 ? <p className="mt-3 text-foreground/80">{t("لا توجد أداة مفتوحة في هذا التصنيف بعد. الأدوات القادمة أدناه.", "No open tool in this goal yet. Upcoming tools are below.")}</p> : (
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {shownOpen.map((x) => { const pr = priceLabel(settingOf(cfg, x.id)); return (
              <Link key={x.id} to="/toolkit" search={{ tool: x.id }} className="group flex flex-col overflow-hidden rounded-2xl border border-foreground/15 bg-card transition hover:border-accent">
                <div className="bg-[#0c2a4d] p-4 text-white">
                  <div className="flex items-center justify-between text-xs font-bold text-white/70"><span>{(() => { const c = TOOL_CATS.find((k) => k.id === x.cat); return c ? (ar ? c.ar : c.en) : ""; })()}</span><span>{t("مثال لنتيجة", "Example result")}</span></div>
                  <div className="mt-3"><Preview id={x.id} ar={ar} /></div>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-extrabold leading-snug">{ar ? x.ar : x.en}</h3>
                  <p className="mt-1.5 text-sm leading-7 text-foreground/85">{ar ? x.descAr : x.descEn}</p>
                  <div className="mt-auto pt-3 flex items-center justify-between text-sm font-bold">
                    <span className="inline-flex items-center gap-1 text-accent-ink">{t("افتح الأداة", "Open tool")}<Arrow className="size-4" /></span>
                    <span className="text-xs text-foreground/75">{pr.kind === "free" ? t("مجانية", "Free") : <span className="inline-flex items-center gap-1"><Lock className="size-3" />{pr.kind === "priced" ? pr.text : t("السعر غير محدد", "Price not set")} · {t("الشراء غير متاح بعد", "buying not available yet")}</span>}</span>
                  </div>
                </div>
              </Link>); })}
          </div>
        )}
        {cat === "all" && !q.trim() && (
          <Link to="/templates" className="mt-4 flex flex-col gap-1 rounded-2xl border border-foreground/15 bg-card p-4 transition hover:border-accent">
            <span className="text-base font-extrabold">{t("مكتبة القوالب", "Template library")}</span>
            <span className="text-sm text-foreground/75">{t("قوالب جاهزة بشعار شركتك واسمها، تعدّلها وتصدّرها Excel أو PowerPoint أو PDF.", "Ready templates with your company name and logo. Edit, then export to Excel, PowerPoint or PDF.")}</span>
          </Link>
        )}
        {cat === "all" && !q.trim() && (
          <Link to="/sop" className="mt-3 flex flex-col gap-1 rounded-2xl border border-foreground/15 bg-card p-4 transition hover:border-accent">
            <span className="text-base font-extrabold">{t("بناء إجراء (SOP) للمنضمين الجدد", "SOP builder for new joiners")}</span>
            <span className="text-sm text-foreground/75">{t("خطوات ومسؤول وتوقيت ونقطة تحقق، مع ذكر نماذج المكتبة المرتبطة. تصدير Excel وPowerPoint وPDF.", "Steps, owner, timing and checks, with related library forms named. Export to Excel, PowerPoint and PDF.")}</span>
          </Link>
        )}
        {cat === "all" && !q.trim() && (
          <Link to="/guide" className="mt-3 flex flex-col gap-1 rounded-2xl border border-foreground/15 bg-card p-4 transition hover:border-accent">
            <span className="text-base font-extrabold">{t("دليل الاستخدام", "Usage guide")}</span>
            <span className="text-sm text-foreground/75">{t("شرح الأدوات والقوالب والإجراءات والألعاب، ويُحفظ PDF.", "How to use the tools, templates, SOP builder and games. Save it as PDF.")}</span>
          </Link>
        )}
        {builtin.length > 0 && cat === "all" && !q.trim() && (
          <div className="mt-4 rounded-2xl border border-foreground/15 p-4">
            <p className="text-sm font-bold">{t("أدوات المنصة الحالية (تحتاج حسابًا وصلاحية)", "Existing platform tools (need an account and access)")}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {builtin.map((b) => <Link key={b.id} to="/tools" search={{ t: b.id } as never} className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-3.5 py-2 text-sm font-bold hover:border-accent"><b.icon className="size-4 text-accent-ink" />{ar ? b.ar : b.en}</Link>)}
            </div>
          </div>
        )}
      </section>

      <section className="mt-10" aria-label={t("كل الأدوات", "All tools")}>
        <h2 className="text-lg font-extrabold">{t("بقية المكتبة", "Rest of the library")} <span className="text-foreground/70 text-sm font-bold">({rest.length})</span></h2>
        <p className="mt-1 text-sm text-foreground/80">{t("تُفتح أداةً أداةً بعد بنائها واختبارها.", "Opened one by one after each is built and tested.")}</p>
        <div className="mt-4 space-y-6">
          {TOOL_CATS.map((c) => { const items = rest.filter((x) => x.cat === c.id); if (!items.length) return null; return (
            <div key={c.id}>
              <h3 className="text-sm font-extrabold text-accent-ink">{ar ? c.ar : c.en} <span className="text-foreground/70">· {items.length}</span></h3>
              <ul className="mt-2 grid gap-x-6 sm:grid-cols-2 divide-y sm:divide-y-0 divide-foreground/10">
                {items.map((x) => { const s = stateTxt[effectiveState(cfg, x)]; return (
                  <li key={x.id} className="flex items-start justify-between gap-3 border-b border-foreground/10 py-2.5">
                    <div className="min-w-0"><div className="font-bold text-sm">{ar ? x.ar : x.en}</div><div className="text-xs leading-6 text-foreground/80 line-clamp-2">{ar ? x.descAr : x.descEn}</div></div>
                    <span className="shrink-0 inline-flex items-center gap-1 rounded-full border border-foreground/30 px-2 py-0.5 text-[11px] font-bold"><s.Icon className="size-3" />{ar ? s.ar : s.en}</span>
                  </li>); })}
              </ul>
            </div>); })}
          {rest.length === 0 && <p className="text-foreground/80">{t("لا توجد أدوات مطابقة.", "No matching tools.")}</p>}
        </div>
      </section>
    </>
  );
}
