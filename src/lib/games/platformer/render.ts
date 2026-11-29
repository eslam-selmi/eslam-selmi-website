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
    const h = hMin + ((Math.sin(i * 12.9898 + seed) * 43758.5453) % 1 + 1) % 1 * (hMax - hMin); const x = i * wBlock - off;
    ctx.fillStyle = color; ctx.fillRect(x, base - h, wBlock - 8, h + 2);
    ctx.fillStyle = winColor;
    for (let wy = base - h + 14; wy < base - 12; wy += 22) for (let wx = x + 10; wx < x + wBlock - 24; wx += 20) { const on = Math.sin(i * 7 + wy * 0.3 + wx * 0.1 + seed) > 0.1; if (on) ctx.fillRect(wx, wy, 8, 11); }
  }
}
function hills(ctx: CanvasRenderingContext2D, cam: number, speed: number, base: number, amp: number, len: number, color: string) {
  const off = cam * speed; ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, VH);
  for (let x = 0; x <= VW; x += 12) ctx.lineTo(x, base - Math.sin((x + off) / len) * amp - Math.sin((x + off) / (len * 0.37) + 2) * amp * 0.35);
  ctx.lineTo(VW, VH); ctx.closePath(); ctx.fill();
}

export function drawPlayer(ctx: CanvasRenderingContext2D, g: Game, t: number) {
  const cx = g.x + W / 2, by = g.y + H; const moving = Math.abs(g.vx) > 30 && g.onGround; const ph = g.anim * 14;
  const air = !g.onGround; const sy = air ? 1 + Math.max(-0.12, Math.min(0.18, -g.vy / 3500)) : 1 + (moving ? Math.sin(ph * 2) * 0.03 : Math.sin(t * 3) * 0.015); const sx = 1 / sy;
  if (g.inv > 0 && Math.floor(t * 20) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.save(); ctx.translate(cx, by); ctx.scale(g.face * sx, sy);
  // shadow
  ctx.save(); ctx.scale(1, 0.3); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill(); ctx.restore();
  const legA = moving ? Math.sin(ph) * 0.8 : air ? 0.6 : 0;
  const leg = (a: number, col: string) => { ctx.save(); ctx.translate(0, -14); ctx.rotate(a); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-4, 0, 8, 15, 3); ctx.fill(); ctx.fillStyle = "#1b2a41"; ctx.beginPath(); ctx.roundRect(-5, 11, 12, 5, 2); ctx.fill(); ctx.restore(); };
  leg(-legA, "#2b3a55"); 
  // back arm
  const armA = moving ? -Math.sin(ph) * 0.9 : air ? -2.4 : Math.sin(t * 2) * 0.05;
  const arm = (a: number, col: string) => { ctx.save(); ctx.translate(0, -29); ctx.rotate(a); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-3.5, 0, 7, 14, 3); ctx.fill(); ctx.fillStyle = "#f2c9a0"; ctx.beginPath(); ctx.arc(0, 14, 4, 0, 7); ctx.fill(); ctx.restore(); };
  arm(armA, "#0f9d8a");
  // body
  ctx.fillStyle = "#14b8a6"; ctx.beginPath(); ctx.roundRect(-10, -33, 20, 22, 7); ctx.fill();
  ctx.fillStyle = "#0b7f72"; ctx.fillRect(-10, -17, 20, 4);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(1, -30, 7, 9, 2); ctx.fill(); // badge
  ctx.fillStyle = "#ffb703"; ctx.fillRect(3, -28, 3, 2);
  leg(legA, "#35496b");
  // head
  ctx.fillStyle = "#f2c9a0"; ctx.beginPath(); ctx.arc(0, -42, 10, 0, 7); ctx.fill();
  const blink = Math.sin(t * 1.3) > 0.985 ? 0.2 : 1; ctx.fillStyle = "#1b2a41"; ctx.beginPath(); ctx.ellipse(4, -43, 1.8, 2.4 * blink, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8a5a44"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(5, -39, 2.5, 0.2, 2.6); ctx.stroke();
  // hard hat
  ctx.fillStyle = "#ffcf33"; ctx.beginPath(); ctx.arc(0, -46, 11, Math.PI, 0); ctx.fill(); ctx.fillRect(-12, -47, 24, 3.5); ctx.fillStyle = "#e0a800"; ctx.fillRect(-1.5, -57, 3, 8);
  arm(-armA, "#14b8a6");
  ctx.restore(); ctx.globalAlpha = 1;
}
function drawEnemy(ctx: CanvasRenderingContext2D, e: Game["enemies"][number], t: number) {
  const cx = e.x + e.w / 2, by = e.y + e.h; const wob = Math.sin(t * 9 + e.x) * 0.08;
  if (!e.alive) { if (e.squash >= 1) return; ctx.save(); ctx.globalAlpha = 1 - e.squash; ctx.translate(cx, by); ctx.scale(1.5, 0.25); ctx.fillStyle = "#7c4dff"; ctx.beginPath(); ctx.arc(0, -10, 16, 0, 7); ctx.fill(); ctx.restore(); return; }
  ctx.save(); ctx.translate(cx, by); ctx.scale(1 + wob, 1 - wob);
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, 0, 17, 4, 0, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(-4, -24, 3, 0, -16, 20); g.addColorStop(0, "#b794ff"); g.addColorStop(1, "#6a3de8");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-19, -34, 0, -34); ctx.quadraticCurveTo(19, -34, 17, 0); ctx.closePath(); ctx.fill();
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
  const sg = ctx.createRadialGradient(720, 390, 10, 720, 390, 150); sg.addColorStop(0, "rgba(255,240,200,1)"); sg.addColorStop(0.3, "rgba(255,200,130,.7)"); sg.addColorStop(1, "rgba(255,180,120,0)"); ctx.fillStyle = sg; ctx.fillRect(520, 190, 400, 400);
  // clouds
  for (let i = 0; i < 6; i++) { const x = ((i * 260 + t * 12 - cam * 0.08) % (VW + 300) + VW + 300) % (VW + 300) - 150, y = 60 + (i * 53) % 130; ctx.fillStyle = "rgba(255,255,255,.16)"; for (const [dx, dy, r] of [[0, 0, 26], [28, -8, 32], [60, 2, 24], [30, 10, 26]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill(); } }
  skyline(ctx, cam, 0.12, 470, 1, "#16456a", "rgba(255,226,140,.5)", t, 120, 260);
  hills(ctx, cam, 0.25, 500, 26, 160, "#1d7a73");
  skyline(ctx, cam, 0.4, 540, 5, "#134a57", "rgba(255,230,150,.8)", t, 60, 150);
  hills(ctx, cam, 0.55, 555, 20, 110, "#2a9068");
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
  drawPlayer(ctx, g, t);
  for (const p of fx.parts) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); } ctx.globalAlpha = 1;
  ctx.restore();
  // vignette and flash
  const vg = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.45, VW / 2, VH / 2, VH * 0.95); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(5,15,30,.35)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH);
  if (fx.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${fx.flash})`; ctx.fillRect(0, 0, VW, VH); }
}
void GROUND_ROW; void H;
