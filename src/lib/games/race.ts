/** Team Race: an on-screen board game for one shared screen. Pure logic, no I/O, nothing saved. */
export type Choice = { ar: string; en: string; points: 0 | 1 | 2 | 3; whyAr: string; whyEn: string };
export type Challenge = { id: string; ar: string; en: string; choices: Choice[] };
export type Team = { id: number; name: string; players: string[]; position: number; score: number; next: number };
export type RaceState = {
  teams: Team[]; turn: number; round: number; rounds: number; trackLength: number; deck: Challenge[]; current: Challenge | null;
  phase: "pick" | "result" | "done"; last: { teamId: number; player: string; choice: Choice; steps: number } | null; log: string[];
};
export type SetupIssue = { ar: string; en: string };
export const MIN_PLAYERS_PER_TEAM = 1;

/** Deterministic shuffle so tests and replays are stable. */
export function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr]; let s = seed >>> 0 || 1;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function validateSetup(names: [string[], string[]], teamNames: [string, string]): SetupIssue[] {
  const out: SetupIssue[] = [];
  names.forEach((n, i) => { if (n.map((x) => x.trim()).filter(Boolean).length < MIN_PLAYERS_PER_TEAM) out.push({ ar: `أضف لاعبًا واحدًا على الأقل للفريق ${i + 1}`, en: `Add at least one player to team ${i + 1}` }); });
  if (!teamNames[0].trim() || !teamNames[1].trim()) out.push({ ar: "اكتب اسمًا لكل فريق", en: "Give each team a name" });
  else if (teamNames[0].trim().toLowerCase() === teamNames[1].trim().toLowerCase()) out.push({ ar: "اختر اسمين مختلفين للفريقين", en: "Use two different team names" });
  return out;
}
export function startGame(teamNames: [string, string], names: [string[], string[]], deck: Challenge[], opts: { rounds: number; trackLength: number; seed: number }): RaceState | null {
  if (validateSetup(names, teamNames).length || deck.length < 1 || opts.rounds < 1 || opts.trackLength < 2) return null;
  const teams: Team[] = [0, 1].map((i) => ({ id: i, name: teamNames[i].trim(), players: names[i].map((x) => x.trim()).filter(Boolean), position: 0, score: 0, next: 0 }));
  const d = shuffle(deck, opts.seed);
  return { teams, turn: 0, round: 1, rounds: opts.rounds, trackLength: opts.trackLength, deck: d, current: d[0], phase: "pick", last: null, log: [] };
}
export const activeTeam = (g: RaceState) => g.teams[g.turn];
export const activePlayer = (g: RaceState) => { const t = activeTeam(g); return t.players[t.next % t.players.length]; };
/** The active team picks one choice. Steps moved = points of the choice; the token never goes past the finish. */
export function pick(g: RaceState, choiceIndex: number): RaceState {
  if (g.phase !== "pick" || !g.current) return g;
  const c = g.current.choices[choiceIndex]; if (!c) return g;
  const t = activeTeam(g);
  const pos = Math.min(g.trackLength, t.position + c.points);
  const steps = pos - t.position;
  const teams = g.teams.map((x) => (x.id === t.id ? { ...x, position: pos, score: x.score + c.points } : x));
  const done = pos >= g.trackLength;
  return { ...g, teams, phase: done ? "done" : "result", last: { teamId: t.id, player: activePlayer(g), choice: c, steps }, log: [...g.log, `${t.name}:${c.points}`] };
}
/** Move on after the result is shown: next team, next challenge; a round ends after both teams played. */
export function next(g: RaceState): RaceState {
  if (g.phase !== "result") return g;
  const teams = g.teams.map((x) => (x.id === g.turn ? { ...x, next: x.next + 1 } : x));
  const wrap = g.turn === 1;
  const round = wrap ? g.round + 1 : g.round;
  if (round > g.rounds) return { ...g, teams, phase: "done", round: g.rounds, current: null };
  const idx = g.log.length % g.deck.length;
  return { ...g, teams, turn: wrap ? 0 : 1, round, current: g.deck[idx], phase: "pick" };
}
export type Result = { winnerId: number | null; reason: "finish" | "score" | "tie" };
export function result(g: RaceState): Result | null {
  if (g.phase !== "done") return null;
  const fin = g.teams.filter((t) => t.position >= g.trackLength);
  if (fin.length === 1) return { winnerId: fin[0].id, reason: "finish" };
  if (fin.length === 2) return { winnerId: null, reason: "tie" };
  const [a, b] = g.teams; if (a.position === b.position) return { winnerId: null, reason: "tie" };
  return { winnerId: a.position > b.position ? a.id : b.id, reason: "score" };
}
