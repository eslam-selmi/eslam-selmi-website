// LIVE backend: Supabase tables quiz_* (RLS + server functions). Same shapes as the demo store so the UI is shared.
import { supabase } from "@/integrations/supabase/client";
import type { PlayerAnswer, PlayerRecord, QuizGame, QuizQuestion, SessionState } from "./types";
import { newCode } from "./store-codes";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db: any = supabase;

export const liveMode = new Set<string>();
export const hostMode = new Set<string>();

interface Ctx { sessionId: string; gameId: string; hostQs?: QuizQuestion[]; base: Record<number, Record<string, number>>; qCache: Record<number, QuizQuestion>; total: number; title: string }
interface Snap { session: SessionState | null; players: PlayerRecord[] }
const cache = new Map<string, Snap>();
const ctxs = new Map<string, Ctx>();
const subs = new Map<string, Set<() => void>>();
const timers = new Map<string, number>();
const channels = new Map<string, ReturnType<typeof db.channel>>();
let skew = 0;

const notify = (code: string) => subs.get(code)?.forEach((f) => f());

async function syncClock() {
  try {
    const t0 = Date.now();
    const r = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/health`, { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } });
    const d = r.headers.get("date");
    if (d) skew = Date.parse(d) + 500 - (t0 + Date.now()) / 2;
  } catch { /* keep 0 */ }
}

const shuffle = <T,>(a: T[]) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

function toRow(q: QuizQuestion, i: number, gameId: string, total: number, title: string) {
  let options = q.options;
  let answer: Record<string, unknown> = {};
  if (q.type === "single" || q.type === "multi" || q.type === "tf") answer = { correct: q.correct };
  else if (q.type === "text") answer = { accepted: q.accepted.filter((a) => a.trim()) };
  else if (q.type === "order") {
    // store options SHUFFLED; answer.order = stored indexes in the correct sequence
    let perm = shuffle(q.options.map((_, k) => k));
    if (q.options.length > 1 && perm.every((v, k) => v === k)) perm = [...perm.slice(1), perm[0]];
    options = perm.map((k) => q.options[k]);
    answer = { order: q.options.map((_, c) => perm.indexOf(c)) };
  }
  return { game_id: gameId, position: i, type: q.type, body: { text: q.text, options, imageUrl: q.imageUrl ?? null, seconds: q.seconds, points: q.points, total, index: i, title }, answer };
}

const bodyToQ = (id: string, type: QuizQuestion["type"], b: any, a?: any): QuizQuestion => ({
  id, type, text: b.text, imageUrl: b.imageUrl ?? undefined, options: b.options ?? [], seconds: b.seconds ?? 20, points: b.points ?? 1000,
  correct: a?.correct ?? [], accepted: a?.accepted ?? [],
});

export async function isAdmin(): Promise<boolean> {
  try {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return false;
    const { data: ok } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    return !!ok;
  } catch { return false; }
}

const hostKey = (code: string) => `quiz-live:host:${code}`;
const hostToken = (code: string) => { try { return localStorage.getItem(hostKey(code)) || ""; } catch { return ""; } };
export const hasHostToken = (code: string) => !!hostToken(code);

export async function quizOpen(): Promise<boolean> {
  try { const r = await db.rpc("quiz_open"); return r.error ? true : r.data !== false; } catch { return true; }
}

export async function createLiveSession(game: QuizGame): Promise<string> {
  const rows = game.questions.map((q, i) => toRow(q, i, "", game.questions.length, game.title));
  const payload = { title: game.title, questions: rows.map((r) => ({ type: r.type, body: r.body, answer: r.answer })) };
  const r = await db.rpc("quiz_host_create", { p_game: payload });
  if (r.error) throw new Error(r.error.message);
  const code = r.data.code as string;
  try { localStorage.setItem(hostKey(code), r.data.host_token); } catch { /* private mode */ }
  liveMode.add(code); hostMode.add(code);
  return code;
}

export async function detectLive(code: string): Promise<boolean> {
  try {
    const r = await db.rpc("quiz_get_session", { p_code: code });
    if (r.data) { liveMode.add(code); return true; }
  } catch { /* demo */ }
  return false;
}

async function fetchAll(code: string) {
  const host = hostMode.has(code);
  let s: any = null; let prRows: any[] = []; let arRows: any[] = []; let qRows: any[] | null = null;
  let c = ctxs.get(code);
  if (host) {
    const r = await db.rpc("quiz_host_state", { p_code: code, p_token: hostToken(code), p_with_q: !c?.hostQs });
    if (r.error || !r.data) { cache.set(code, { session: null, players: [] }); return; }
    s = r.data.session; prRows = r.data.players ?? []; arRows = r.data.answers ?? []; qRows = r.data.questions;
  } else {
    const [sr, lr] = await Promise.all([db.rpc("quiz_get_session", { p_code: code }), db.rpc("quiz_leaderboard", { p_code: code })]);
    s = sr.data; prRows = lr.data ?? [];
  }
  if (!s) { cache.set(code, { session: null, players: [] }); return; }
  if (!c) {
    c = { sessionId: s.id, gameId: s.game_id, base: {}, qCache: {}, total: 0, title: "" };
    ctxs.set(code, c);
  }
  const pr = { data: prRows }; const ar = { data: arRows };
  if (host && !c.hostQs && qRows?.length) {
    const qr = { data: qRows };
    {
      c.hostQs = qr.data.map((r: any) => {
        const q = bodyToQ(r.id, r.type, r.body, r.answer);
        if (r.type === "order") q.options = (r.answer.order as number[]).map((k) => r.body.options[k]);
        return q;
      });
      c.total = c.hostQs!.length; c.title = qr.data[0].body.title ?? "";
    }
  }
  // player side: current question (public body) + revealed answer
  if (!host && ["question", "reveal"].includes(s.phase) && !c.qCache[s.q_index]) {
    const cq = await db.rpc("quiz_current_question", { p_session: s.id });
    if (cq.data) { c.qCache[s.q_index] = bodyToQ(cq.data.id, cq.data.type, cq.data.body); c.total = cq.data.body.total ?? c.total; c.title = cq.data.body.title ?? c.title; }
  }
  if (!host && s.phase === "reveal" && c.qCache[s.q_index] && !(c.qCache[s.q_index] as any)._rev) {
    const ra = await db.rpc("quiz_reveal_answer", { p_session: s.id });
    if (ra.data) {
      const q = c.qCache[s.q_index];
      q.correct = ra.data.correct ?? []; q.accepted = ra.data.accepted ?? [];
      if (q.type === "order" && ra.data.order) q.options = (ra.data.order as number[]).map((k) => q.options[k]);
      (q as any)._rev = true;
    }
  }
  // baselines for score deltas
  const scores: Record<string, number> = {};
  (pr.data ?? []).forEach((p: any) => { scores[p.id] = p.score; });
  if (s.phase === "question" && !c.base[s.q_index]) c.base[s.q_index] = { ...scores };
  if (s.phase === "lobby" && !c.base[0]) c.base[0] = {};

  const total = c.hostQs?.length ?? c.total ?? 0;
  const questions: QuizQuestion[] = c.hostQs ?? Array.from({ length: total }, (_, i) => c!.qCache[i] ?? ({ id: `ph-${i}`, type: "single", text: "", options: [], correct: [], accepted: [], seconds: 20, points: 1000 } as QuizQuestion));
  const cur = s.q_index as number;
  const answersBy: Record<string, Record<string, PlayerAnswer>> = {};
  (ar.data ?? []).forEach((a: any) => { (answersBy[a.player_id] ||= {})[a.question_id] = { value: a.value, ms: a.ms, points: a.points, correct: a.correct }; });
  const players: PlayerRecord[] = (pr.data ?? []).map((p: any) => {
    let answers: Record<string, PlayerAnswer> = {};
    if (host) answers = answersBy[p.id] ?? {};
    else {
      const b = (j: number) => {
        if (j > cur) return p.score;
        const v = c!.base[j]?.[p.id];
        if (v !== undefined) return v;
        for (let k = j + 1; k <= cur; k++) { const w = c!.base[k]?.[p.id]; if (w !== undefined) return w; }
        return j === 0 ? 0 : p.score;
      };
      for (let j = 0; j < questions.length; j++) {
        if (j > cur || (s.phase === "lobby")) break;
        const pts = Math.max(0, (j === cur ? p.score : b(j + 1)) - b(j));
        answers[questions[j].id] = { value: [], ms: 0, points: pts, correct: pts > 0 };
      }
    }
    return { id: p.id, name: p.name, joinedAt: Date.parse(p.joined_at), answers, score: p.score } as PlayerRecord;
  });
  const session: SessionState = {
    code, phase: s.phase, qIndex: cur, startedAt: s.started_at ? Date.parse(s.started_at) - skew : 0, removed: [],
    game: { id: s.game_id, title: c.title, questions, updatedAt: 0 },
    pausedAt: s.paused_at ? Date.parse(s.paused_at) - skew : undefined, locked: !!s.join_locked, live: host ? "host" : "player",
  };
  cache.set(code, { session, players });
}

let inflight = new Set<string>();
async function refresh(code: string) {
  if (inflight.has(code)) return;
  inflight.add(code);
  try { await fetchAll(code); notify(code); } catch (e) { console.error("quiz live refresh", e); } finally { inflight.delete(code); }
}

export function subscribeLive(code: string, fn: () => void) {
  let set = subs.get(code);
  if (!set) subs.set(code, (set = new Set()));
  set.add(fn);
  if (set.size === 1) {
    syncClock().then(() => refresh(code));
    timers.set(code, window.setInterval(() => refresh(code), 1500));
  } else fn();
  return () => {
    set!.delete(fn);
    if (set!.size === 0) {
      clearInterval(timers.get(code)); timers.delete(code);
    }
  };
}

export const liveSnap = (code: string) => cache.get(code);

export async function liveSaveSession(code: string, patch: Partial<SessionState>) {
  const c = ctxs.get(code); const cur = cache.get(code)?.session;
  if (!c || !cur) return;
  const upd: Record<string, unknown> = {};
  if (patch.phase !== undefined) upd.phase = patch.phase;
  if (patch.qIndex !== undefined) upd.q_index = patch.qIndex;
  if ("pausedAt" in patch) upd.paused_at = patch.pausedAt ? new Date(patch.pausedAt + skew).toISOString() : null;
  if (patch.startedAt !== undefined && patch.phase === undefined && patch.qIndex === undefined) upd.started_at = new Date(patch.startedAt + skew).toISOString();
  if (patch.locked !== undefined) upd.join_locked = patch.locked;
  // optimistic
  const snap = cache.get(code)!;
  cache.set(code, { ...snap, session: { ...cur, ...patch, startedAt: patch.phase === "question" ? Date.now() : patch.startedAt ?? cur.startedAt } });
  notify(code);
  const r = await db.rpc("quiz_host_set", { p_code: code, p_token: hostToken(code), p_patch: upd });
  if (r.error) console.error("quiz update", r.error);
  refresh(code);
}

export async function liveJoin(code: string, name: string) {
  const r = await db.rpc("quiz_join", { p_code: code, p_name: name });
  if (r.error) throw new Error(r.error.message);
  localStorage.setItem(`quiz-live:me:${code}`, JSON.stringify({ id: r.data.player_id, token: r.data.token, name }));
  return { id: r.data.player_id as string, name };
}
export const liveMe = (code: string): { id: string; token: string; name: string } | null => {
  try { return JSON.parse(localStorage.getItem(`quiz-live:me:${code}`) || "null"); } catch { return null; }
};
export async function liveSubmit(code: string, value: number[] | string) {
  const me = liveMe(code); const c = ctxs.get(code);
  if (!me || !c) throw new Error("no_player");
  const r = await db.rpc("quiz_submit", { p_session: c.sessionId, p_player: me.id, p_token: me.token, p_value: value });
  if (r.error) throw new Error(r.error.message);
  return r.data as { correct: boolean | null; points: number; ms: number };
}

export async function liveKick(code: string, playerId: string) {
  const r = await db.rpc("quiz_host_kick", { p_code: code, p_token: hostToken(code), p_player: playerId });
  if (r.error) console.error("quiz kick", r.error);
  refresh(code);
}
