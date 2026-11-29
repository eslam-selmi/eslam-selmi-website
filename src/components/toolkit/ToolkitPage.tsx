import { Suspense, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Search, Lock, Wrench, BarChart3, Target, GraduationCap, Clock, CircleSlash, Sparkles } from "lucide-react";
import { Nav, Footer, WhatsAppFloat, AskSelmiFloat, CalendlyDialog } from "@/components/home";
import { useI18n } from "@/lib/i18n";
import { useSiteContent } from "@/lib/site-content";
import { TOOL_CATS, type ToolCat } from "@/lib/toolkit/registry";
import { hubTools, effectiveState, priceLabel, settingOf, useToolkitConfig, DEFAULT_TOOLKIT } from "@/lib/toolkit/config";
import { IMPLEMENTED } from "./implemented";

const BUILTIN = [
  { id: "tna", flag: "nav.tna_tool", icon: BarChart3, ar: "تحليل الاحتياجات التدريبية", en: "Training Needs Analysis", dAr: "أدخل الكفاءات والموظفين والتقييمات، وتظهر الفجوات والأولويات وخطة التدريب.", dEn: "Enter competencies, staff and ratings to get gaps, priorities and a training plan." },
  { id: "perf", flag: "nav.perf_tool", icon: Target, ar: "قياس الأداء قبل التدريب", en: "Pre-training performance", dAr: "الأداء الفعلي مقابل المعايير، والفجوة وقوة الدليل قبل اختيار تدريب.", dEn: "Actual performance against standards, the gap and evidence strength before choosing training." },
  { id: "exam", flag: "nav.exam_tool", icon: GraduationCap, ar: "محاكي رخصة المدرب المهني", en: "Trainer license practice", dAr: "تدريب بالوقت على أسئلة أصلية مع تحليل نقاط الضعف. ليست أسئلة الامتحان الفعلي.", dEn: "Timed practice on original questions with weakness analysis. Not the actual exam." },
] as const;

export function ToolkitPage({ toolId }: { toolId?: string }) {
  const { lang, dir } = useI18n();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const { isVisible } = useSiteContent();
  const { data } = useToolkitConfig();
  const cfg = data ?? DEFAULT_TOOLKIT;
  const [cat, setCat] = useState<ToolCat | "all">("all");
  const [q, setQ] = useState("");
  const list = useMemo(() => hubTools(cfg).filter((x) => (cat === "all" || x.cat === cat) && (!q.trim() || `${x.ar} ${x.en} ${x.descAr} ${x.descEn}`.toLowerCase().includes(q.trim().toLowerCase()))), [cfg, cat, q]);
  const active = toolId ? hubTools(cfg).find((x) => x.id === toolId) : undefined;
  const activeState = active ? effectiveState(cfg, active) : undefined;
  const Active = active && activeState === "open" ? IMPLEMENTED[active.id] : undefined;
  const openCount = hubTools(cfg).filter((x) => effectiveState(cfg, x) === "open").length;
  const stateMeta = {
    open: { ar: "متاحة", en: "Open", cls: "bg-accent/15 text-accent-ink border-accent/40", Icon: Sparkles },
    closed: { ar: "مغلقة حاليًا", en: "Closed for now", cls: "bg-foreground/5 text-foreground/70 border-foreground/20", Icon: CircleSlash },
    coming_soon: { ar: "قريبًا", en: "Coming soon", cls: "bg-gold/10 text-foreground/80 border-gold/40", Icon: Clock },
  } as const;
  const Back = ar ? ArrowRight : ArrowLeft;
  const builtin = BUILTIN.filter((b) => isVisible(b.flag));
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-accent/25" dir={dir}>
      <div className="print:hidden"><Nav /></div>
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-28 pb-20 print:pt-0">
        {active && !Active ? (
          <section>
            <Link to="/toolkit" className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground/70 hover:text-foreground"><Back className="size-4" />{t("كل الأدوات", "All tools")}</Link>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">{ar ? active.ar : active.en}</h1>
            <p className="mt-2 max-w-2xl text-foreground/70">{ar ? active.descAr : active.descEn}</p>
            <p role="status" className="mt-6 rounded-2xl border border-foreground/10 bg-card p-5 font-bold">{activeState === "closed" ? t("هذه الأداة مغلقة حاليًا.", "This tool is closed for now.") : t("هذه الأداة قادمة قريبًا ولم تُفتح بعد.", "This tool is coming soon and is not open yet.")}</p>
          </section>
        ) : Active && active ? (
          <section>
            <Link to="/toolkit" className="print:hidden inline-flex items-center gap-1.5 text-sm font-bold text-foreground/70 hover:text-foreground"><Back className="size-4" />{t("كل الأدوات", "All tools")}</Link>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">{ar ? active.ar : active.en}</h1>
            <p className="mt-2 max-w-2xl text-foreground/70">{ar ? active.descAr : active.descEn}</p>
            {settingOf(cfg, active.id).access === "paid" && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-3 py-1 text-xs font-bold"><Lock className="size-3.5" />{t("أداة مدفوعة: التسعير والوصول لم يُفعَّلا بعد", "Paid tool: pricing and access are not enabled yet")}</p>}
            <div className="mt-8"><Suspense fallback={<p className="text-sm text-foreground/60">{t("جارٍ التحميل…", "Loading…")}</p>}><Active /></Suspense></div>
          </section>
        ) : (
          <>
            <header className="relative overflow-hidden rounded-3xl border border-foreground/10 bg-card px-6 py-10 sm:px-10 sm:py-14">
              <div aria-hidden className="pointer-events-none absolute -top-24 end-[-4rem] size-72 rounded-full bg-accent/15 blur-3xl" />
              <p className="relative inline-flex items-center gap-2 text-xs font-extrabold tracking-wide text-accent-ink"><Wrench className="size-4" />{t("الأدوات", "Tools")}</p>
              <h1 className="relative mt-3 max-w-3xl text-4xl sm:text-5xl font-extrabold tracking-tight">{t("أدوات عملية للأداء والتدريب والتطوير", "Practical tools for performance, training and development")}</h1>
              <p className="relative mt-4 max-w-2xl text-foreground/70 leading-8">{t("كل أداة تُنتج نتيجة تستخدمها فعلًا: قرار أو خطة أو تقرير. ما تكتبه لا يُحفظ ولا يُرسل إلا حيث تُذكر الأداة ذلك صراحة.", "Each tool produces something you can use: a decision, a plan or a report. What you type is not saved or sent unless a tool says so.")}</p>
              <dl className="relative mt-8 flex gap-8 text-sm">
                <div><dt className="text-foreground/60">{t("متاحة الآن", "Open now")}</dt><dd className="text-3xl font-extrabold tabular-nums">{openCount}</dd></div>
                <div><dt className="text-foreground/60">{t("إجمالي الأدوات", "Total tools")}</dt><dd className="text-3xl font-extrabold tabular-nums">{hubTools(cfg).length}</dd></div>
              </dl>
            </header>
            {builtin.length > 0 && (
              <section className="mt-10" aria-label={t("أدوات المنصة", "Platform tools")}>
                <h2 className="text-lg font-extrabold">{t("أدوات المنصة التفاعلية", "Interactive platform tools")}</h2>
                <p className="text-sm text-foreground/60 mt-1">{t("تحتاج حسابًا وصلاحية وصول.", "These need an account and access.")}</p>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {builtin.map((b) => (
                    <Link key={b.id} to="/tools" search={{ t: b.id } as never} className="group rounded-2xl border border-foreground/10 bg-card p-5 transition hover:-translate-y-0.5 hover:border-accent/50">
                      <b.icon className="size-6 text-accent" />
                      <h3 className="mt-3 font-extrabold">{ar ? b.ar : b.en}</h3>
                      <p className="mt-1.5 text-sm leading-7 text-foreground/70">{ar ? b.dAr : b.dEn}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <section className="mt-12" aria-label={t("مكتبة الأدوات", "Tools library")}>
              <div className="flex flex-wrap items-center gap-2">
                {([{ id: "all", ar: "الكل", en: "All" }, ...TOOL_CATS] as { id: ToolCat | "all"; ar: string; en: string }[]).map((c) => (
                  <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className={`rounded-full border px-3.5 py-1.5 text-[13px] font-bold transition ${cat === c.id ? "border-accent bg-accent/15" : "border-foreground/15 text-foreground/70 hover:bg-foreground/5"}`}>{ar ? c.ar : c.en}</button>
                ))}
                <label className="ms-auto relative">
                  <Search className="absolute top-1/2 -translate-y-1/2 start-3 size-4 text-foreground/50" />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("ابحث عن أداة", "Search tools")} aria-label={t("ابحث عن أداة", "Search tools")} className="rounded-full border border-foreground/15 bg-transparent ps-9 pe-4 py-2 text-sm outline-none focus:border-accent" />
                </label>
              </div>
              {list.length === 0 ? <p className="mt-8 text-foreground/60">{t("لا توجد أدوات مطابقة لبحثك.", "No tools match your search.")}</p> : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((x) => {
                    const st = effectiveState(cfg, x); const m = stateMeta[st]; const pr = priceLabel(settingOf(cfg, x.id));
                    const catName = (() => { const c = TOOL_CATS.find((k) => k.id === x.cat); return c ? (ar ? c.ar : c.en) : ""; })();
                    const inner = (
                      <>
                        <div className="flex items-center justify-between gap-2 text-xs font-bold text-foreground/55"><span>{catName}</span>
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${m.cls}`}><m.Icon className="size-3" />{ar ? m.ar : m.en}</span></div>
                        <h3 className="mt-3 font-extrabold leading-snug">{ar ? x.ar : x.en}</h3>
                        <p className="mt-1.5 text-sm leading-7 text-foreground/70">{ar ? x.descAr : x.descEn}</p>
                        <p className="mt-3 text-xs font-bold text-foreground/55">{pr.kind === "free" ? (st === "open" ? t("مجانية", "Free") : null) : pr.kind === "priced" ? <span className="inline-flex items-center gap-1 text-gold"><Lock className="size-3" />{pr.text}</span> : <span className="inline-flex items-center gap-1 text-gold"><Lock className="size-3" />{t("مدفوعة، السعر غير محدد بعد", "Paid, price not set yet")}</span>}</p>
                      </>
                    );
                    return st === "open"
                      ? <Link key={x.id} to="/toolkit" search={{ tool: x.id }} className="rounded-2xl border border-foreground/10 bg-card p-5 transition hover:-translate-y-0.5 hover:border-accent/50">{inner}</Link>
                      : <div key={x.id} className="rounded-2xl border border-dashed border-foreground/15 bg-card/60 p-5 opacity-80">{inner}</div>;
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>
      <div className="print:hidden"><Footer /><WhatsAppFloat /><AskSelmiFloat /><CalendlyDialog /></div>
    </div>
  );
}
