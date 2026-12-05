import type { PlayerAnswer, PlayerRecord, QuizQuestion } from "./types";

export const TF_OPTIONS_AR = ["صح", "خطأ"];
export const TF_OPTIONS_EN = ["True", "False"];

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();

/** true/false, or null when the question is not scored (poll). */
export function isCorrect(q: QuizQuestion, value: number[] | string): boolean | null {
  if (q.type === "poll") return null;
  if (q.type === "text") {
    const v = norm(String(value));
    return !!v && q.accepted.some((a) => norm(a) === v);
  }
  const arr = Array.isArray(value) ? value : [];
  if (q.type === "order") {
    return arr.length === q.options.length && arr.every((v, i) => v === i);
  }
  const want = [...q.correct].sort().join(",");
  return [...arr].sort().join(",") === want;
}

/** Faster correct answers earn more: 50% of the points are fixed, 50% scale with the time left. */
export function scoreFor(q: QuizQuestion, correct: boolean | null, ms: number, streak: number): number {
  if (!correct) return 0;
  const left = Math.max(0, 1 - ms / (q.seconds * 1000));
  const base = Math.round(q.points * (0.5 + 0.5 * left));
  const bonus = streak >= 2 ? Math.min(streak - 1, 5) * 20 : 0;
  return base + bonus;
}

export function makeAnswer(q: QuizQuestion, value: number[] | string, ms: number, streak: number): PlayerAnswer {
  const correct = isCorrect(q, value);
  return { value, ms, correct, points: scoreFor(q, correct, ms, streak) };
}

export function totalScore(p: PlayerRecord) {
  return Object.values(p.answers).reduce((s, a) => s + a.points, 0);
}

export function streakBefore(p: PlayerRecord, questions: QuizQuestion[], index: number) {
  let s = 0;
  for (let i = index - 1; i >= 0; i--) {
    const a = p.answers[questions[i].id];
    if (a?.correct) s++;
    else if (questions[i].type === "poll") continue;
    else break;
  }
  return s;
}

export function ranking(players: PlayerRecord[]) {
  return [...players]
    .map((p) => ({ p, score: totalScore(p), ms: Object.values(p.answers).reduce((s, a) => s + (a.correct ? a.ms : 0), 0) }))
    .sort((a, b) => b.score - a.score || a.ms - b.ms)
    .map((r, i) => ({ ...r, rank: i + 1 }));
}

/** ranking using only the answers of the first `count` questions (count=0 means nobody has points) */
export function rankingThrough(players: PlayerRecord[], questions: QuizQuestion[], count: number) {
  const ids = new Set(questions.slice(0, Math.max(0, count)).map((q) => q.id));
  return [...players]
    .map((p) => {
      const list = Object.entries(p.answers).filter(([id]) => ids.has(id)).map(([, a]) => a);
      return { p, score: list.reduce((s, a) => s + a.points, 0), ms: list.reduce((s, a) => s + (a.correct ? a.ms : 0), 0) };
    })
    .sort((a, b) => b.score - a.score || a.ms - b.ms || a.p.joinedAt - b.p.joinedAt)
    .map((r, i) => ({ ...r, rank: i + 1 }));
}

export function currentStreak(p: PlayerRecord, questions: QuizQuestion[], through: number) {
  let s = 0;
  for (let i = through; i >= 0; i--) {
    const q = questions[i];
    if (q.type === "poll") continue;
    if (p.answers[q.id]?.correct) s++;
    else break;
  }
  return s;
}

/** the fastest correct player on a question, if anyone was correct */
export function fastestOn(players: PlayerRecord[], q: QuizQuestion) {
  let best: { p: PlayerRecord; ms: number } | null = null;
  for (const p of players) {
    const a = p.answers[q.id];
    if (a?.correct && (!best || a.ms < best.ms)) best = { p, ms: a.ms };
  }
  return best;
}
