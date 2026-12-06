import { ReactNode, createContext, useContext } from "react";
import { COPYRIGHT_YEAR, withCopyrightYear } from "@/lib/copyright";
import { ArrowLeft, Check, RotateCcw } from "lucide-react";

/** Internal navigation inside the learning-games section (no site Nav edits). */
export const NavCtx = createContext<(p: string) => void>(() => {});
export const useGo = () => useContext(NavCtx);

export function A({ to, className, children, ...rest }: { to: string; className?: string; children: ReactNode } & Record<string, unknown>) {
  const go = useGo();
  return (
    <a href="/games" className={className} onClick={(e) => { e.preventDefault(); go(to); window.scrollTo({ top: 0 }); }} {...rest}>
      {children}
    </a>
  );
}

export function Nav({ dark = true }: { dark?: boolean }) {
  return (
    <header className={`fixed inset-x-0 top-0 z-40 ${dark ? "text-white" : "text-[var(--foreground)]"}`}>
      <div className={`mx-auto mt-3 flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5 ${dark ? "glass" : "glass-l"}`} style={{ width: "calc(100% - 1.5rem)" }}>
        <A to="" className="flex items-center gap-2 font-bold"><span className="grid size-8 place-items-center rounded-lg bg-accent text-[var(--navy-deep)] text-sm font-extrabold">S</span><span>إسلام سلمي</span></A>
        <nav className="hidden gap-6 text-sm font-semibold sm:flex opacity-90">
          <A to="guide">الدليل</A><A to="g/market">سوق المعلومات</A><A to="g/points">اقتصاد النقاط</A><A to="g/project">الأسبوع الأخير</A><A to="g/choice">مفترق الطرق</A><A to="plan">خطة 30 يوما</A>
        </nav>
        <A to="guide" className="btn btn-accent !py-1.5 !px-4 text-sm">الدليل</A>
      </div>
    </header>
  );
}
export function Footer() {
  return <footer className="dark-sec border-t border-white/10 py-10 text-center text-sm text-white/60">© {COPYRIGHT_YEAR} إسلام سلمي · التدريب والتطوير · معاينة غير منشورة</footer>;
}

/** The 4-step play loop from the guide: goal, decision, result, adjustment */
export function Loop({ active = -1, dark = true }: { active?: number; dark?: boolean }) {
  const steps = [["هدف", "ما المطلوب الآن؟"], ["قرار", "يختار اللاعب"], ["نتيجة", "تغذية راجعة فورية"], ["تعديل", "يتعلم ويحاول مجددا"]];
  return (
    <div className="grid grid-cols-4 gap-2 text-center">
      {steps.map((s, i) => (
        <div key={i} className={`rounded-xl px-2 py-3 text-xs transition-all duration-300 ${i === active ? "bg-accent text-[var(--navy-deep)] scale-105" : dark ? "glass" : "glass-l"}`}>
          <div className="text-sm font-extrabold">{s[0]}</div><div className="mt-0.5 hidden opacity-80 sm:block">{s[1]}</div>
        </div>
      ))}
    </div>
  );
}

export function Meter({ label, value, max = 10, tone = "accent", hint }: { label: string; value: number; max?: number; tone?: string; hint?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const col = pct < 30 ? "var(--color-bad)" : pct < 55 ? "var(--color-warn)" : "var(--accent)";
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm"><span className="font-bold">{label}</span><span className="tabular-nums opacity-80">{Math.round(value * 10) / 10}/{max}</span></div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full transition-all duration-700" style={{ width: pct + "%", background: tone === "accent" ? col : tone }} /></div>
      {hint && <div className="mt-1 text-xs opacity-60">{hint}</div>}
    </div>
  );
}

/** Game page chrome: landing-style hero, rules card, what-you-will-learn */
export function GameShell({ n, title, tag, goal, rules, guideRefs, children, onRestart, compact }: { compact?: boolean; n: string; title: string; tag: string; goal: string; rules: string[]; guideRefs: string[]; children: ReactNode; onRestart?: () => void }) {
  return (
    <div className="dark-sec min-h-screen">
      <Nav />
      <section className="relative overflow-hidden grain">
        <div className="absolute inset-0" style={{ background: "radial-gradient(60% 50% at 80% 0%, color-mix(in oklab, var(--accent) 16%, transparent), transparent 70%)" }} />
        <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-32" style={compact ? { paddingTop: "7rem", paddingBottom: "1.5rem" } : undefined}>
          <A to="" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white/60 hover:text-white"><ArrowLeft className="size-4 rotate-180" />كل الألعاب</A>
          <div className="flex flex-wrap items-center gap-3 text-sm"><span className="rounded-full bg-accent px-3 py-1 font-bold text-[var(--navy-deep)]">اللعبة {n}</span><span className="text-white/60">{tag}</span></div>
          <h1 className="display mt-4 text-4xl sm:text-6xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/75"><b className="text-accent">هدف التعلم:</b> {goal}</p>
          <div className={`mt-8 grid gap-3 sm:grid-cols-3 ${compact ? "hidden" : ""}`}>
            {rules.map((r, i) => (<div key={i} className="glass rounded-2xl p-4 text-sm"><span className="display ml-2 text-2xl text-accent">{i + 1}</span>{r}</div>))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-16">{children}</section>
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="glass rounded-2xl p-5 text-sm text-white/70">
          <b className="text-white">ما الذي طبقته هذه اللعبة من الدليل:</b>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">{guideRefs.map((g, i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-accent" />{g}</li>)}</ul>
          <div className="mt-4 flex flex-wrap gap-3">{onRestart && <button className="btn btn-ghost !py-2 text-sm" onClick={onRestart}><RotateCcw className="size-4" />العب من جديد</button>}<A to="guide" className="btn btn-ghost !py-2 text-sm">افتح الدليل</A></div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

export { Debrief } from "./debrief";
export type { Station } from "./debrief";

export function mulberry(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
