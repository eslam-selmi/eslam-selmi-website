import { useEffect, useMemo, useState } from "react";
import { Crown } from "lucide-react";
import { motion } from "motion/react";
import type { PlayerRecord, QuizQuestion } from "@/lib/quiz/types";
import { rankingThrough } from "@/lib/quiz/scoring";
import { OPTION_STYLES } from "./ui";
import { isMuted, setMuted, sfx } from "./sfx";

export const LETTERS = ["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح"];
import StudioBg from "./StudioBg";
export const STAGE = "qz-stage";
if (typeof window !== "undefined") {
  try {
    const q = new URLSearchParams(window.location.search).get("theme");
    if (q === "arena" || q === "studio" || q === "refined" || q === "hex") localStorage.setItem("qz-theme", q);
        const th = localStorage.getItem("qz-theme") || "refined";
    document.documentElement.classList.toggle("qz-arena", th === "arena" || th === "studio");
    document.documentElement.classList.toggle("qz-refined", th === "refined");
    document.documentElement.classList.toggle("qz-studio", th === "studio");
  } catch { /* ignore */ }
}
export const level = (score: number) => Math.floor(score / 1500) + 1;
const ACC = [
  ["oklch(0.62 0.21 25)", "oklch(0.45 0.18 25)"],
  ["oklch(0.52 0.14 235)", "oklch(0.36 0.12 245)"],
  ["oklch(0.78 0.15 85)", "oklch(0.58 0.13 75)"],
  ["oklch(0.66 0.16 155)", "oklch(0.47 0.13 160)"],
  ["oklch(0.6 0.17 295)", "oklch(0.42 0.15 295)"],
  ["oklch(0.68 0.12 195)", "oklch(0.48 0.1 200)"],
];
const SHAPES = [
  <polygon points="12,3 22,20 2,20" />, <polygon points="12,2 22,12 12,22 2,12" />, <circle cx="12" cy="12" r="9" />,
  <rect x="3" y="3" width="18" height="18" rx="2" />, <polygon points="12,2 21,9 18,21 6,21 3,9" />, <polygon points="12,2 15,9 22,9 16.5,14 18.5,22 12,17.5 5.5,22 7.5,14 2,9 9,9" />,
];
export function Shapes() {
  const refined = typeof document !== "undefined" && document.documentElement.classList.contains("qz-refined");
  return (<>{!refined && <StudioBg />}
    <svg className="qz-shape" style={{ top: "12%", insetInlineStart: "6%", width: 90, animationDelay: "-3s" }} viewBox="0 0 24 24" fill="#fff">{SHAPES[0]}</svg>
    <svg className="qz-shape" style={{ top: "62%", insetInlineEnd: "8%", width: 120, animationDelay: "-7s" }} viewBox="0 0 24 24" fill="#fff">{SHAPES[1]}</svg>
    <svg className="qz-shape" style={{ top: "78%", insetInlineStart: "12%", width: 70, animationDelay: "-1s" }} viewBox="0 0 24 24" fill="#fff">{SHAPES[2]}</svg>
    <svg className="qz-shape" style={{ top: "20%", insetInlineEnd: "14%", width: 60, animationDelay: "-10s" }} viewBox="0 0 24 24" fill="#fff">{SHAPES[3]}</svg>
  </>);
}
export function CountdownRing({ frac, secs }: { frac: number; secs: number }) {
  const r = 42, c = 2 * Math.PI * r, low = frac < 0.25;
  const id = low ? "qzgl" : "qzgt";
  return (
    <div className="relative grid size-28 place-items-center sm:size-36" dir="ltr">
      <svg viewBox="0 0 100 100" className="absolute inset-0">
        <defs>
          <linearGradient id="qzgt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="oklch(0.92 0.1 195)" /><stop offset="1" stopColor="oklch(0.68 0.13 205)" /></linearGradient>
          <linearGradient id="qzgl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="oklch(0.78 0.18 55)" /><stop offset="1" stopColor="oklch(0.62 0.22 25)" /></linearGradient>
          <radialGradient id="qzhub" cx=".5" cy=".3" r=".8"><stop offset="0" stopColor="oklch(0.34 0.07 250)" /><stop offset="1" stopColor="oklch(0.18 0.05 255)" /></radialGradient>
        </defs>
        <circle cx="50" cy="50" r="47" fill="url(#qzhub)" stroke="oklch(1 0 0 / .12)" strokeWidth="1" />
        <circle cx="50" cy="50" r="38.5" fill="none" stroke="oklch(1 0 0 / .35)" strokeWidth="1.2" strokeDasharray="1 4.1" />
        <g transform="rotate(-90 50 50)">
          <circle cx="50" cy="50" r={r} fill="none" stroke="oklch(1 0 0 / .1)" strokeWidth="6" />
          <circle cx="50" cy="50" r={r} fill="none" stroke={`url(#${id})`} strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} style={{ transition: "stroke-dashoffset .1s linear" }} />
        </g>
      </svg>
      <span key={secs} className="qz-tick relative text-4xl font-extrabold tabular-nums sm:text-6xl">{secs}</span>
    </div>
  );
}

