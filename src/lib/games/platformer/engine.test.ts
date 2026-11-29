import { describe, it, expect } from "vitest";
import { buildLevel1, TILE, GROUND_ROW, COLS } from "./level1";
import { createGame, step, answer, resume, summary, solid, type Game, type Input } from "./engine";
import { SAMPLE_DECK } from "../sampleDeck";

const none: Input = { left: false, right: false, jumpHeld: false, jumpPressed: false };
const mk = () => createGame(buildLevel1(), SAMPLE_DECK, 7);
function settle(g: Game) { for (let i = 0; i < 60; i++) step(g, none); }

describe("level 1 data", () => {
  it("has expected size, 3 gates, 3 checkpoints, a flag, enemies on ground, stars counted", () => {
    const l = buildLevel1();
    expect(l.tiles.length).toBe(15); expect(l.tiles.every((r) => r.length === COLS)).toBe(true);
    expect(l.gates.length).toBe(3); expect(l.checkpoints.length).toBe(3); expect(l.tiles[GROUND_ROW - 1][l.flagCol]).toBe("F");
    expect(l.starTotal).toBe(l.tiles.flat().filter((t) => t === "*").length); expect(l.starTotal).toBeGreaterThan(40);
    for (const e of l.enemies) expect(l.tiles[GROUND_ROW][e.col]).toBe("#");
  });
});
describe("physics", () => {
  it("lands on the ground, runs right, jump goes up then returns", () => {
    const g = mk(); settle(g); expect(g.onGround).toBe(true);
    const y0 = g.y; step(g, { ...none, jumpPressed: true, jumpHeld: true }); let minY = g.y;
    for (let i = 0; i < 80; i++) { step(g, { ...none, jumpHeld: true }); minY = Math.min(minY, g.y); }
    expect(y0 - minY).toBeGreaterThan(80); expect(y0 - minY).toBeLessThan(130); expect(g.onGround).toBe(true);
  });
  it("short press jumps lower than a held press", () => {
    const a = mk(), b = mk(); settle(a); settle(b); const y0 = a.y; let ma = a.y, mb = b.y;
    step(a, { ...none, jumpPressed: true, jumpHeld: true }); step(b, { ...none, jumpPressed: true, jumpHeld: true });
    for (let i = 0; i < 60; i++) { step(a, { ...none, jumpHeld: true }); step(b, none); ma = Math.min(ma, a.y); mb = Math.min(mb, b.y); }
    expect(y0 - mb).toBeLessThan(y0 - ma);
  });
  it("closed gate blocks and opens only after the right answer", () => {
    const g = mk(); settle(g); g.x = 47 * TILE - W() ; settle(g);
    for (let i = 0; i < 60 && g.phase === "play"; i++) step(g, { ...none, right: true });
    expect(g.phase).toBe("challenge"); expect(solid(g, 48, 10)).toBe(true);
    const gt = g.gates[g.gateIndex]; const wrong = gt.challenge.choices.findIndex((c) => c.points !== 3);
    answer(g, wrong); expect(g.lastFeedback?.right).toBe(false); expect(g.hearts).toBe(2); resume(g); expect(g.phase).toBe("challenge");
    answer(g, gt.challenge.choices.findIndex((c) => c.points === 3)); expect(g.lastFeedback?.right).toBe(true); resume(g);
    expect(g.phase).toBe("play"); expect(solid(g, 48, 10)).toBe(false); expect(gt.firstTry).toBe(false);
  });
  it("falling into a pit respawns at the last checkpoint and counts a retry", () => {
    const g = mk(); settle(g); g.x = 23 * TILE; g.y = 12 * TILE; g.vy = 100;
    for (let i = 0; i < 120; i++) step(g, none);
    expect(g.retries).toBe(1); expect(g.x).toBeLessThan(5 * TILE);
  });
  it("spikes cost a heart, with a short protection time", () => {
    const g = mk(); settle(g); g.x = 35 * TILE; g.y = 12 * TILE; step(g, none); expect(g.hearts).toBe(2); step(g, none); expect(g.hearts).toBe(2);
  });
  it("stomping an enemy from above removes it and bounces", () => {
    const g = mk(); settle(g); const e = g.enemies[0]; g.x = e.x + 3; g.y = e.y - 60; g.vy = 300;
    for (let i = 0; i < 20 && e.alive; i++) step(g, none);
    expect(e.alive).toBe(false); expect(g.vy).toBeLessThan(0);
  });
});
function W() { return 26; }

/** A simple bot plays the whole level: proves it can be finished and the flow works end to end. */
describe("full run", () => {
  it("a bot reaches the flag, answering the gates right, with stars collected", () => {
    const g = mk(); let t = 0;
    while (g.phase !== "won" && t < 60 * 240) {
      t++;
      if (g.phase === "challenge") { answer(g, g.gates[g.gateIndex].challenge.choices.findIndex((c) => c.points === 3)); resume(g); continue; }
      const cx = g.x + 26; let jump = false;
      for (let d = 4; d <= 16; d += 6) {
        const c = Math.floor((cx + d) / TILE); const ground = g.level.tiles[GROUND_ROW][c] === "#"; const sp = g.level.tiles[GROUND_ROW - 1][c] === "^";
        if (g.onGround && (!ground || sp)) jump = true;
      }
      if (g.onGround) for (const e of g.enemies) if (e.alive && e.x > g.x && e.x - (g.x + 26) < 100 && e.x - (g.x + 26) > 60) jump = true;
      step(g, { left: false, right: true, jumpHeld: true, jumpPressed: jump && g.onGround });
    }
    expect(g.phase).toBe("won"); const s = summary(g);
    expect(s.gates).toBe(3); expect(s.firstTry).toBe(3); expect(s.seconds).toBeLessThan(200); expect(s.seconds).toBeGreaterThan(15);
    expect(s.stars).toBeGreaterThan(0); expect(g.checkpointsHit.size).toBe(3);
  });
});
