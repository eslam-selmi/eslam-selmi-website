/** Level 1 "First day on the floor". Built from code so every feature position is checked by tests. 1 tile = 40 px. */
export const TILE = 40;
export const ROWS = 15;
export const COLS = 150;
export const GROUND_ROW = 13; // first solid row of the ground
export type Tile = "." | "#" | "=" | "^" | "*" | "G" | "C" | "F";
export type LevelData = { cols: number; rows: number; tiles: Tile[][]; spawn: { x: number; y: number }; enemies: { col: number }[]; gates: { col: number; top: number; bottom: number }[]; checkpoints: { col: number }[]; flagCol: number; starTotal: number };

export function buildLevel1(): LevelData {
  const t: Tile[][] = Array.from({ length: ROWS }, () => Array<Tile>(COLS).fill("."));
  const put = (c: number, r: number, v: Tile) => { t[r][c] = v; };
  for (let c = 0; c < COLS; c++) for (let r = GROUND_ROW; r < ROWS; r++) put(c, r, "#");
  const pit = (a: number, b: number) => { for (let c = a; c <= b; c++) for (let r = GROUND_ROW; r < ROWS; r++) put(c, r, "."); };
  pit(22, 24); pit(58, 61); pit(76, 78); pit(122, 124);
  const plat = (a: number, b: number, r: number) => { for (let c = a; c <= b; c++) put(c, r, "="); };
  plat(14, 17, 10); plat(26, 29, 9); plat(52, 55, 10); plat(64, 68, 9); plat(80, 83, 10); plat(94, 98, 9); plat(108, 111, 10); plat(126, 129, 9);
  const spike = (a: number, b: number) => { for (let c = a; c <= b; c++) put(c, GROUND_ROW - 1, "^"); };
  spike(35, 36); spike(70, 70); spike(88, 89); spike(116, 117);
  const gate = (c: number) => { for (let r = 8; r <= 12; r++) put(c, r, "G"); };
  gate(48); gate(102); gate(132);
  [40, 82, 112].forEach((c) => put(c, GROUND_ROW - 1, "C"));
  put(144, GROUND_ROW - 1, "F");
  let stars = 0;
  const star = (c: number, r: number) => { if (t[r][c] === ".") { put(c, r, "*"); stars++; } };
  for (let c = 6; c <= 11; c++) star(c, 11);
  for (let c = 14; c <= 17; c++) star(c, 8);
  for (let c = 21; c <= 25; c++) star(c, 8 + (Math.abs(c - 23) === 0 ? 0 : 1));
  for (let c = 26; c <= 29; c++) star(c, 7);
  for (let c = 41; c <= 46; c++) star(c, 11);
  for (let c = 52; c <= 55; c++) star(c, 8);
  for (let c = 57; c <= 62; c++) star(c, 8 + (c === 59 || c === 60 ? 0 : 1));
  for (let c = 64; c <= 68; c++) star(c, 7);
  for (let c = 75; c <= 79; c++) star(c, 8 + (c === 77 ? 0 : 1));
  for (let c = 80; c <= 83; c++) star(c, 8);
  for (let c = 94; c <= 98; c++) star(c, 7);
  for (let c = 106; c <= 111; c++) star(c, 8);
  for (let c = 121; c <= 125; c++) star(c, 8 + (c === 123 ? 0 : 1));
  for (let c = 126; c <= 129; c++) star(c, 7);
  for (let c = 136; c <= 142; c++) star(c, 11);
  return {
    cols: COLS, rows: ROWS, tiles: t, spawn: { x: 3 * TILE, y: (GROUND_ROW - 1) * TILE - 2 },
    enemies: [30, 44, 64, 72, 95, 108, 119, 138].map((col) => ({ col })),
    gates: [48, 102, 132].map((col) => ({ col, top: 8, bottom: 12 })),
    checkpoints: [40, 82, 112].map((col) => ({ col })), flagCol: 144, starTotal: stars,
  };
}
