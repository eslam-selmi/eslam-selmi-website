import { Suspense, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Search, Lock, Wrench, BarChart3, Target, GraduationCap, Clock, CircleSlash, Sparkles } from "lucide-react";
import { Nav, Footer, WhatsAppFloat, AskSelmiFloat, CalendlyDialog } from "@/components/home";
import { useI18n } from "@/lib/i18n";
import { useSiteContent } from "@/lib/site-content";
import { TOOL_CATS, type ToolCat } from "@/lib/toolkit/registry";
import { hubTools, effectiveState, priceLabel, settingOf, useToolkitConfig, DEFAULT_TOOLKIT } from "@/lib/toolkit/config";
import { HubHome } from "./HubHome";
import { savesOnDevice } from "@/lib/toolkit/storage";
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
            <nav aria-label={t("مسار التنقل", "Breadcrumb")} className="print:hidden flex items-center gap-2 text-sm font-bold text-foreground/70">
              <Link to="/toolkit" className="inline-flex items-center gap-1.5 hover:text-foreground"><Back className="size-4" />{t("كل الأدوات", "All tools")}</Link>
              <span aria-hidden="true">/</span><span className="text-foreground/60">{(() => { const c = TOOL_CATS.find((k) => k.id === active.cat); return c ? (ar ? c.ar : c.en) : ""; })()}</span>
            </nav>
            <header className="mt-4 max-w-3xl">
              <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight">{ar ? active.ar : active.en}</h1>
              <p className="mt-2 text-base leading-8 text-foreground/75">{ar ? active.descAr : active.descEn}</p>
              {settingOf(cfg, active.id).access === "paid" && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-3 py-1 text-xs font-bold"><Lock className="size-3.5" />{t("أداة مدفوعة: التسعير والوصول لم يُفعَّلا بعد", "Paid tool: pricing and access are not enabled yet")}</p>}
            </header>
            {!(savesOnDevice(active.id) && active.id !== "t13") && <p className="print:hidden mt-5 text-sm text-foreground/70" data-testid="storage-line">{active.id === "t13" ? t("هذه الأداة تقرأ بيانات لوحة المتابعة المحفوظة على هذا الجهاز ولا ترسلها. ما تكتبه من أسباب وإجراءات لا يُحفظ.", "This tool reads the tracker data saved on this device and sends nothing. The causes and actions you type are not saved.") : savesOnDevice(active.id) ? null : t("هذه الأداة لا تحفظ إدخالك ولا ترسله: يبقى في الصفحة ويضيع عند إعادة التحميل.", "This tool does not save or send your entries: they stay on the page and are lost when you reload.")}</p>}
            <div className="tool-ws mt-3 rounded-3xl border border-foreground/10 bg-card p-4 shadow-sm sm:p-8 print:border-0 print:p-0 print:shadow-none"><Suspense fallback={<p className="text-sm text-foreground/60">{t("جارٍ التحميل…", "Loading…")}</p>}><Active /></Suspense></div>
          </section>
        ) : (
          <HubHome cfg={cfg} ar={ar} builtin={builtin.map((x) => ({ id: x.id, ar: x.ar, en: x.en, icon: x.icon }))} />
        )}
      </main>
      <div className="print:hidden"><Footer /><WhatsAppFloat /><AskSelmiFloat /><CalendlyDialog /></div>
    </div>
  );
}
