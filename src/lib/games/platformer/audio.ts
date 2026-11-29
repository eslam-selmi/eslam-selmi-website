/** Game audio. Real recorded files (CC0, see public/games/audio/CREDITS.txt). Nothing plays before the player presses a button (browser autoplay rules). */
const BASE = "/games/audio/";
export const SFX = ["jump", "star", "hurt", "stomp", "wrong", "right", "gate", "win", "checkpoint", "land", "respawn"] as const;
export type SfxName = (typeof SFX)[number];
export function createAudio() {
  let ctx: AudioContext | null = null, master: GainNode, musicGain: GainNode, loaded = false, loading: Promise<void> | null = null, music: AudioBufferSourceNode | null = null;
  const bufs = new Map<string, AudioBuffer>(); let volume = 0.8, muted = false, ducked = false, failed = 0;
  const apply = () => { if (!ctx) return; master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.03); musicGain.gain.setTargetAtTime(ducked ? 0.18 : 0.45, ctx.currentTime, 0.2); };
  const load = async (name: string) => { try { const r = await fetch(`${BASE}${name}.mp3`); const a = await r.arrayBuffer(); bufs.set(name, await ctx!.decodeAudioData(a)); } catch { failed++; } };
  return {
    /** Call from a click or key press. Safe to call many times. */
    unlock() {
      if (!ctx) { const C = window.AudioContext || (window as any).webkitAudioContext; if (!C) return Promise.resolve(); ctx = new C(); master = ctx.createGain(); musicGain = ctx.createGain(); musicGain.connect(master); master.connect(ctx.destination); apply(); }
      void ctx.resume();
      loading ??= Promise.all([...SFX, "music"].map(load)).then(() => { loaded = true; });
      return loading;
    },
    play(n: SfxName) { if (!ctx || !bufs.has(n)) return; const s = ctx.createBufferSource(); s.buffer = bufs.get(n)!; const g = ctx.createGain(); g.gain.value = n === "land" ? 0.5 : 1; s.connect(g).connect(master); s.start(); },
    startMusic() { if (!ctx || music || !bufs.has("music")) return; music = ctx.createBufferSource(); music.buffer = bufs.get("music")!; music.loop = true; music.connect(musicGain); music.start(); },
    stopMusic() { try { music?.stop(); } catch { /* already stopped */ } music = null; },
    duck(v: boolean) { ducked = v; apply(); },
    setVolume(v: number) { volume = Math.max(0, Math.min(1, v)); apply(); },
    setMuted(m: boolean) { muted = m; apply(); },
    status: () => ({ loaded, failed, files: bufs.size, musicPlaying: !!music, state: ctx?.state ?? "none" }),
  };
}
