import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { PlayerRecord, QuizQuestion } from "@/lib/quiz/types";
import { ranking } from "@/lib/quiz/scoring";
import { OPTION_STYLES } from "./ui";

export const LETTERS = ["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح"];
export const STAGE = "bg-[oklch(0.13_0.035_252)] text-white";

export function optionLabels(q: QuizQuestion) {
  return q.type === "tf" ? ["صح", "خطأ"] : q.options;
}

/** seconds left, ticking on a short interval, derived from the session start time */
export function useCountdown(startedAt: number, seconds: number, active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, [active]);
  const elapsed = Math.max(0, now - startedAt);
  const left = Math.max(0, seconds * 1000 - elapsed);
  return { left, frac: left / (seconds * 1000), secs: Math.ceil(left / 1000), done: left <= 0 };
}

export function TimerBar({ frac }: { frac: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full bg-[oklch(0.78_0.12_195)] transition-[width] duration-100 ease-linear" style={{ width: `${frac * 100}%` }} />
    </div>
  );
}

export function Leaderboard({ players, limit = 5, highlight }: { players: PlayerRecord[]; limit?: number; highlight?: string }) {
  const rows = ranking(players).slice(0, limit);
  const top = rows[0]?.score || 1;
  return (
    <ol className="space-y-2">
      {rows.map((r) => (
        <motion.li
          key={r.p.id}
          layout
          transition={{ type: "spring", stiffness: 420, damping: 38 }}
          className={`relative overflow-hidden rounded-xl border px-4 py-3 ${r.p.id === highlight ? "border-[oklch(0.78_0.12_195)]/70 bg-white/[0.08]" : "border-white/10 bg-white/[0.04]"}`}
        >
          <div className="absolute inset-y-0 start-0 bg-[oklch(0.78_0.12_195)]/10" style={{ width: `${(r.score / top) * 100}%`, transition: "width .6s cubic-bezier(.2,.8,.2,1)" }} />
          <div className="relative flex items-center gap-3">
            <span className="w-6 text-center text-sm font-bold tabular-nums text-white/50">{r.rank}</span>
            <span className="min-w-0 flex-1 truncate text-base font-bold sm:text-lg">{r.p.name}</span>
            <span className="text-base font-extrabold tabular-nums sm:text-lg">{r.score.toLocaleString("en-US")}</span>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}

export function Podium({ players }: { players: PlayerRecord[] }) {
  const r = ranking(players);
  const order = [r[1], r[0], r[2]]; // visual order: 2nd, 1st, 3rd (RTL flips naturally)
  const heights = ["h-28 sm:h-36", "h-40 sm:h-52", "h-20 sm:h-28"];
  const ranks = [2, 1, 3];
  return (
    <div className="mx-auto flex w-full max-w-xl items-end justify-center gap-2 sm:gap-4" dir="ltr">
      {order.map((x, i) =>
        x ? (
          <motion.div key={x.p.id} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: ranks[i] === 1 ? 0.9 : ranks[i] === 2 ? 0.45 : 0.1, type: "spring", stiffness: 160, damping: 22 }} className="flex w-1/3 flex-col items-center">
            <p dir="auto" className={`mb-2 w-full truncate text-center font-extrabold ${ranks[i] === 1 ? "text-xl sm:text-3xl" : "text-base sm:text-xl"}`}>{x.p.name}</p>
            <p className="mb-2 text-sm font-bold tabular-nums text-white/60">{x.score.toLocaleString("en-US")}</p>
            <div className={`${heights[i]} grid w-full place-items-start justify-items-center rounded-t-2xl pt-3 ${ranks[i] === 1 ? "bg-[oklch(0.78_0.12_195)] text-[oklch(0.14_0.05_252)]" : "bg-white/10 text-white"}`}>
              <span className="text-3xl font-extrabold sm:text-5xl">{ranks[i]}</span>
            </div>
          </motion.div>
        ) : (
          <div key={i} className="w-1/3" />
        ),
      )}
    </div>
  );
}

export function OptionTile({ i, label, state, onClick, big }: { i: number; label: string; state?: "idle" | "selected" | "correct" | "wrong" | "dim"; onClick?: () => void; big?: boolean }) {
  const st = OPTION_STYLES[i % OPTION_STYLES.length];
  const s = state ?? "idle";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`relative flex w-full items-center gap-3 rounded-2xl text-start font-bold transition-all duration-300 ${big ? "min-h-24 px-5 py-4 text-lg sm:text-2xl" : "min-h-20 px-4 py-3 text-base"} ${st.bg} ${st.text} ${s === "dim" ? "opacity-25" : s === "wrong" ? "opacity-40" : ""} ${s === "selected" ? "ring-4 ring-white" : ""} ${s === "correct" ? "ring-4 ring-white" : ""} ${onClick ? "active:scale-[0.98]" : ""}`}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-black/15 text-base font-extrabold">{LETTERS[i]}</span>
      <span className="min-w-0 flex-1 leading-snug">{label}</span>
      {s === "correct" && <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-[oklch(0.3_0.1_160)] text-sm font-extrabold">✓</span>}
    </button>
  );
}

export const shuffleSeeded = (n: number, seed: string) => {
  const idx = Array.from({ length: n }, (_, i) => i);
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  for (let i = n - 1; i > 0; i--) {
    h = (h * 1664525 + 1013904223) >>> 0;
    const j = h % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  // never return the already-correct order
  if (idx.every((v, i) => v === i) && n > 1) [idx[0], idx[1]] = [idx[1], idx[0]];
  return idx;
};
