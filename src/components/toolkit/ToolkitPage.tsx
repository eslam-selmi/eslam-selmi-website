import { Suspense, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Search, Lock, Wrench, BarChart3, Target, GraduationCap } from "lucide-react";
import { Nav, Footer, WhatsAppFloat, AskSelmiFloat, CalendlyDialog } from "@/components/home";
import { useI18n } from "@/lib/i18n";
import { useSiteContent } from "@/lib/site-content";
import { TOOL_CATS, type ToolCat } from "@/lib/toolkit/registry";
import { publicTools, settingOf, useToolkitConfig, DEFAULT_TOOLKIT } from "@/lib/toolkit/config";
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
  const list = useMemo(() => publicTools(cfg).filter((x) => (cat === "all" || x.cat === cat) && (!q.trim() || `${x.ar} ${x.en} ${x.descAr} ${x.descEn}`.toLowerCase().includes(q.trim().toLowerCase()))), [cfg, cat, q]);
  const active = toolId ? publicTools(cfg).find((x) => x.id === toolId) : undefined;
  const Active = active ? IMPLEMENTED[active.id] : undefined;
  const Back = ar ? ArrowRight : ArrowLeft;
  const builtin = BUILTIN.filter((b) => isVisible(b.flag));
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-accent/25" dir={dir}>
      <div className="print:hidden"><Nav /></div>
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-28 pb-20 print:pt-0">
        {Active && active ? (
          <section>
            <Link to="/toolkit" className="print:hidden inline-flex items-center gap-1.5 text-sm font-bold text-foreground/70 hover:text-foreground"><Back className="size-4" />{t("كل الأدوات", "All tools")}</Link>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">{ar ? active.ar : active.en}</h1>
            <p className="mt-2 max-w-2xl text-foreground/70">{ar ? active.descAr : active.descEn}</p>
            {settingOf(cfg, active.id).access === "paid" && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-3 py-1 text-xs font-bold"><Lock className="size-3.5" />{t("أداة مدفوعة: التسعير والوصول لم يُفعَّلا بعد", "Paid tool: pricing and access are not enabled yet")}</p>}
            <div className="mt-8"><Suspense fallback={<p className="text-sm text-foreground/60">{t("جارٍ التحميل…", "Loading…")}</p>}><Active /></Suspense></div>
          </section>
        ) : (
          <>
            <header className="max-w-3xl">
              <p className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wide text-accent-ink"><Wrench className="size-4" />{t("الأدوات", "Tools")}</p>
              <h1 className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight">{t("أدوات عملية للأداء والتدريب والتطوير", "Practical tools for performance, training and development")}</h1>
              <p className="mt-4 text-foreground/70 leading-8">{t("أدوات تعمل مباشرة في المتصفح. ما تكتبه لا يُحفظ ولا يُرسل إلا حيث تُذكر ذلك الأداة صراحة.", "Tools that run right in your browser. What you type is not saved or sent unless a tool says so.")}</p>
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
              {list.length === 0 ? <p className="mt-8 text-foreground/60">{t("لا توجد أدوات مطابقة الآن. تُضاف الأدوات تباعًا بعد اختبار كل أداة.", "No matching tools yet. Tools are added one by one after each is tested.")}</p> : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((x) => (
                    <Link key={x.id} to="/toolkit" search={{ tool: x.id }} className="rounded-2xl border border-foreground/10 bg-card p-5 transition hover:-translate-y-0.5 hover:border-accent/50">
                      <div className="flex items-center justify-between text-xs font-bold text-foreground/55"><span>{(() => { const c = TOOL_CATS.find((k) => k.id === x.cat); return c ? (ar ? c.ar : c.en) : ""; })()}</span>
                        {settingOf(cfg, x.id).access === "paid" && <span className="inline-flex items-center gap-1 text-gold"><Lock className="size-3" />{t("مدفوعة", "Paid")}</span>}</div>
                      <h3 className="mt-2 font-extrabold">{ar ? x.ar : x.en}</h3>
                      <p className="mt-1.5 text-sm leading-7 text-foreground/70">{ar ? x.descAr : x.descEn}</p>
                    </Link>
                  ))}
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
