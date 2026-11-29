import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, Star, Pause, Play, Volume2, VolumeX, Lock, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { buildLevel1 } from "@/lib/games/platformer/level1";
import { createGame, step, answer, resume, summary, type Game, type Input } from "@/lib/games/platformer/engine";
import { draw, newFx, consumeEvents, updateFx, updateCamera, VW, VH, type Fx } from "@/lib/games/platformer/render";
import { SAMPLE_DECK, LEARNING_GOAL, DEBRIEF } from "@/lib/games/sampleDeck";

type Screen = "menu" | "play" | "paused" | "end";
function makeSound() {
  let ctx: AudioContext | null = null;
  const tone = (f: number, d: number, type: OscillatorType = "square", v = 0.05, slide = 0, delay = 0) => {
    try {
      ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain(); const t0 = ctx.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.linearRampToValueAtTime(f + slide, t0 + d);
      g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + d);
    } catch { /* sound is optional */ }
  };
  return (name: string) => {
    if (name === "jump") tone(330, 0.16, "square", 0.04, 280);
    else if (name === "star") { tone(880, 0.08, "triangle", 0.06); tone(1320, 0.12, "triangle", 0.06, 0, 0.07); }
    else if (name === "hurt") tone(220, 0.3, "sawtooth", 0.06, -150);
    else if (name === "stomp") tone(180, 0.15, "square", 0.06, 200);
    else if (name === "checkpoint") [523, 659, 784].forEach((f, i) => tone(f, 0.15, "triangle", 0.06, 0, i * 0.09));
    else if (name === "right" || name === "gate_open") [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, "triangle", 0.06, 0, i * 0.1));
    else if (name === "wrong") tone(160, 0.3, "sawtooth", 0.05, -60);
    else if (name === "win") [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.25, "triangle", 0.07, 0, i * 0.12));
    else if (name === "land") tone(120, 0.08, "sine", 0.05);
  };
}

