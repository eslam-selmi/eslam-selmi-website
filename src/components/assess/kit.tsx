import { useId, type ReactNode } from "react";
import { Check } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** Small shared pieces for the self-assessment tools (burnout, Big Five, DISC). Flat, no glows or shadows. */
export const useT = () => { const { lang } = useI18n(); const ar = lang === "ar"; return { ar, t: (a: string, e: string) => (ar ? a : e), dir: ar ? ("rtl" as const) : ("ltr" as const) }; };

export const NAVY_BG = "linear-gradient(135deg, oklch(0.24 0.07 252) 0%, oklch(0.15 0.05 252) 100%)";
export const TONE = {
  good: { fg: "oklch(0.62 0.12 185)", bg: "oklch(0.72 0.12 185 / 0.14)", ar: "جيد", en: "Good" },
  watch: { fg: "oklch(0.7 0.14 75)", bg: "oklch(0.78 0.14 78 / 0.16)", ar: "يستحق الانتباه", en: "Needs attention" },
  alert: { fg: "oklch(0.62 0.19 28)", bg: "oklch(0.65 0.18 28 / 0.14)", ar: "يحتاج إجراءً", en: "Needs action" },
} as const;
export type ToneId = keyof typeof TONE;

export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div className="print:hidden" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="flex items-center justify-between text-xs font-bold text-foreground/65"><span>{label}</span><span dir="ltr">{Math.round(value)}%</span></div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${value}%`, background: "linear-gradient(90deg, oklch(0.72 0.12 195), oklch(0.62 0.13 215))" }} /></div>
    </div>
  );
}

type O = { v: number | string; ar: string; en: string };
/** One question with tappable options. Horizontal segments on wide screens, a vertical list on phones. */
export function Question({ n, text, opts, value, onPick, compact }: { n?: number; text: string; opts: O[]; value: number | string | undefined; onPick: (v: any) => void; compact?: boolean }) {
  const { ar, dir } = useT();
  const id = useId();
  const cols = opts.length === 5 ? "sm:grid-cols-5" : opts.length === 4 ? "sm:grid-cols-4" : opts.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  const done = value !== undefined;
  return (
    <fieldset className="rounded-2xl border border-foreground/10 bg-card p-4 sm:p-5 transition-colors" style={done ? { borderColor: "oklch(0.72 0.12 195 / 0.45)" } : undefined}>
      <legend className="sr-only">{text}</legend>
      <p id={id} className="flex gap-3 text-[15px] font-bold leading-7 sm:text-base">
        {n !== undefined && <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-xs" style={{ background: done ? "oklch(0.72 0.12 195)" : "oklch(0.5 0.02 250 / 0.12)", color: done ? "oklch(0.16 0.04 252)" : undefined }}>{done ? <Check className="size-3.5" aria-hidden="true" /> : n}</span>}
        <span>{text}</span>
      </p>
      <div role="radiogroup" aria-labelledby={id} dir={dir} className={`mt-3 grid grid-cols-1 gap-2 ${cols}`}>
        {opts.map((o) => {
          const on = value === o.v;
          return (
            <button key={String(o.v)} type="button" role="radio" aria-checked={on} onClick={() => onPick(o.v)}
              className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold leading-6 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${compact ? "" : ""} ${on ? "border-transparent text-[oklch(0.16_0.04_252)]" : "border-foreground/15 bg-background hover:border-accent/60"}`}
              style={on ? { background: "oklch(0.78 0.11 195)" } : undefined}>
              {ar ? o.ar : o.en}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Check2({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="checkbox" aria-checked={on} onClick={() => onChange(!on)}
      className={`flex min-h-11 w-full items-center gap-3 rounded-xl border px-3 py-2 text-start text-sm font-semibold leading-6 transition-colors ${on ? "border-transparent text-[oklch(0.16_0.04_252)]" : "border-foreground/15 bg-background hover:border-accent/60"}`}
      style={on ? { background: "oklch(0.78 0.11 195)" } : undefined}>
      <span className={`grid size-5 shrink-0 place-items-center rounded-md border ${on ? "border-[oklch(0.16_0.04_252)]" : "border-foreground/30"}`}>{on && <Check className="size-3.5" aria-hidden="true" />}</span>
      <span>{label}</span>
    </button>
  );
}

/** Half-circle gauge, 0-100, with optional marks (e.g. 50 and 75). */
export function Gauge({ value, label, sub, color, marks = [] }: { value: number | null; label: string; sub?: string; color: string; marks?: number[] }) {
  const R = 70, C = Math.PI * R;
  const v = value === null ? 0 : Math.max(0, Math.min(100, value));
  const pt = (p: number, r: number) => { const a = Math.PI * (1 - p / 100); return [90 + r * Math.cos(a), 90 - r * Math.sin(a)] as const; };
  return (
    <figure className="m-0 text-center" aria-label={`${label}: ${value === null ? "-" : Math.round(v)}`}>
      <svg viewBox="0 0 180 106" className="mx-auto w-full max-w-[220px]" role="img" aria-hidden="true">
        <path d={`M ${90 - R} 90 A ${R} ${R} 0 0 1 ${90 + R} 90`} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="13" strokeLinecap="round" />
        {value !== null && <path d={`M ${90 - R} 90 A ${R} ${R} 0 0 1 ${90 + R} 90`} fill="none" stroke={color} strokeWidth="13" strokeLinecap="round" strokeDasharray={`${(C * v) / 100} ${C}`} style={{ transition: "stroke-dasharray 0.8s ease" }} />}
        {marks.map((m) => { const [x1, y1] = pt(m, R - 11), [x2, y2] = pt(m, R + 11); return <line key={m} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" />; })}
        <text x="90" y="82" textAnchor="middle" fontSize="30" fontWeight="800" fill="currentColor">{value === null ? "-" : Math.round(v)}</text>
      </svg>
      <figcaption className="-mt-1 text-sm font-extrabold">{label}</figcaption>
      {sub && <p className="text-xs font-semibold text-foreground/60">{sub}</p>}
    </figure>
  );
}

/** Horizontal meter with threshold marks. */
export function Meter({ value, color, marks = [50, 75], max = 100 }: { value: number | null; color: string; marks?: number[]; max?: number }) {
  const pct = value === null ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="relative h-3 rounded-full bg-foreground/10" dir="ltr" role="img" aria-label={value === null ? "-" : String(Math.round(value))}>
      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: color }} />
      {marks.map((m) => <span key={m} className="absolute top-[-3px] h-[18px] w-px bg-foreground/45" style={{ left: `${(m / max) * 100}%` }} />)}
    </div>
  );
}

export function Panel({ title, kicker, children, className = "" }: { title?: string; kicker?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-foreground/10 bg-card p-5 sm:p-7 ${className}`}>
      {kicker && <p className="text-xs font-extrabold uppercase tracking-wide text-accent-ink">{kicker}</p>}
      {title && <h3 className="mt-1 text-xl font-extrabold leading-8 sm:text-2xl">{title}</h3>}
      <div className={title ? "mt-4" : ""}>{children}</div>
    </section>
  );
}

export function Notice({ tone, title, children }: { tone: ToneId; title?: string; children: ReactNode }) {
  const T = TONE[tone];
  return (
    <div role="note" className="rounded-2xl border p-4 text-sm leading-7" style={{ borderColor: T.fg, background: T.bg }}>
      {title && <p className="font-extrabold">{title}</p>}
      <div className={title ? "mt-1" : ""}>{children}</div>
    </div>
  );
}

export const copyText = async (text: string): Promise<boolean> => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };
