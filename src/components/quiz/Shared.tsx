import { useEffect, useMemo, useState } from "react";
import { Crown } from "lucide-react";
import { motion } from "motion/react";
import type { PlayerRecord, QuizQuestion } from "@/lib/quiz/types";
import { rankingThrough } from "@/lib/quiz/scoring";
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

const AV_TONES = ["oklch(0.42 0.1 252)", "oklch(0.5 0.1 195)", "oklch(0.4 0.09 232)", "oklch(0.46 0.08 175)", "oklch(0.34 0.07 262)", "oklch(0.52 0.09 215)"];
export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const f = (w: string) => Array.from(w)[0] ?? "";
  return (parts.length > 1 ? f(parts[0]) + f(parts[1]) : f(parts[0] ?? "")).toUpperCase();
}
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-extrabold text-white ring-1 ring-white/20" style={{ width: size, height: size, background: AV_TONES[h % AV_TONES.length], fontSize: size * 0.4 }}>
      {initials(name)}
    </span>
  );
}

export function useCountUp(target: number, ms = 900, from = 0) {
  const [v, setV] = useState(from);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      setV(Math.round(from + (target - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, from]);
  return v;
}
export function CountUp({ value, from = 0, ms = 900 }: { value: number; from?: number; ms?: number }) {
  return <>{useCountUp(value, ms, from).toLocaleString("en-US")}</>;
}

export function RankDelta({ delta }: { delta: number }) {
  if (!delta) return <span className="w-9 text-center text-xs text-white/25">—</span>;
  const up = delta > 0;
  return (
    <span className={`inline-flex w-9 items-center justify-center gap-0.5 text-xs font-extrabold tabular-nums ${up ? "text-[oklch(0.8_0.12_195)]" : "text-white/40"}`}>
      <span className="text-[9px]">{up ? "▲" : "▼"}</span>{Math.abs(delta)}
    </span>
  );
}

/**
 * Leaderboard through question `through` (inclusive). Rows show avatar, rank change vs the previous
 * question, points gained on this question and the running score. With `climb`, rows first sit in the
 * previous order and then move to the new one.
 */
export function Leaderboard({ players, questions, through, limit = 5, highlight, climb = true }: { players: PlayerRecord[]; questions: QuizQuestion[]; through: number; limit?: number; highlight?: string; climb?: boolean }) {
  const now = useMemo(() => rankingThrough(players, questions, through + 1), [players, questions, through]);
  const prev = useMemo(() => rankingThrough(players, questions, through), [players, questions, through]);
  const [moved, setMoved] = useState(!climb);
  useEffect(() => { setMoved(!climb); if (climb) { const t = setTimeout(() => setMoved(true), 900); return () => clearTimeout(t); } }, [through, climb]);
  const prevRank = new Map(prev.map((r) => [r.p.id, r.rank]));
  const order = moved ? now : [...now].sort((a, b) => (prevRank.get(a.p.id) ?? 0) - (prevRank.get(b.p.id) ?? 0));
  const qid = questions[through]?.id;
  const top = now[0]?.score || 1;
  let rows = order.slice(0, limit);
  const mine = highlight ? order.find((r) => r.p.id === highlight) : undefined;
  const extra = mine && !rows.includes(mine) ? mine : null;
  const Row = (r: (typeof order)[number], key?: string) => {
    const gain = qid ? r.p.answers[qid]?.points ?? 0 : 0;
    const delta = (prevRank.get(r.p.id) ?? r.rank) - now.find((x) => x.p.id === r.p.id)!.rank;
    const me = r.p.id === highlight;
    return (
      <motion.li key={key ?? r.p.id} layout transition={{ type: "spring", stiffness: 380, damping: 36 }} className={`relative overflow-hidden rounded-xl border px-3 py-2.5 ${me ? "border-[oklch(0.78_0.12_195)] bg-[oklch(0.78_0.12_195)]/[0.12]" : "border-white/10 bg-white/[0.04]"}`}>
        <div className="absolute inset-y-0 start-0 bg-white/[0.04]" style={{ width: `${(r.score / top) * 100}%`, transition: "width .8s cubic-bezier(.2,.8,.2,1)" }} />
        <div className="relative flex items-center gap-3">
          <span className="w-5 text-center text-sm font-extrabold tabular-nums text-white/60">{moved ? now.find((x) => x.p.id === r.p.id)!.rank : r.rank}</span>
          <Avatar name={r.p.name} size={34} />
          <span className="min-w-0 flex-1 truncate text-base font-bold">{r.p.name}{me ? <span className="ms-2 text-xs font-bold text-[oklch(0.8_0.12_195)]">أنت</span> : null}</span>
          {gain > 0 && <span dir="ltr" className="text-xs font-bold tabular-nums text-[oklch(0.8_0.12_195)]">+{gain}</span>}
          <RankDelta delta={moved ? delta : 0} />
          <span className="w-16 text-end text-base font-extrabold tabular-nums">{r.score.toLocaleString("en-US")}</span>
        </div>
      </motion.li>
    );
  };
  return (
    <ol className="space-y-1.5">
      {rows.map((r) => Row(r))}
      {extra && (<><li className="py-0.5 text-center text-white/30" aria-hidden>···</li>{Row(extra)}</>)}
    </ol>
  );
}

export function Podium({ players, questions }: { players: PlayerRecord[]; questions: QuizQuestion[] }) {
  const r = rankingThrough(players, questions, questions.length);
  const order = [r[1], r[0], r[2]];
  const heights = ["h-24 sm:h-32", "h-36 sm:h-48", "h-16 sm:h-24"];
  const ranks = [2, 1, 3];
  return (
    <div className="mx-auto flex w-full max-w-xl items-end justify-center gap-2 sm:gap-4" dir="ltr">
      {order.map((x, i) =>
        x ? (
          <div key={x.p.id} className="flex w-1/3 flex-col items-center">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (ranks[i] === 1 ? 1.5 : ranks[i] === 2 ? 1.1 : 0.7) }} className="flex flex-col items-center">
              {ranks[i] === 1 && <Crown className="mb-1 size-6 text-[oklch(0.85_0.1_195)] sm:size-8" />}
              <Avatar name={x.p.name} size={ranks[i] === 1 ? 64 : 48} />
              <p dir="auto" className={`mt-2 w-full max-w-[9rem] truncate text-center font-extrabold ${ranks[i] === 1 ? "text-lg sm:text-2xl" : "text-sm sm:text-lg"}`}>{x.p.name}</p>
              <p className="mb-2 text-sm font-bold tabular-nums text-white/60"><CountUp value={x.score} ms={1400} /></p>
            </motion.div>
            <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} className="w-full">
              <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ originY: 1 }} transition={{ delay: ranks[i] === 1 ? 0.9 : ranks[i] === 2 ? 0.5 : 0.1, type: "spring", stiffness: 140, damping: 20 }} className={`${heights[i]} grid w-full place-items-start justify-items-center rounded-t-2xl pt-3 ${ranks[i] === 1 ? "bg-[oklch(0.78_0.12_195)] text-[oklch(0.14_0.05_252)]" : "bg-white/10 text-white"}`}>
                <span className="text-3xl font-extrabold sm:text-5xl">{ranks[i]}</span>
              </motion.div>
            </motion.div>
          </div>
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
