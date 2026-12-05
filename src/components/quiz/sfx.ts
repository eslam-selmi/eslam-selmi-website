let ctx: AudioContext | null = null;
let muted = typeof localStorage !== "undefined" && localStorage.getItem("qz-mute") === "1";
export const isMuted = () => muted;
export const setMuted = (m: boolean) => { muted = m; try { localStorage.setItem("qz-mute", m ? "1" : "0"); } catch {} };
function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.12) {
  if (muted || typeof window === "undefined") return;
  ctx ||= new (window.AudioContext || (window as any).webkitAudioContext)();
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
export const sfx = {
  tick: () => tone(880, 0, 0.08, "square", 0.05),
  lock: () => { tone(520, 0, 0.1, "triangle"); tone(780, 0.08, 0.14, "triangle"); },
  correct: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.22, "triangle")),
  wrong: () => { tone(220, 0, 0.25, "sawtooth", 0.08); tone(165, 0.15, 0.3, "sawtooth", 0.08); },
  fanfare: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.12, 0.35, "triangle", 0.14)),
};