export function optionLabels(q: QuizQuestion) {
  return q.type === "tf" ? ["صح", "خطأ"] : q.options;
}

/** seconds left, ticking on a short interval, derived from the session start time */
export function useCountdown(startedAt: number, seconds: number, active: boolean, pausedAt?: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, [active]);
  const elapsed = Math.max(0, (pausedAt ?? now) - startedAt);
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

const AV_GRADS = [
  "linear-gradient(135deg,#ef5a76,#d2344f)",
  "linear-gradient(135deg,#4f7ef2,#2c50cf)",
  "linear-gradient(135deg,#f2b234,#d18e12)",
  "linear-gradient(135deg,#22c39b,#128a68)",
  "linear-gradient(135deg,#9d6bf5,#6d3fd4)",
];
export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const f = (w: string) => Array.from(w)[0] ?? "";
  return (parts.length > 1 ? f(parts[0]) + f(parts[1]) : f(parts[0] ?? "")).toUpperCase();
}
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <span className="qz-hexav" style={{ width: size, height: size, fontSize: size * 0.42, background: AV_GRADS[h % AV_GRADS.length] }}>
      <b>{initials(name)}</b>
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
    const rk = moved ? now.find((x) => x.p.id === r.p.id)!.rank : r.rank;
    return (
      <motion.li key={key ?? r.p.id} layout transition={{ type: "spring", stiffness: 380, damping: 36 }} data-me={me} className="qz-lb">
        <div className="qz-lb-fill" style={{ width: `${Math.max(6, (r.score / top) * 100)}%` }} />
        <div className="relative flex items-center gap-3">
          <span className="qz-medal" data-r={rk <= 3 ? rk : 0}>{rk}</span>
          <Avatar name={r.p.name} size={34} />
          <span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-base font-extrabold">{r.p.name}{me ? <span className="ms-2 text-[11px] font-bold text-[oklch(0.82_0.12_195)]">أنت</span> : null}</span><span className="text-[11px] font-bold text-white/45">مستوى {level(r.score)}</span></span>
          <RankDelta delta={moved ? delta : 0} />
          <span className="flex min-w-[3.6rem] flex-col items-end leading-tight"><span className="text-lg font-extrabold tabular-nums">{r.score.toLocaleString("en-US")}</span>{gain > 0 && <span dir="ltr" className="qz-gain">+{gain}</span>}</span>
        </div>
      </motion.li>
    );
  };
  return (
    <ol className="space-y-2">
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
  useEffect(() => { const t = setTimeout(() => sfx.fanfare(), 1500); return () => clearTimeout(t); }, []);
  return (
    <div className="qz-podium relative mx-auto flex w-full max-w-xl items-end justify-center gap-2 sm:gap-4" dir="ltr">
      <Confetti />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[-6rem] h-[130%] w-[60%] -translate-x-1/2" style={{ background: "conic-gradient(from 180deg at 50% 0%, transparent 160deg, oklch(0.9 0.1 195 / .28) 180deg, transparent 200deg)", filter: "blur(6px)" }} />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/2 h-10 w-[95%] -translate-x-1/2 rounded-[50%]" style={{ background: "radial-gradient(closest-side, oklch(0.8 0.12 195 / .45), transparent)" }} />
      {order.map((x, i) =>
        x ? (
          <div key={x.p.id} className="flex w-1/3 flex-col items-center">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (ranks[i] === 1 ? 1.5 : ranks[i] === 2 ? 1.1 : 0.7) }} className="flex flex-col items-center">
              {ranks[i] === 1 && <Crown className="mb-1 size-6 text-[oklch(0.85_0.1_195)] sm:size-8" />}
              <div className={ranks[i] === 1 ? "qz-halo" : ""}><Avatar name={x.p.name} size={ranks[i] === 1 ? 64 : 48} /></div>
              <p dir="auto" className={`mt-2 w-full max-w-[9rem] truncate text-center font-extrabold ${ranks[i] === 1 ? "text-lg sm:text-2xl" : "text-sm sm:text-lg"}`}>{x.p.name}</p>
              <p className="mb-2 text-sm font-bold tabular-nums text-white/60"><CountUp value={x.score} ms={1400} /></p>
            </motion.div>
            <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} className="w-full">
              <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ originY: 1 }} transition={{ delay: ranks[i] === 1 ? 0.9 : ranks[i] === 2 ? 0.5 : 0.1, type: "spring", stiffness: 140, damping: 20 }} className={`${heights[i]} grid w-full place-items-start justify-items-center pt-3 qz-pcol ${ranks[i] === 1 ? "qz-pcol-1" : ""}`}>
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