export default function PlatformerGame() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const canvasRef = useRef<HTMLCanvasElement>(null); const wrapRef = useRef<HTMLDivElement>(null);
  const gRef = useRef<Game>(createGame(buildLevel1(), SAMPLE_DECK, 1)); const fxRef = useRef<Fx>(newFx());
  const keys = useRef({ left: false, right: false, jump: false, jumpPressed: false }); const screenRef = useRef<Screen>("menu");
  const sound = useRef(makeSound()); const muted = useRef(false);
  const [screen, setScreen] = useState<Screen>("menu"); const [, tick] = useState(0); const [mute, setMute] = useState(false); const [fullscreen, setFs] = useState(false);
  const go = (s: Screen) => { screenRef.current = s; setScreen(s); };
  const start = useCallback(() => {
    gRef.current = createGame(buildLevel1(), SAMPLE_DECK, Date.now() % 100000); fxRef.current = newFx(); updateCamera(gRef.current, fxRef.current, 0, true); keys.current = { left: false, right: false, jump: false, jumpPressed: false }; go("play");
  }, []);

  useEffect(() => {
    const c = canvasRef.current!; const ctx = c.getContext("2d")!; let raf = 0, last = performance.now(), acc = 0, hudT = 0, time = 0;
    const resize = () => { const w = c.clientWidth; const dpr = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(w * dpr); c.height = Math.round((w * VH * dpr) / VW); };
    resize(); const ro = new ResizeObserver(resize); ro.observe(c);
    updateCamera(gRef.current, fxRef.current, 0, true);
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now; time += dt; const g = gRef.current, fx = fxRef.current;
      if (screenRef.current === "play") {
        acc += dt;
        while (acc >= 1 / 60) {
          const k = keys.current; const inp: Input = { left: k.left, right: k.right, jumpHeld: k.jump, jumpPressed: k.jumpPressed }; k.jumpPressed = false;
          step(g, inp, 1 / 60); updateFx(fx, 1 / 60); acc -= 1 / 60;
          for (const e of consumeEvents(g, fx)) if (!muted.current) sound.current(e.type);
        }
        updateCamera(g, fx, dt);
        if (g.phase === "won") { go("end"); tick((n) => n + 1); }
        else if (g.phase === "challenge" && hudT === 0) hudT = 1;
      } else if (screenRef.current === "menu") { g.anim += dt; updateFx(fx, dt); }
      else updateFx(fx, dt);
      const s = c.width / VW; ctx.setTransform(s, 0, 0, s, 0, 0); draw(ctx, g, fx, time);
      hudT += dt; if (hudT > 0.12) { hudT = 0; tick((n) => n + 1); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const down = (e: KeyboardEvent, v: boolean) => {
      const k = keys.current; const code = e.code;
      if (["ArrowLeft", "KeyA"].includes(code)) { k.left = v; e.preventDefault(); }
      else if (["ArrowRight", "KeyD"].includes(code)) { k.right = v; e.preventDefault(); }
      else if (["ArrowUp", "KeyW", "Space"].includes(code)) { if (v && !k.jump && screenRef.current === "play") k.jumpPressed = true; k.jump = v; if (screenRef.current !== "menu" || code !== "Space") e.preventDefault(); }
      else if (v && (code === "KeyP" || code === "Escape")) { if (screenRef.current === "play" && gRef.current.phase === "play") go("paused"); else if (screenRef.current === "paused") go("play"); }
      else if (v && /^Digit[1-3]$/.test(code) && gRef.current.phase === "challenge") { answer(gRef.current, Number(code.slice(5)) - 1); if (!muted.current) sound.current(gRef.current.lastFeedback?.right ? "right" : "wrong"); tick((n) => n + 1); }
    };
    const kd = (e: KeyboardEvent) => down(e, true), ku = (e: KeyboardEvent) => down(e, false);
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
  }, []);

  const g = gRef.current; const s = summary(g); const challenge = g.phase === "challenge" ? g.gates[g.gateIndex].challenge : null;
  const touch = (name: "left" | "right" | "jump", v: boolean) => { const k = keys.current; if (name === "jump") { if (v && !k.jump) k.jumpPressed = true; k.jump = v; } else k[name] = v; };
  const tb = (name: "left" | "right" | "jump", Icon: typeof ArrowLeft, label: string, cls = "") => (
    <button type="button" aria-label={label} className={`touch-none select-none rounded-full border-2 border-white/60 bg-black/40 p-2.5 text-white sm:p-4 active:bg-white/30 ${cls}`}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); touch(name, true); }} onPointerUp={() => touch(name, false)} onPointerCancel={() => touch(name, false)} onPointerLeave={() => touch(name, false)}><Icon className="size-5 sm:size-7" /></button>
  );
  const tbd = (name: "left" | "right" | "jump", Icon: typeof ArrowLeft, label: string, cls = "") => (
    <button type="button" aria-label={label} className={`touch-none select-none rounded-full border-2 border-foreground/40 bg-foreground/10 p-4 active:bg-foreground/25 ${cls}`}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); touch(name, true); }} onPointerUp={() => touch(name, false)} onPointerCancel={() => touch(name, false)} onPointerLeave={() => touch(name, false)}><Icon className="size-7" /></button>
  );
  const toggleFs = () => { const el = wrapRef.current; if (!el) return; if (document.fullscreenElement) { void document.exitFullscreen(); setFs(false); } else { void el.requestFullscreen?.(); setFs(true); } };
  const fmt = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
  return (
    <div className="space-y-4" dir={ar ? "rtl" : "ltr"}>
      <div ref={wrapRef} className="relative mx-auto w-full max-w-[1100px] overflow-hidden rounded-2xl border-2 border-foreground/20 bg-[#0b2a4a] shadow-xl" style={{ aspectRatio: `${VW} / ${VH}` }}>
        <canvas ref={canvasRef} className="block h-full w-full" role="img" aria-label={t("لعبة منصات: المستوى الأول", "Platform game: level 1")} />
        {screen !== "menu" && (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-1 p-1.5 text-white sm:gap-2 sm:p-3" dir="ltr">
            <div className="flex items-center gap-1 rounded-full bg-black/45 px-2 py-1 sm:px-3 sm:py-1.5">{[0, 1, 2].map((i) => <Heart key={i} className={`size-4 sm:size-5 ${i < g.hearts ? "fill-rose-500 text-rose-500" : "text-white/40"}`} />)}</div>
            <div className="flex items-center gap-2 rounded-full bg-black/45 px-2 py-1 text-xs font-extrabold sm:gap-3 sm:px-3 sm:py-1.5 sm:text-sm"><span className="inline-flex items-center gap-1"><Star className="size-4 fill-yellow-300 text-yellow-300" /><bdi>{g.stars}/{g.level.starTotal}</bdi></span><span><bdi>{fmt(Math.floor(g.time))}</bdi></span><span className="hidden text-white/90 sm:inline">{t("بوابات", "Gates")} <bdi>{g.gates.filter((x) => x.open).length}/{g.gates.length}</bdi></span></div>
            <div className="pointer-events-auto flex gap-2">
              <button type="button" aria-label={t("كتم الصوت", "Mute")} onClick={() => { muted.current = !muted.current; setMute(muted.current); }} className="rounded-full bg-black/45 p-1.5 text-white sm:p-2">{mute ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}</button>
              <button type="button" aria-label={t("إيقاف مؤقت", "Pause")} onClick={() => go(screen === "paused" ? "play" : "paused")} className="rounded-full bg-black/45 p-1.5 text-white sm:p-2">{screen === "paused" ? <Play className="size-5" /> : <Pause className="size-5" />}</button>
              <button type="button" aria-label={t("ملء الشاشة", "Full screen")} onClick={toggleFs} className="hidden rounded-full bg-black/45 px-3 py-1 text-xs font-bold text-white sm:block [@media(pointer:coarse)]:block">{fullscreen ? t("خروج", "Exit") : t("ملء الشاشة", "Full")}</button>
            </div>
          </div>
        )}
        {screen === "play" && fullscreen && (
          <div className="absolute inset-x-0 bottom-3 hidden justify-between px-4 [@media(pointer:coarse)]:flex" dir="ltr">
            <div className="flex gap-3">{tb("left", ArrowLeft, t("يسار", "Left"))}{tb("right", ArrowRight, t("يمين", "Right"))}</div>{tb("jump", ArrowUp, t("قفز", "Jump"), "px-4 sm:px-6")}
          </div>
        )}
        {screen === "menu" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-b from-black/55 via-black/25 to-black/60 p-4 text-center text-white">
            <div className="text-xs font-bold uppercase tracking-widest text-yellow-300">{t("نموذج أول", "First prototype")}</div>
            <h2 className="text-4xl font-black drop-shadow sm:text-6xl">{t("المتدرب في أول يوم", "First Day on the Floor")}</h2>
            <p className="max-w-xl text-sm text-white/90 sm:text-base">{t("اجمع النجوم، اقفز فوق الأخطاء، وافتح كل بوابة بإجابة صحيحة عن موقف عمل.", "Collect stars, jump over the mistakes, and open each gate with the right answer to a work situation.")}</p>
            <Button type="button" size="lg" onClick={start} className="text-lg">{t("ابدأ المرحلة ١", "Start level 1")}</Button>
            <p className="text-xs text-white/80">{t("الحركة: الأسهم أو A و D. القفز: مسطرة أو السهم لأعلى. الإيقاف: P. على الجوال تظهر أزرار على الشاشة.", "Move: arrow keys or A and D. Jump: Space or Up. Pause: P. On a phone, buttons appear on screen.")}</p>
          </div>
        )}
        {screen === "paused" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60 text-white"><h3 className="text-3xl font-extrabold">{t("إيقاف مؤقت", "Paused")}</h3><Button type="button" onClick={() => go("play")}>{t("كمّل", "Resume")}</Button><Button type="button" variant="outline" className="text-foreground" onClick={start}>{t("ابدأ من جديد", "Restart")}</Button></div>
        )}
        {challenge && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/65 p-3">
            <div className="max-h-full w-full max-w-2xl overflow-auto rounded-2xl border-2 border-yellow-300 bg-[#0b2a4a] p-4 text-white shadow-2xl sm:p-6" role="dialog" aria-label={t("بوابة", "Gate")}>
              <div className="mb-1 flex items-center gap-2 text-xs font-bold text-yellow-300"><Lock className="size-4" />{t("بوابة", "Gate")} <bdi>{g.gateIndex + 1}/{g.gates.length}</bdi></div>
              <h3 className="text-lg font-extrabold sm:text-xl">{ar ? challenge.ar : challenge.en}</h3>
              <p className="mt-1 text-sm text-white/85">{t("اختر الأفضل. الإجابة الصحيحة تفتح البوابة، والخاطئة تخسّرك قلبًا.", "Pick the best answer. The right one opens the gate. A wrong one costs a heart.")}</p>
              <div className="mt-3 grid gap-2">
                {challenge.choices.map((c, i) => { const used = g.chosen.includes(i); const rightDone = !!g.lastFeedback?.right; return (
                  <button key={i} type="button" disabled={used || rightDone} onClick={() => { answer(gRef.current, i); if (!muted.current) sound.current(gRef.current.lastFeedback?.right ? "right" : "wrong"); tick((n) => n + 1); }}
                    className={`rounded-xl border-2 px-4 py-3 text-start text-sm font-semibold transition ${used ? (c.points === 3 ? "border-emerald-300 bg-emerald-500/25" : "border-rose-300 bg-rose-500/20 opacity-80") : "border-white/30 bg-white/10 hover:border-yellow-300 hover:bg-white/20"}`}>
                    <span className="me-2 font-black text-yellow-300">{i + 1}</span>{ar ? c.ar : c.en}
                  </button>); })}
              </div>
              {g.lastFeedback && (
                <div role="status" className={`mt-3 rounded-xl p-3 text-sm ${g.lastFeedback.right ? "bg-emerald-500/25" : "bg-rose-500/25"}`}>
                  <b>{g.lastFeedback.right ? t("صح! ", "Right! ") : t("ليست الأفضل. ", "Not the best. ")}</b>{ar ? g.lastFeedback.why.ar : g.lastFeedback.why.en}
                  <div className="mt-2"><Button type="button" size="sm" onClick={() => { resume(gRef.current); tick((n) => n + 1); }}>{g.lastFeedback.right ? t("افتح البوابة", "Open the gate") : t("جرّب إجابة أخرى", "Try another answer")}</Button></div>
                </div>
              )}
            </div>
          </div>
        )}
        {screen === "end" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-auto bg-black/65 p-4 text-center text-white">
            <h3 className="text-3xl font-black sm:text-5xl">{t("أنهيت المرحلة ١", "Level 1 complete")}</h3>
            <div className="flex flex-wrap justify-center gap-3 text-sm font-bold">
              <span className="rounded-xl bg-white/15 px-4 py-2">{t("النجوم", "Stars")}: <bdi>{s.stars}/{s.starTotal}</bdi></span>
              <span className="rounded-xl bg-white/15 px-4 py-2">{t("الوقت", "Time")}: <bdi>{fmt(s.seconds)}</bdi></span>
              <span className="rounded-xl bg-white/15 px-4 py-2">{t("بوابات من أول محاولة", "Gates first try")}: <bdi>{s.firstTry}/{s.gates}</bdi></span>
              <span className="rounded-xl bg-white/15 px-4 py-2">{t("إعادة بعد السقوط", "Restarts")}: <bdi>{s.retries}</bdi></span>
            </div>
            <p className="max-w-xl text-sm text-white/90">{ar ? LEARNING_GOAL.ar : LEARNING_GOAL.en}</p>
            <div className="max-w-xl text-start text-sm"><b>{t("للنقاش", "To discuss")}</b><ul className="ms-5 list-disc">{DEBRIEF.slice(0, 3).map((q, i) => <li key={i}>{ar ? q.ar : q.en}</li>)}</ul></div>
            <Button type="button" onClick={start}>{t("العب مرة أخرى", "Play again")}</Button>
          </div>
        )}
      </div>
      {screen === "play" && !fullscreen && (
        <div className="mx-auto hidden max-w-[1100px] items-center justify-between px-2 [@media(pointer:coarse)]:flex" dir="ltr">
          <div className="flex gap-3 text-foreground">{tbd("left", ArrowLeft, t("يسار", "Left"))}{tbd("right", ArrowRight, t("يمين", "Right"))}</div>{tbd("jump", ArrowUp, t("قفز", "Jump"), "px-8")}
        </div>
      )}
      <p className="mx-auto max-w-[1100px] text-xs text-foreground/70 sm:hidden">{t("على الجوال العب والجهاز أفقي أو بملء الشاشة ليظهر المشهد أكبر.", "On a phone, play with the phone sideways or in full screen for a bigger scene.")}</p>
      <p className="mx-auto max-w-[1100px] text-xs text-foreground/70">{t("الغرض تدريبي: الجري والقفز إطار اللعب فقط، والتعلّم يحدث عند البوابات (موقف عمل، اختيار، سبب) وفي أسئلة النقاش بعد المرحلة. هذه مرحلة واحدة من نموذج أول، والمواقف تجريبية، والرسم مكتوب بالكود.", "Training purpose: running and jumping is only the game frame. The learning happens at the gates (a work situation, a choice, a reason) and in the debrief questions after the level. This is one level of a first prototype with sample situations and art drawn by code.")}</p>
    </div>
  );
}
