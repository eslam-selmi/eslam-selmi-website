/** Tiny synthesized sound effects (no audio files). Mute state persists. */
let ctx: AudioContext | null = null;
let muted = typeof localStorage !== "undefined" && localStorage.getItem("mw-muted") === "1";
export const isMuted = () => muted;
export const setMuted = (m: boolean) => {
  muted = m;
  try {
    localStorage.setItem("mw-muted", m ? "1" : "0");
  } catch {
    /* ignore */
  }
};
function tone(
  f: number,
  t0: number,
  dur: number,
  type: OscillatorType = "sine",
  vol = 0.07,
  f2?: number,
) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, ctx.currentTime + t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, ctx.currentTime + t0 + dur);
  g.gain.setValueAtTime(0.0001, ctx.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + t0);
  o.stop(ctx.currentTime + t0 + dur + 0.05);
}
export function sfx(name: "buy" | "deny" | "pick" | "right" | "wrong" | "tick") {
  if (muted) return;
  try {
    ctx = ctx || new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    if (name === "buy") {
      tone(660, 0, 0.12, "triangle");
      tone(990, 0.08, 0.18, "triangle");
    } else if (name === "deny") tone(180, 0, 0.22, "sawtooth", 0.05, 120);
    else if (name === "pick") tone(520, 0, 0.14, "sine", 0.06, 780);
    else if (name === "right") {
      tone(523, 0, 0.16, "triangle");
      tone(659, 0.12, 0.16, "triangle");
      tone(784, 0.24, 0.32, "triangle");
    } else if (name === "wrong") {
      tone(220, 0, 0.3, "sawtooth", 0.05, 140);
      tone(165, 0.18, 0.4, "sawtooth", 0.05, 100);
    } else tone(900, 0, 0.04, "square", 0.025);
  } catch {
    /* audio unavailable */
  }
}