export function OptionTile({ i, label, state, onClick, big, style }: { i: number; label: string; state?: "idle" | "selected" | "correct" | "wrong" | "dim"; onClick?: () => void; big?: boolean; style?: React.CSSProperties }) {
  return (
    <button type="button" onClick={onClick} disabled={!onClick} data-state={state ?? "idle"} style={style} className={`qz-gt ${big ? "qz-gt-big" : ""}`}>
      <span className="qz-gl">{LETTERS[i % LETTERS.length]}</span>
      <span className="min-w-0 flex-1 leading-snug">{label}</span>
      {state === "correct" && <span className="qz-pop qz-gcheck">✓</span>}
    </button>
  );
}

/** Phone answer tile: same glass material as the host tiles, with a staggered entrance. */
export function PhoneTile({ i, label, onClick }: { i: number; label: string; onClick: () => void }) {
  return <OptionTile i={i} label={label} onClick={onClick} style={{ animationDelay: `${i * 80}ms` }} />;
}

/** Signature gauge: a half-circle arc with ticks, a glowing head and the seconds under it. */
export function ArcTimer({ frac, secs, size = 260 }: { frac: number; secs: number; size?: number }) {
  const f = Math.max(0, Math.min(1, frac)), low = f < 0.25;
  const hx = 100 - 80 * Math.cos(Math.PI * f), hy = 100 - 80 * Math.sin(Math.PI * f);
  const ticks = Array.from({ length: 21 }, (_, i) => { const t = i / 20, c = Math.cos(Math.PI * t), sn = Math.sin(Math.PI * t), r1 = i % 5 === 0 ? 62 : 66, r2 = 70; return [100 - r1 * c, 100 - r1 * sn, 100 - r2 * c, 100 - r2 * sn, i % 5 === 0] as const; });
  return (
    <div className="qz-arc relative mx-auto" style={{ width: size, height: size * 0.62 }} dir="ltr">
      <svg viewBox="0 0 200 124" className="absolute inset-0 overflow-visible">
        <defs>
          <linearGradient id="qzarcT" x1="0" x2="1"><stop offset="0" stopColor="oklch(0.62 0.12 215)" /><stop offset="1" stopColor="oklch(0.94 0.1 190)" /></linearGradient>
          <linearGradient id="qzarcL" x1="0" x2="1"><stop offset="0" stopColor="oklch(0.62 0.2 28)" /><stop offset="1" stopColor="oklch(0.8 0.16 60)" /></linearGradient>
        </defs>
        {ticks.map((t, i) => <line key={i} x1={t[0]} y1={t[1]} x2={t[2]} y2={t[3]} stroke="oklch(1 0 0 / .28)" strokeWidth={t[4] ? 1.6 : 0.8} />)}
        <path d="M20 100 A80 80 0 0 1 180 100" pathLength={1} fill="none" stroke="oklch(1 0 0 / .09)" strokeWidth="9" strokeLinecap="round" />
        <path d="M20 100 A80 80 0 0 1 180 100" pathLength={1} fill="none" stroke={low ? "url(#qzarcL)" : "url(#qzarcT)"} strokeWidth="9" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - f} style={{ transition: "stroke-dashoffset .1s linear", filter: `drop-shadow(0 0 6px ${low ? "oklch(0.7 0.2 35 / .8)" : "oklch(0.85 0.12 192 / .8)"})` }} />
        {f > 0.005 && <><circle cx={hx} cy={hy} r="9" fill={low ? "oklch(0.8 0.16 50 / .25)" : "oklch(0.9 0.1 192 / .25)"} /><circle cx={hx} cy={hy} r="4.6" fill="#fff" /></>}
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid place-items-center">
        <span key={secs} className="qz-tick qz-arcnum text-5xl font-extrabold leading-none tabular-nums" style={{ fontSize: size * 0.24, color: low ? "oklch(0.88 0.12 60)" : "#fff", textShadow: low ? "0 0 24px oklch(0.7 0.2 35 / .7)" : "0 0 24px oklch(0.85 0.12 192 / .6)" }}>{secs}</span>
        <span className="mt-1 text-[10px] font-bold tracking-widest text-white/40">ثانية</span>
      </div>
    </div>
  );
}

