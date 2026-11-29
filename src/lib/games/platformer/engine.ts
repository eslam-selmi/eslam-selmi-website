import { TILE, GROUND_ROW, type LevelData } from "./level1";
import type { Challenge } from "../race";
import { shuffle } from "../race";

export const W = 26, H = 38; // player box
export type Input = { left: boolean; right: boolean; jumpHeld: boolean; jumpPressed: boolean };
export type Ev = { type: "jump" | "land" | "star" | "hurt" | "stomp" | "gate_open" | "checkpoint" | "win" | "respawn" | "challenge" | "wrong" | "right"; x: number; y: number };
export type Enemy = { x: number; y: number; w: number; h: number; dir: 1 | -1; alive: boolean; squash: number };
export type GateState = { col: number; top: number; bottom: number; open: boolean; openT: number; challenge: Challenge; firstTry: boolean | null; wrongs: number };
export type Phase = "play" | "challenge" | "won";
export type Game = {
  level: LevelData; x: number; y: number; vx: number; vy: number; face: 1 | -1; onGround: boolean; coyote: number; buffer: number; jumpCut: boolean;
  hearts: number; inv: number; retries: number; stars: number; got: Set<string>; enemies: Enemy[]; gates: GateState[]; checkpoint: { x: number; y: number }; checkpointsHit: Set<number>;
  phase: Phase; gateIndex: number; chosen: number[]; lastFeedback: { right: boolean; why: { ar: string; en: string } } | null; time: number; anim: number; events: Ev[]; wrongTotal: number;
};
const MAXV = 280, GRAV_UP = 1900, GRAV_DOWN = 2400, JUMP_V = -660, FALL_CAP = 900;

export function createGame(level: LevelData, deck: Challenge[], seed: number): Game {
  const d = shuffle(deck, seed);
  const ex = level.enemies.map((e) => ({ x: e.col * TILE + 4, y: (GROUND_ROW - 1) * TILE + 6, w: 32, h: 34, dir: (-1) as 1 | -1, alive: true, squash: 0 }));
  return {
    level, x: level.spawn.x, y: level.spawn.y, vx: 0, vy: 0, face: 1, onGround: false, coyote: 0, buffer: 0, jumpCut: false, hearts: 3, inv: 0, retries: 0, stars: 0, got: new Set(), enemies: ex,
    gates: level.gates.map((g, i) => ({ ...g, open: false, openT: 0, challenge: d[i % d.length], firstTry: null, wrongs: 0 })), checkpoint: { ...level.spawn }, checkpointsHit: new Set(),
    phase: "play", gateIndex: -1, chosen: [], lastFeedback: null, time: 0, anim: 0, events: [], wrongTotal: 0,
  };
}
const tileAt = (g: Game, c: number, r: number) => (r < 0 ? "." : c < 0 || c >= g.level.cols ? "#" : r >= g.level.rows ? "." : g.level.tiles[r][c]);
const gateAt = (g: Game, c: number) => g.gates.find((x) => x.col === c);
export function solid(g: Game, c: number, r: number) {
  const v = tileAt(g, c, r);
  if (v === "#" || v === "=") return true;
  if (v === "G") { const gt = gateAt(g, c); return !!gt && !gt.open; }
  return false;
}
function hitsSolid(g: Game, x: number, y: number, w = W, h = H) {
  const c0 = Math.floor(x / TILE), c1 = Math.floor((x + w - 0.001) / TILE), r0 = Math.floor(y / TILE), r1 = Math.floor((y + h - 0.001) / TILE);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (solid(g, c, r)) return true;
  return false;
}
const ev = (g: Game, type: Ev["type"], x: number, y: number) => g.events.push({ type, x, y });
const overlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function respawn(g: Game) {
  g.x = g.checkpoint.x; g.y = g.checkpoint.y; g.vx = 0; g.vy = 0; g.hearts = 3; g.inv = 1.2; g.retries += 1; ev(g, "respawn", g.x, g.y);
}
function hurt(g: Game, fromX: number) {
  if (g.inv > 0) return;
  g.hearts -= 1; g.inv = 1.5; ev(g, "hurt", g.x + W / 2, g.y);
  if (g.hearts <= 0) { respawn(g); return; }
  g.vy = -380; g.vx = g.x + W / 2 < fromX ? -240 : 240;
}

