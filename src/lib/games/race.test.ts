import { describe, it, expect } from "vitest";
import { startGame, pick, next, result, shuffle, validateSetup, activePlayer, type Challenge } from "./race";
const mk = (id: string, pts: (0 | 1 | 2 | 3)[]): Challenge => ({ id, ar: id, en: id, choices: pts.map((p, i) => ({ ar: `c${i}`, en: `c${i}`, points: p, whyAr: "", whyEn: "" })) });
const deck = [mk("a", [3, 1, 0]), mk("b", [0, 3, 1]), mk("c", [1, 0, 3])];
const names: [string[], string[]] = [["Sara", "Omar"], ["Lina"]];
const opts = { rounds: 2, trackLength: 6, seed: 7 };
describe("team race", () => {
  it("rejects bad setup", () => {
    expect(startGame(["A", "A"], names, deck, opts)).toBeNull();
    expect(startGame(["A", "B"], [[], ["x"]], deck, opts)).toBeNull();
    expect(startGame(["A", "B"], names, [], opts)).toBeNull();
    expect(startGame(["A", "B"], names, deck, { ...opts, rounds: 0 })).toBeNull();
    expect(validateSetup([["x"], ["y"]], [" ", "B"]).length).toBe(1);
  });
  it("shuffle is stable and keeps all cards", () => { expect(shuffle([1, 2, 3, 4, 5], 3)).toEqual(shuffle([1, 2, 3, 4, 5], 3)); expect([...shuffle([1, 2, 3, 4, 5], 9)].sort()).toEqual([1, 2, 3, 4, 5]); });
  it("moves the token by the points of the pick and alternates teams", () => {
    let g = startGame(["A", "B"], names, deck, opts)!;
    expect(g.teams[0].players.length).toBe(2); expect(activePlayer(g)).toBe("Sara");
    const best = g.current!.choices.findIndex((c) => c.points === 3);
    g = pick(g, best); expect(g.teams[0].position).toBe(3); expect(g.phase).toBe("result");
    g = next(g); expect(g.turn).toBe(1); expect(g.phase).toBe("pick"); expect(activePlayer(g)).toBe("Lina");
    g = pick(g, g.current!.choices.findIndex((c) => c.points === 0)); expect(g.teams[1].position).toBe(0);
    g = next(g); expect(g.turn).toBe(0); expect(g.round).toBe(2); expect(activePlayer(g)).toBe("Omar");
  });
  it("ignores picks in the wrong phase or an invalid index", () => {
    const g = startGame(["A", "B"], names, deck, opts)!;
    expect(pick(g, 9)).toBe(g); const r = pick(g, 0); expect(pick(r, 0)).toBe(r); expect(next(g)).toBe(g);
  });
  it("finish line ends the game and caps the token", () => {
    let g = startGame(["A", "B"], names, deck, { rounds: 5, trackLength: 4, seed: 1 })!;
    for (let k = 0; k < 2 && g.phase !== "done"; k++) { g = pick(g, g.current!.choices.findIndex((c) => c.points === 3)); if (g.phase === "result") { g = next(g); g = pick(g, g.current!.choices.findIndex((c) => c.points === 0)); if (g.phase === "result") g = next(g); } }
    expect(g.phase).toBe("done"); expect(g.teams[0].position).toBe(4); expect(result(g)).toEqual({ winnerId: 0, reason: "finish" });
  });
  it("after the last round the leader wins, equal positions tie", () => {
    let g = startGame(["A", "B"], names, deck, { rounds: 1, trackLength: 20, seed: 2 })!;
    g = pick(g, g.current!.choices.findIndex((c) => c.points === 3)); g = next(g);
    g = pick(g, g.current!.choices.findIndex((c) => c.points === 1)); g = next(g);
    expect(g.phase).toBe("done"); expect(result(g)).toEqual({ winnerId: 0, reason: "score" });
    let t = startGame(["A", "B"], names, deck, { rounds: 1, trackLength: 20, seed: 2 })!;
    t = pick(t, t.current!.choices.findIndex((c) => c.points === 0)); t = next(t); t = pick(t, t.current!.choices.findIndex((c) => c.points === 0)); t = next(t);
    expect(result(t)).toEqual({ winnerId: null, reason: "tie" });
  });
});