/** Phone countdown: a draining bar with the seconds in a badge. Turns coral in the last quarter. */
export function PhoneTimer({ frac, secs }: { frac: number; secs: number }) {
  const low = frac < 0.25;
  return (
    <div className="flex items-center gap-3" dir="ltr">
      <div className="qz-bar"><div className="qz-bar-fill" data-low={low} style={{ width: `${Math.max(0, Math.min(1, frac)) * 100}%` }} /></div>
      <span key={secs} className="qz-tick qz-badge" data-low={low}>{secs}</span>
    </div>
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

export function Confetti() {
  if (typeof document !== "undefined" && document.documentElement.classList.contains("qz-refined")) return null;
  const cols = ["#3dd6d0", "#ffd24a", "#ff5d73", "#6c8cff", "#7be495", "#b57bff"];
  const bits = Array.from({ length: 70 }, (_, i) => ({ i, x: (i * 37) % 100, d: (i % 14) * 0.12, s: 6 + (i % 5) * 2, c: cols[i % cols.length], r: (i * 53) % 360, t: 3 + (i % 4) * 0.6 }));
  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden>
      {bits.map((b) => (
        <motion.span key={b.i} initial={{ y: -30, opacity: 1, rotate: b.r }} animate={{ y: "105vh", rotate: b.r + 540, opacity: [1, 1, 0.8] }} transition={{ delay: 1.2 + b.d, duration: b.t, ease: "easeIn" }} style={{ left: `${b.x}%`, width: b.s, height: b.s * 0.5, background: b.c }} className="absolute top-0 rounded-[2px]" />
      ))}
    </div>
  );
}

export function MuteButton() {
  const [m, setM] = useState(isMuted());
  return (
    <button type="button" aria-label={m ? "تشغيل الصوت" : "كتم الصوت"} onClick={() => { setMuted(!m); setM(!m); }} className="grid size-9 place-items-center rounded-full bg-white/10 text-base">{m ? "🔇" : "🔊"}</button>
  );
}
