import { TILE, GROUND_ROW } from "./level1";
import { W, H, type Game } from "./engine";

export const VW = 960, VH = 600;
export type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; g: number };
export type Fx = { parts: Particle[]; shake: number; camX: number; flash: number };
export const newFx = (): Fx => ({ parts: [], shake: 0, camX: 0, flash: 0 });

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
function burst(fx: Fx, x: number, y: number, n: number, colors: string[], spd = 180, up = 120, g = 700, size = 4, life = 0.6) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = rnd(spd * 0.3, spd); fx.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - up, life: life * rnd(0.6, 1.1), max: life, color: colors[i % colors.length], size: rnd(size * 0.6, size * 1.3), g }); }
}
/** Turn game events into particles, shake and flash. Returns the events so a caller can play sounds. */
export function consumeEvents(g: Game, fx: Fx) {
  const evs = g.events.splice(0, g.events.length);
  for (const e of evs) {
    if (e.type === "jump") burst(fx, e.x, e.y, 6, ["#e8dcc4", "#c9b99a"], 70, 20, 200, 3, 0.35);
    if (e.type === "land") burst(fx, e.x, e.y, 8, ["#e8dcc4", "#c9b99a"], 90, 10, 200, 3, 0.35);
    if (e.type === "star") burst(fx, e.x, e.y, 10, ["#ffe27a", "#fff6c9", "#ffb703"], 150, 60, 300, 3, 0.5);
    if (e.type === "hurt") { fx.shake = 0.35; fx.flash = 0.35; burst(fx, e.x, e.y + 20, 14, ["#ff5d5d", "#ffb4b4"], 220, 100, 800, 4, 0.6); }
    if (e.type === "stomp") { fx.shake = 0.12; burst(fx, e.x, e.y + 20, 14, ["#b184ff", "#e5d4ff", "#ffffff"], 200, 80, 700, 4, 0.5); }
    if (e.type === "checkpoint") burst(fx, e.x, e.y, 18, ["#5eead4", "#bff7ee", "#ffffff"], 160, 120, 400, 3, 0.8);
    if (e.type === "gate_open" || e.type === "win") { burst(fx, e.x + 20, e.y + 40, 60, ["#ffe27a", "#5eead4", "#ff8fab", "#8ecae6", "#b8f28b"], 360, 260, 500, 5, 1.4); fx.flash = 0.2; }
    if (e.type === "right") fx.flash = 0.15;
  }
  return evs;
}
export function updateFx(fx: Fx, dt: number) {
  fx.shake = Math.max(0, fx.shake - dt); fx.flash = Math.max(0, fx.flash - dt);
  for (const p of fx.parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  fx.parts = fx.parts.filter((p) => p.life > 0);
}
export function updateCamera(g: Game, fx: Fx, dt: number, snap = false) {
  const target = Math.max(0, Math.min(g.level.cols * TILE - VW, g.x + W / 2 - VW / 2 + g.face * 70 + g.vx * 0.12));
  fx.camX = snap ? target : fx.camX + (target - fx.camX) * Math.min(1, dt * 5);
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, rot: number, fill: string) {
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function skyline(ctx: CanvasRenderingContext2D, cam: number, speed: number, base: number, seed: number, color: string, winColor: string, t: number, hMin: number, hMax: number) {
  const off = cam * speed; const wBlock = 90; const first = Math.floor(off / wBlock) - 1;
  for (let i = first; i < first + VW / wBlock + 4; i++) {
    const h = hMin + (((Math.sin(i * 12.9898 + seed) * 43758.5453) % 1 + 1) % 1) * (hMax - hMin); const x = i * wBlock - off;
    const gr = ctx.createLinearGradient(x, base - h, x + wBlock, base - h); gr.addColorStop(0, color); gr.addColorStop(1, "rgba(8,28,50,.95)"); ctx.fillStyle = gr; ctx.fillRect(x, base - h, wBlock - 8, h + 2);
    ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(x, base - h, 3, h); ctx.fillStyle = "rgba(255,200,140,.12)"; ctx.fillRect(x, base - h, wBlock - 8, 3);
    if (speed < 0.2) rooftop(ctx, i + seed, x, base - h, wBlock - 8, t);
    for (let wy = base - h + 14; wy < base - 12; wy += 22) for (let wx = x + 10; wx < x + wBlock - 24; wx += 20) {
      const on = Math.sin(i * 7 + wy * 0.3 + wx * 0.1 + seed) > 0.1; if (!on) continue;
      ctx.fillStyle = winColor; ctx.fillRect(wx, wy, 8, 11); if (speed < 0.2) { ctx.fillStyle = "rgba(255,226,140,.12)"; ctx.fillRect(wx - 3, wy - 3, 14, 17); }
    }
  }
}
function hills(ctx: CanvasRenderingContext2D, cam: number, speed: number, base: number, amp: number, len: number, color: string) {
  const off = cam * speed; ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, VH);
  for (let x = 0; x <= VW; x += 12) ctx.lineTo(x, base - Math.sin((x + off) / len) * amp - Math.sin((x + off) / (len * 0.37) + 2) * amp * 0.35);
  ctx.lineTo(VW, VH); ctx.closePath(); ctx.fill();
}


const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color.replace("A", String(0.9 * a))); g.addColorStop(1, color.replace("A", "0"));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function rooftop(ctx: CanvasRenderingContext2D, i: number, x: number, top: number, w: number, t: number) {
  const k = hash(i * 3.1);
  if (k < 0.3) { ctx.fillStyle = "#0e3350"; ctx.fillRect(x + w / 2 - 1.5, top - 26, 3, 26); ctx.fillStyle = Math.sin(t * 2 + i) > 0 ? "#ff5d5d" : "#5b1f2b"; ctx.beginPath(); ctx.arc(x + w / 2, top - 27, 2.5, 0, 7); ctx.fill(); }
  else if (k < 0.55) { ctx.fillStyle = "#0e3350"; ctx.fillRect(x + 12, top - 16, 22, 16); ctx.fillRect(x + 10, top - 19, 26, 4); }
  else if (k < 0.7) { ctx.fillStyle = "rgba(255,120,200,.9)"; ctx.shadowColor = "#ff78c8"; ctx.shadowBlur = 14; ctx.fillRect(x + 10, top - 20, 50, 12); ctx.shadowBlur = 0; ctx.fillStyle = "#3b0f2e"; ctx.fillRect(x + 14, top - 17, 42, 6); }
}
function trees(ctx: CanvasRenderingContext2D, cam: number, t: number) {
  const off = cam * 0.7, base = 560, sp = 170; const first = Math.floor(off / sp) - 1;
  for (let i = first; i < first + VW / sp + 3; i++) {
    const x = i * sp - off + hash(i) * 60, h = 90 + hash(i + 9) * 70;
    if (hash(i + 4) < 0.35) { // lamp post
      ctx.fillStyle = "#0b2b3c"; ctx.fillRect(x, base - 110, 5, 110); ctx.fillRect(x - 12, base - 112, 22, 4);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, x - 6, base - 104, 80, "rgba(255,214,130,A)", 0.9); ctx.restore();
      ctx.fillStyle = "#ffe29a"; ctx.beginPath(); ctx.arc(x - 6, base - 106, 4, 0, 7); ctx.fill();
    } else { // round tree
      ctx.fillStyle = "#0c3a3a"; ctx.fillRect(x + 12, base - h * 0.45, 8, h * 0.45);
      const sway = Math.sin(t * 1.2 + i) * 2;
      for (const [dx, dy, r, c] of [[0, 0, 36, "#13605a"], [-22, 14, 26, "#0f5550"], [24, 14, 28, "#106058"], [4, -16, 24, "#1a7a68"]] as [number, number, number, string][]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 16 + dx + sway, base - h * 0.55 + dy, r, 0, 7); ctx.fill(); }
    }
  }
}
function props(ctx: CanvasRenderingContext2D, g: Game, c0: number, c1: number, t: number) {
  for (let c = c0; c <= c1; c++) {
    if (g.level.tiles[GROUND_ROW][c] !== "#" || g.level.tiles[GROUND_ROW - 1][c] !== ".") continue;
    const k = hash(c * 1.7), x = c * TILE, y = GROUND_ROW * TILE;
    if (k < 0.12) { ctx.fillStyle = "#2f9d57"; for (const [dx, r] of [[6, 11], [18, 15], [30, 10]]) { ctx.beginPath(); ctx.arc(x + dx, y - 6, r, Math.PI, 0); ctx.fill(); } ctx.fillStyle = "#47c46f"; ctx.beginPath(); ctx.arc(x + 16, y - 14, 7, Math.PI, 0); ctx.fill(); }
    else if (k < 0.2) { for (let f = 0; f < 3; f++) { const fx = x + 6 + f * 12, sw = Math.sin(t * 2 + c + f) * 2; ctx.strokeStyle = "#2f9d57"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, y); ctx.quadraticCurveTo(fx + sw, y - 8, fx + sw, y - 14); ctx.stroke(); ctx.fillStyle = ["#ff8fab", "#ffd166", "#bde0fe"][f]; ctx.beginPath(); ctx.arc(fx + sw, y - 15, 3.4, 0, 7); ctx.fill(); ctx.fillStyle = "#fff6c9"; ctx.beginPath(); ctx.arc(fx + sw, y - 15, 1.2, 0, 7); ctx.fill(); } }
    else if (k < 0.26) { ctx.fillStyle = "#b9782f"; ctx.fillRect(x + 4, y - 26, 28, 26); ctx.strokeStyle = "#7a4b1a"; ctx.lineWidth = 2.5; ctx.strokeRect(x + 5.5, y - 24.5, 25, 23); ctx.beginPath(); ctx.moveTo(x + 6, y - 24); ctx.lineTo(x + 30, y - 2); ctx.moveTo(x + 30, y - 24); ctx.lineTo(x + 6, y - 2); ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.fillRect(x + 4, y - 26, 28, 4); }
    else if (k < 0.3) { ctx.fillStyle = "#8e9aaf"; ctx.beginPath(); ctx.ellipse(x + 14, y - 5, 12, 8, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#b8c0d0"; ctx.beginPath(); ctx.ellipse(x + 11, y - 8, 6, 3, 0, Math.PI, 0); ctx.fill(); }
    else if (k < 0.34) { ctx.fillStyle = "#ff8a3d"; ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.lineTo(x + 16, y - 26); ctx.lineTo(x + 22, y); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(x + 12, y - 16, 8, 4); ctx.fillStyle = "#3a2a1a"; ctx.fillRect(x + 6, y - 2, 20, 3); }
  }
}
function foreground(ctx: CanvasRenderingContext2D, g: Game, cam: number, c0: number, c1: number, t: number) {
  // grass blades in front of the ground edge
  for (let c = c0; c <= c1; c++) {
    if (g.level.tiles[GROUND_ROW][c] !== "#") continue;
    for (let b = 0; b < 4; b++) {
      const x = c * TILE + b * 10 + hash(c * 7 + b) * 6, y = GROUND_ROW * TILE + 2, sw = Math.sin(t * 2.2 + x * 0.05) * 3 + (Math.abs(g.x - x) < 40 ? Math.sign(x - g.x) * 3 : 0);
      ctx.strokeStyle = b % 2 ? "#7ee08f" : "#46b86a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw * 0.5, y - 7, x + sw, y - 12 - hash(c + b) * 5); ctx.stroke();
    }
  }
}
function foregroundLeaves(ctx: CanvasRenderingContext2D, cam: number, t: number) {
  const off = cam * 1.35, sp = 520; const first = Math.floor(off / sp) - 1;
  for (let i = first; i < first + 4; i++) {
    const x = i * sp - off + hash(i + 2) * 200; if (hash(i + 5) < 0.4) continue; const sway = Math.sin(t * 1.4 + i) * 5;
    ctx.fillStyle = "rgba(6,38,44,.85)"; for (let l = 0; l < 5; l++) { ctx.save(); ctx.translate(x, VH + 8); ctx.rotate(-1.1 + l * 0.5 + sway * 0.01); ctx.beginPath(); ctx.ellipse(0, -52, 16, 62, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }
}
function fireflies(ctx: CanvasRenderingContext2D, cam: number, t: number) {
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 26; i++) {
    const px = ((hash(i) * 1400 + Math.sin(t * 0.4 + i) * 40 - cam * (0.6 + hash(i + 3) * 0.5)) % 1100 + 1100) % 1100 - 70, py = 300 + hash(i + 8) * 250 + Math.sin(t * 0.8 + i * 2) * 26;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i)); glow(ctx, px, py, 16, "rgba(255,240,150,A)", a);
  }
  ctx.restore();
}
function lightShafts(ctx: CanvasRenderingContext2D, cam: number, t: number) {
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 4; i++) { const x0 = 560 + i * 90 - (cam * 0.05) % 90, a = 0.05 + 0.025 * Math.sin(t * 0.6 + i); ctx.fillStyle = `rgba(255,214,150,${a})`; ctx.beginPath(); ctx.moveTo(x0 + 60, 380); ctx.lineTo(x0 + 120, 380); ctx.lineTo(x0 - 160, VH); ctx.lineTo(x0 - 300, VH); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

export function drawPlayer(ctx: CanvasRenderingContext2D, g: Game, t: number) {
  const cx = g.x + W / 2, by = g.y + H; const speed = Math.abs(g.vx); const moving = speed > 30 && g.onGround; const ph = g.anim * (8 + speed / 28);
  const air = !g.onGround; const sy = air ? 1 + Math.max(-0.14, Math.min(0.2, -g.vy / 3200)) : 1 + (moving ? Math.abs(Math.sin(ph)) * -0.05 : Math.sin(t * 2.4) * 0.018); const sx = 1 / sy;
  const OUT = "#10202f";
  if (speed > 200 && g.onGround) { ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = "#e8fffb"; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const yy = by - 8 - i * 9; ctx.beginPath(); ctx.moveTo(cx - g.face * 18, yy); ctx.lineTo(cx - g.face * (36 + i * 6), yy); ctx.stroke(); } ctx.restore(); }
  if (g.inv > 0 && Math.floor(t * 20) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.save(); ctx.translate(cx, by); ctx.scale(g.face * sx, sy); ctx.rotate(moving ? 0.07 : air ? Math.max(-0.12, Math.min(0.14, g.vy / 5000)) : 0); ctx.lineJoin = "round"; ctx.lineWidth = 2; ctx.strokeStyle = OUT;
  ctx.save(); ctx.scale(1, 0.3); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill(); ctx.restore();
  const bob = moving ? -Math.abs(Math.sin(ph)) * 2.5 : Math.sin(t * 2.4) * 0.8; ctx.translate(0, bob);
  const legA = moving ? Math.sin(ph) * 0.95 : air ? (g.vy < 0 ? 0.75 : 0.35) : 0;
  const leg = (a: number, col: string, shoe: string) => { ctx.save(); ctx.translate(0, -14); ctx.rotate(a); const gr = ctx.createLinearGradient(-4, 0, 4, 0); gr.addColorStop(0, col); gr.addColorStop(1, "#1d2c47"); ctx.fillStyle = gr; ctx.beginPath(); ctx.roundRect(-4.5, 0, 9, 15, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = shoe; ctx.beginPath(); ctx.roundRect(-5, 11, 14, 6, 3); ctx.fill(); ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fillRect(-4, 15, 12, 1.6); ctx.restore(); };
  leg(-legA, "#31456a", "#b8470f");
  const armA = moving ? -Math.sin(ph) * 1.0 : air ? -2.5 : Math.sin(t * 2) * 0.06;
  const arm = (a: number, col: string) => { ctx.save(); ctx.translate(0, -29); ctx.rotate(a); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-4, 0, 8, 14, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#f6cfa5"; ctx.beginPath(); ctx.arc(0, 15, 4.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); };
  arm(armA, "#0e8c7c");
  // body with shading
  const bg = ctx.createLinearGradient(-11, -34, 11, -12); bg.addColorStop(0, "#2dd4bf"); bg.addColorStop(1, "#0d8f80"); ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-11, -34, 22, 23, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffcf33"; ctx.fillRect(-11, -26, 22, 3.2); ctx.fillStyle = "#e8f8f5"; ctx.fillRect(-11, -25.6, 22, 0.9); // safety vest stripe
  ctx.fillStyle = "#0b6f63"; ctx.fillRect(-11, -16, 22, 4.5);
  ctx.fillStyle = "#c9302c"; ctx.fillRect(-1, -34, 2.4, 11); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(2, -22, 8, 7, 1.5); ctx.fill(); ctx.stroke(); // lanyard and badge
  leg(legA, "#3b5078", "#d9581a");
  // head
  const hg = ctx.createRadialGradient(-2, -45, 2, 0, -42, 12); hg.addColorStop(0, "#ffe0bd"); hg.addColorStop(1, "#e9b78a"); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -42, 10.5, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e9b78a"; ctx.beginPath(); ctx.arc(-9.5, -41, 2.6, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#3b2a22"; ctx.beginPath(); ctx.moveTo(-10, -45); ctx.quadraticCurveTo(-8, -52, 0, -50); ctx.lineTo(0, -45); ctx.fill();
  const blink = Math.sin(t * 1.3) > 0.985 ? 0.2 : 1; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(4.2, -43, 3, 3.4 * blink, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#1b2a41"; ctx.beginPath(); ctx.ellipse(5.2, -43, 1.7, 2.3 * blink, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#3b2a22"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(1.5, -47.5); ctx.lineTo(7.5, -46.5 - (air && g.vy < 0 ? 1.5 : 0)); ctx.stroke();
  ctx.strokeStyle = "#8a4a3a"; ctx.beginPath(); if (air) { ctx.ellipse(5.5, -37.5, 2, 2.4, 0, 0, 7); } else { ctx.arc(5, -39, 3, 0.15, 2.5); } ctx.stroke(); ctx.strokeStyle = OUT; ctx.lineWidth = 2;
  // hard hat with highlight
  const hh = ctx.createLinearGradient(-11, -58, 11, -46); hh.addColorStop(0, "#ffe066"); hh.addColorStop(1, "#f2a900"); ctx.fillStyle = hh; ctx.beginPath(); ctx.arc(0, -46, 11.5, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-13.5, -47.5, 27, 4, 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e09b00"; ctx.fillRect(-1.8, -57.5, 3.6, 9); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.ellipse(-4.5, -52, 3.2, 1.6, -0.5, 0, 7); ctx.fill();
  arm(-armA, "#2dd4bf");
  // rim light
  ctx.strokeStyle = "rgba(255,226,170,.55)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -42, 10.5, -0.9, 0.5); ctx.stroke();
  ctx.restore(); ctx.globalAlpha = 1;
}
function drawEnemy(ctx: CanvasRenderingContext2D, e: Game["enemies"][number], t: number) {
  const cx = e.x + e.w / 2, by = e.y + e.h; const wob = Math.sin(t * 9 + e.x) * 0.08;
  if (!e.alive) { if (e.squash >= 1) return; ctx.save(); ctx.globalAlpha = 1 - e.squash; ctx.translate(cx, by); ctx.scale(1.5, 0.25); ctx.fillStyle = "#7c4dff"; ctx.beginPath(); ctx.arc(0, -10, 16, 0, 7); ctx.fill(); ctx.restore(); return; }
  ctx.save(); ctx.translate(cx, by); ctx.scale(1 + wob, 1 - wob);
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, 0, 17, 4, 0, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(-4, -24, 3, 0, -16, 20); g.addColorStop(0, "#b794ff"); g.addColorStop(1, "#6a3de8");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-19, -34, 0, -34); ctx.quadraticCurveTo(19, -34, 17, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#1b1030"; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(-7, -27, 5, 3, -0.6, 0, 7); ctx.fill(); const fl = Math.sin(t * 12 + e.x) * 2; ctx.fillStyle = "#4a23b5"; ctx.beginPath(); ctx.ellipse(-8, 1, 7, 3.5 + fl * 0.4, 0, 0, 7); ctx.ellipse(8, 1, 7, 3.5 - fl * 0.4, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff"; for (const s of [-6, 6]) { ctx.beginPath(); ctx.arc(s + e.dir * 3, -20, 5, 0, 7); ctx.fill(); ctx.fillStyle = "#1b1030"; ctx.beginPath(); ctx.arc(s + e.dir * 5, -19, 2.4, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; }
  ctx.strokeStyle = "#1b1030"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-11, -28); ctx.lineTo(-2, -24); ctx.moveTo(11, -28); ctx.lineTo(2, -24); ctx.stroke();
  ctx.fillStyle = "#1b1030"; ctx.fillRect(-5, -9, 10, 2.5);
  ctx.restore();
}

export function draw(ctx: CanvasRenderingContext2D, g: Game, fx: Fx, t: number) {
  const cam = fx.camX; const sh = fx.shake > 0 ? fx.shake * 18 : 0;
  ctx.save(); ctx.clearRect(0, 0, VW, VH);
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, VH); sky.addColorStop(0, "#0b2a4a"); sky.addColorStop(0.5, "#1c6e8c"); sky.addColorStop(0.85, "#f4b183"); sky.addColorStop(1, "#ffd9a0"); ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);
  // stars in the sky and sun
  ctx.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 40; i++) { const x = (i * 197 + 31) % VW, y = (i * 83) % 260; ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t * 1.5 + i)); ctx.fillRect(x - cam * 0.01 % VW, y, 2, 2); } ctx.globalAlpha = 1;
  const au = ctx.createLinearGradient(0, 40, VW, 220); au.addColorStop(0, "rgba(94,234,212,0)"); au.addColorStop(0.5, `rgba(94,234,212,${0.13 + 0.05 * Math.sin(t * 0.5)})`); au.addColorStop(1, "rgba(180,140,255,0)"); ctx.fillStyle = au; ctx.beginPath(); ctx.moveTo(0, 120); for (let x = 0; x <= VW; x += 40) ctx.lineTo(x, 90 + Math.sin(x * 0.012 + t * 0.4) * 36); ctx.lineTo(VW, 250); ctx.lineTo(0, 250); ctx.fill();
  ctx.save(); ctx.fillStyle = "#fff4d6"; ctx.shadowColor = "#fff4d6"; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(170, 110, 34, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = "rgba(200,190,160,.5)"; for (const [dx, dy, r] of [[-10, -6, 8], [12, 10, 6], [4, -14, 4]]) { ctx.beginPath(); ctx.arc(170 + dx, 110 + dy, r, 0, 7); ctx.fill(); } ctx.restore();
  const sg = ctx.createRadialGradient(720, 390, 10, 720, 390, 150); sg.addColorStop(0, "rgba(255,240,200,1)"); sg.addColorStop(0.3, "rgba(255,200,130,.7)"); sg.addColorStop(1, "rgba(255,180,120,0)"); ctx.fillStyle = sg; ctx.fillRect(520, 190, 400, 400);
  // clouds
  for (let i = 0; i < 6; i++) { const x = ((i * 260 + t * 12 - cam * 0.08) % (VW + 300) + VW + 300) % (VW + 300) - 150, y = 60 + (i * 53) % 130; ctx.fillStyle = "rgba(255,255,255,.16)"; for (const [dx, dy, r] of [[0, 0, 26], [28, -8, 32], [60, 2, 24], [30, 10, 26]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill(); } }
  skyline(ctx, cam, 0.12, 470, 1, "#16456a", "rgba(255,226,140,.5)", t, 120, 260);
  hills(ctx, cam, 0.25, 500, 26, 160, "#1d7a73");
  skyline(ctx, cam, 0.4, 540, 5, "#134a57", "rgba(255,230,150,.8)", t, 60, 150);
  hills(ctx, cam, 0.55, 555, 20, 110, "#2a9068");
  lightShafts(ctx, cam, t); trees(ctx, cam, t);
  ctx.translate(-Math.round(cam) + (Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
  const l = g.level; const c0 = Math.max(0, Math.floor(cam / TILE) - 1), c1 = Math.min(l.cols - 1, Math.ceil((cam + VW) / TILE) + 1);
  for (let r = 0; r < l.rows; r++) for (let c = c0; c <= c1; c++) {
    const v = l.tiles[r][c]; const x = c * TILE, y = r * TILE;
    if (v === "#") {
      const top = r === 0 || l.tiles[r - 1][c] !== "#"; ctx.fillStyle = (r + c) % 2 ? "#7a4b2e" : "#82502f"; ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(x, y + TILE - 3, TILE, 3); ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fillRect(x + 6, y + 10, 7, 4); ctx.fillRect(x + 24, y + 24, 8, 4);
      if (top) { ctx.fillStyle = "#4cc26b"; ctx.fillRect(x, y, TILE, 9); ctx.fillStyle = "#86e69a"; ctx.fillRect(x, y, TILE, 3); ctx.fillStyle = "#4cc26b"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + k * 10 + 2, y + 9); ctx.lineTo(x + k * 10 + 6, y + 15); ctx.lineTo(x + k * 10 + 10, y + 9); ctx.fill(); } }
    } else if (v === "=") {
      ctx.fillStyle = "#3b4a63"; ctx.fillRect(x, y, TILE, 16); ctx.fillStyle = "#5d7191"; ctx.fillRect(x, y, TILE, 5); ctx.fillStyle = "#222c3f"; ctx.fillRect(x, y + 13, TILE, 3);
      ctx.fillStyle = "#c8d3e6"; ctx.beginPath(); ctx.arc(x + 8, y + 9, 2, 0, 7); ctx.arc(x + 32, y + 9, 2, 0, 7); ctx.fill();
    } else if (v === "*" && !g.got.has(`${c},${r}`)) {
      const bob = Math.sin(t * 3 + c) * 3; const sx = Math.cos(t * 3 + c * 0.7); ctx.save(); ctx.translate(x + 20, y + 20 + bob); ctx.scale(Math.max(0.25, Math.abs(sx)), 1);
      ctx.shadowColor = "#ffd84a"; ctx.shadowBlur = 14; star(ctx, 0, 0, 12, 0, "#ffd23f"); ctx.shadowBlur = 0; star(ctx, 0, 0, 6, 0, "#fff0a8"); ctx.restore();
    } else if (v === "^") {
      for (let k = 0; k < 2; k++) { ctx.fillStyle = "#d94f4f"; ctx.beginPath(); ctx.moveTo(x + k * 20 + 1, y + TILE); ctx.lineTo(x + k * 20 + 10, y + 16); ctx.lineTo(x + k * 20 + 19, y + TILE); ctx.fill(); ctx.fillStyle = "#ffb0b0"; ctx.beginPath(); ctx.moveTo(x + k * 20 + 10, y + 16); ctx.lineTo(x + k * 20 + 14, y + 30); ctx.lineTo(x + k * 20 + 10, y + 30); ctx.fill(); }
    } else if (v === "C") {
      const on = g.checkpointsHit.has(c); ctx.fillStyle = "#cfd8e6"; ctx.fillRect(x + 18, y - 40, 4, 80); ctx.fillStyle = on ? "#5eead4" : "#7b8794"; ctx.shadowColor = on ? "#5eead4" : "transparent"; ctx.shadowBlur = on ? 22 : 0; ctx.beginPath(); ctx.arc(x + 20, y - 44, 9, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      if (on) { ctx.fillStyle = "rgba(94,234,212,.18)"; ctx.beginPath(); ctx.moveTo(x + 20, y - 40); ctx.lineTo(x - 20, y + 40); ctx.lineTo(x + 60, y + 40); ctx.fill(); }
    } else if (v === "F") {
      ctx.fillStyle = "#e8eef7"; ctx.fillRect(x + 18, y - 3 * TILE + 20, 5, 3 * TILE); ctx.fillStyle = "#ffcf33"; ctx.beginPath(); ctx.arc(x + 20, y - 3 * TILE + 18, 6, 0, 7); ctx.fill();
      ctx.fillStyle = "#ff5d73"; ctx.beginPath(); ctx.moveTo(x + 23, y - 3 * TILE + 26); for (let k = 0; k <= 44; k += 4) ctx.lineTo(x + 23 + k, y - 3 * TILE + 26 + Math.sin(t * 6 + k * 0.2) * 4 + k * 0.1); for (let k = 44; k >= 0; k -= 4) ctx.lineTo(x + 23 + k, y - 3 * TILE + 52 + Math.sin(t * 6 + k * 0.2) * 4); ctx.closePath(); ctx.fill();
    }
  }
  props(ctx, g, c0, c1, t);
  // gates
  for (const gt of g.gates) {
    const x = gt.col * TILE, top = gt.top * TILE, h = (gt.bottom - gt.top + 1) * TILE; const lift = gt.openT * (h - 6); if (gt.openT >= 1) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(x - 4, top, TILE + 8, h); ctx.clip(); ctx.translate(0, -lift);
    ctx.fillStyle = "#44546f"; ctx.fillRect(x, top, TILE, h); ctx.fillStyle = "#5e7396"; for (let yy = top + 6; yy < top + h; yy += 20) ctx.fillRect(x + 2, yy, TILE - 4, 3);
    ctx.fillStyle = "#222c3f"; ctx.fillRect(x, top, 4, h); ctx.fillRect(x + TILE - 4, top, 4, h);
    const pulse = 0.6 + 0.4 * Math.sin(t * 4); ctx.fillStyle = `rgba(255,207,51,${pulse})`; ctx.shadowColor = "#ffcf33"; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(x + 20, top + h / 2, 13, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = "#1b2a41"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", x + 20, top + h / 2 + 1);
    ctx.restore();
  }
  for (const e of g.enemies) drawEnemy(ctx, e, t);
  // warm light around the player and ambient light on lit objects
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, g.x + W / 2, g.y + H / 2, 130, "rgba(255,220,150,A)", 0.35);
  for (const gt of g.gates) if (gt.openT < 1) glow(ctx, gt.col * TILE + 20, (gt.top + 2.5) * TILE, 110, "rgba(255,207,51,A)", 0.5);
  ctx.restore();
  drawPlayer(ctx, g, t);
  foreground(ctx, g, cam, c0, c1, t);
  for (const p of fx.parts) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); } ctx.globalAlpha = 1;
  ctx.restore();
  fireflies(ctx, cam, t); foregroundLeaves(ctx, cam, t);
  // vignette and flash
  const vg = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.45, VW / 2, VH / 2, VH * 0.95); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(5,15,30,.35)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH);
  if (fx.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${fx.flash})`; ctx.fillRect(0, 0, VW, VH); }
}
void GROUND_ROW; void H;