export function step(g: Game, inp: Input, dt = 1 / 60) {
  if (g.phase !== "play") return;
  g.time += dt; g.anim += dt; g.inv = Math.max(0, g.inv - dt);
  for (const gt of g.gates) if (gt.open && gt.openT < 1) gt.openT = Math.min(1, gt.openT + dt * 2.5);
  const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  const acc = g.onGround ? 2400 : 1500;
  if (dir) { g.vx += dir * acc * dt; g.face = dir as 1 | -1; if (Math.abs(g.vx) > MAXV) g.vx = Math.sign(g.vx) * MAXV; }
  else { const f = (g.onGround ? 2200 : 500) * dt; g.vx = Math.abs(g.vx) <= f ? 0 : g.vx - Math.sign(g.vx) * f; }
  g.coyote = g.onGround ? 0.1 : Math.max(0, g.coyote - dt);
  g.buffer = inp.jumpPressed ? 0.12 : Math.max(0, g.buffer - dt);
  if (g.buffer > 0 && g.coyote > 0) { g.vy = JUMP_V; g.buffer = 0; g.coyote = 0; g.onGround = false; g.jumpCut = false; ev(g, "jump", g.x + W / 2, g.y + H); }
  if (!inp.jumpHeld && g.vy < -220 && !g.jumpCut) { g.vy *= 0.5; g.jumpCut = true; }
  g.vy = Math.min(FALL_CAP, g.vy + (g.vy < 0 ? GRAV_UP : GRAV_DOWN) * dt);
  const prevBottom = g.y + H;
  // horizontal
  let nx = g.x + g.vx * dt;
  if (hitsSolid(g, nx, g.y)) { const s = Math.sign(g.vx); while (s !== 0 && !hitsSolid(g, g.x + s, g.y) && Math.abs(nx - g.x) > 1) { g.x += s; nx = g.x + g.vx * dt; if (Math.abs(nx - g.x) < 1) break; } nx = g.x; g.vx = 0; }
  g.x = nx;
  // vertical
  const wasGround = g.onGround; g.onGround = false;
  let ny = g.y + g.vy * dt;
  if (hitsSolid(g, g.x, ny)) {
    const s = Math.sign(g.vy);
    let yy = g.y; while (!hitsSolid(g, g.x, yy + s) && Math.abs(yy - g.y) < 80) yy += s;
    ny = yy; if (s > 0) { g.onGround = true; if (!wasGround && g.vy > 300) ev(g, "land", g.x + W / 2, g.y + H); } g.vy = 0;
  }
  g.y = ny;
  if (g.x < 0) g.x = 0;
  // fell
  if (g.y > g.level.rows * TILE + 120) { respawn(g); return; }
  const box = { x: g.x, y: g.y, w: W, h: H };
  // tiles: stars, spikes, checkpoint, flag, gates
  const c0 = Math.floor((g.x - 8) / TILE), c1 = Math.floor((g.x + W + 8) / TILE), r0 = Math.floor(g.y / TILE), r1 = Math.floor((g.y + H) / TILE);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const v = tileAt(g, c, r); const key = `${c},${r}`;
    if (v === "*" && !g.got.has(key) && overlap(box, { x: c * TILE + 8, y: r * TILE + 8, w: 24, h: 24 })) { g.got.add(key); g.stars++; ev(g, "star", c * TILE + 20, r * TILE + 20); }
    else if (v === "^" && overlap(box, { x: c * TILE + 6, y: r * TILE + 18, w: 28, h: 22 })) hurt(g, c * TILE + 20);
    else if (v === "C" && !g.checkpointsHit.has(c) && overlap(box, { x: c * TILE, y: r * TILE, w: TILE, h: TILE })) { g.checkpointsHit.add(c); g.checkpoint = { x: c * TILE + 6, y: r * TILE - 2 }; ev(g, "checkpoint", c * TILE + 20, r * TILE); }
    else if (v === "F" && overlap(box, { x: c * TILE, y: (r - 2) * TILE, w: TILE, h: 3 * TILE })) { g.phase = "won"; ev(g, "win", c * TILE + 20, r * TILE); return; }
    else if (v === "G") { const gt = gateAt(g, c); const idx = g.gates.indexOf(gt!); if (gt && !gt.open && overlap({ x: g.x - 4, y: g.y, w: W + 8, h: H }, { x: c * TILE, y: r * TILE, w: TILE, h: TILE })) { g.phase = "challenge"; g.gateIndex = idx; g.chosen = []; g.lastFeedback = null; g.vx = 0; ev(g, "challenge", c * TILE, r * TILE); return; } }
  }
  // enemies
  for (const e of g.enemies) {
    if (!e.alive) { e.squash = Math.min(1, e.squash + dt * 4); continue; }
    e.x += e.dir * 55 * dt;
    const aheadC = Math.floor((e.x + (e.dir > 0 ? e.w + 2 : -2)) / TILE), footR = Math.floor((e.y + e.h + 2) / TILE), bodyR = Math.floor((e.y + e.h / 2) / TILE);
    if (solid(g, aheadC, bodyR) || !solid(g, aheadC, footR)) { e.dir = (e.dir * -1) as 1 | -1; e.x += e.dir * 55 * dt * 2; }
    if (overlap(box, e)) {
      if (g.vy > 80 && prevBottom <= e.y + 14) { e.alive = false; g.vy = -440; ev(g, "stomp", e.x + e.w / 2, e.y); }
      else hurt(g, e.x + e.w / 2);
    }
  }
}

export function answer(g: Game, choiceIndex: number) {
  if (g.phase !== "challenge" || g.lastFeedback?.right) return g;
  const gt = g.gates[g.gateIndex]; const c = gt.challenge.choices[choiceIndex]; if (!c || g.chosen.includes(choiceIndex)) return g;
  g.chosen.push(choiceIndex);
  const right = c.points === 3;
  g.lastFeedback = { right, why: { ar: c.whyAr, en: c.whyEn } };
  if (right) { if (gt.firstTry === null) gt.firstTry = gt.wrongs === 0; ev(g, "right", g.x, g.y); }
  else { gt.wrongs += 1; g.wrongTotal += 1; g.hearts = Math.max(1, g.hearts - 1); ev(g, "wrong", g.x, g.y); }
  return g;
}
export function resume(g: Game) {
  if (g.phase !== "challenge") return g;
  const gt = g.gates[g.gateIndex];
  if (g.lastFeedback?.right) { gt.open = true; gt.openT = 0; ev(g, "gate_open", gt.col * TILE, gt.top * TILE); g.phase = "play"; g.gateIndex = -1; g.lastFeedback = null; g.chosen = []; g.x -= 12; }
  else { g.lastFeedback = null; }
  return g;
}
export const summary = (g: Game) => ({ seconds: Math.round(g.time), stars: g.stars, starTotal: g.level.starTotal, firstTry: g.gates.filter((x) => x.firstTry).length, gates: g.gates.length, retries: g.retries, wrong: g.wrongTotal });
