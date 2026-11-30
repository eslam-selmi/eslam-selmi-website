import { useEffect, useMemo, useRef, useState } from "react";
import { createAudio } from "@/lib/games/platformer/audio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { activePlayer, activeTeam, next, pick, result, startGame, validateSetup, type Challenge, type RaceState } from "@/lib/games/race";
import { DEBRIEF, SAMPLE_DECK, SAMPLE_TOPIC } from "@/lib/games/sampleDeck";
import { loadDeck, playableDeck, saveDeck } from "@/lib/games/deckEdit";
import { DeckEditor } from "./DeckEditor";
import { Character, CHARACTER_CSS, type CharState } from "./Characters";

const TRACK = 12;
const COLORS = ["#14b8a6", "#f59e0b"];
const pt = (i: number) => ({ x: 70 + (i * 660) / TRACK, y: 150 + 62 * Math.sin(i * 0.85) });

/** On-screen board game for one shared screen. Nothing is saved or sent. */
function Pawn({ color, x, y, variant, state, label }: { color: string; x: number; y: number; variant: 0 | 1; state: CharState; label: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(.9)`}>
      <Character variant={variant} color={color} state={state} />
      {(() => { const w = Math.min(96, Math.max(30, label.length * 6.4)); const y = variant === 0 ? -44 : 33; return (<><rect x={-w / 2 - 5} y={y - 11} width={w + 10} height="15" rx="7.5" fill="#0b2a4a" stroke={color} strokeWidth="1.2" opacity=".95" /><text x="0" y={y} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#e6fffb" textLength={label.length * 6.4 > 96 ? 96 : undefined} lengthAdjust="spacingAndGlyphs">{label}</text></>); })()}
    </g>
  );
}

export default function TeamRace() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const [tn, setTn] = useState<[string, string]>(["", ""]);
  const [pl, setPl] = useState<[string, string]>(["", ""]);
  const [g, setG] = useState<RaceState | null>(null);
  const [deck, setDeckState] = useState<Challenge[]>(() => loadDeck() || SAMPLE_DECK);
  const setDeck = (d: Challenge[]) => { setDeckState(d); saveDeck(d); };
  const play = useMemo(() => playableDeck(deck), [deck]);
  const [shown, setShown] = useState(false);
  const audio = useRef<ReturnType<typeof createAudio> | null>(null);
  const [muted, setMuted] = useState(false);
  const board = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const el = board.current; if (!el || !g) return; const tm = g.teams[g.phase === "result" && g.last ? g.last.teamId : g.turn]; const x = (70 + (tm.position * 660) / TRACK) / 800 * el.scrollWidth; el.scrollTo({ left: Math.max(0, x - el.clientWidth / 2), behavior: "smooth" }); }, [g?.turn, g?.phase, g?.teams[0].position, g?.teams[1].position]);
  useEffect(() => { audio.current = createAudio(); return () => audio.current?.stopMusic(); }, []);
  const sfx = (n: "right" | "wrong" | "star" | "win") => audio.current?.play(n);
  const choose = (i: number) => { if (!g) return; const n = pick(g, i); const pts = g.current?.choices[i]?.points ?? 0; setG(n); sfx(n.phase === "done" ? "win" : pts >= 2 ? "right" : pts === 1 ? "star" : "wrong"); };
  const toggleMute = () => { const m = !muted; setMuted(m); audio.current?.setMuted(m); };
  const [round, setRound] = useState(0);
  const names = (i: 0 | 1) => pl[i].split(/[\n,،]/).map((x) => x.trim()).filter(Boolean);
  const issues = useMemo(() => validateSetup([names(0), names(1)], tn), [tn, pl]);
  const begin = () => { setShown(true); void audio.current?.unlock(); if (issues.length || !play.length) return; const s = startGame(tn, [names(0), names(1)], play, { rounds: play.length, trackLength: TRACK, seed: Date.now() % 100000 }); if (s) { setG(s); setRound((x) => x + 1); } };
  const fill = () => { setTn([ar ? "النسور" : "Eagles", ar ? "الصقور" : "Falcons"]); setPl([ar ? "سارة، عمر، هدى" : "Sara, Omar, Huda", ar ? "ليلى، خالد، منى" : "Lina, Khaled, Dana"]); };

  if (!g) {
    return (
      <div className="grid gap-6 lg:grid-cols-2" dir={ar ? "rtl" : "ltr"}>
        <div className="space-y-4">
          <p className="text-sm text-foreground/80">{t("لعبة لشاشة واحدة في القاعة. فريقان، وكل فريق يختار الإجابة الأقوى في موقف عمل. الإجابة الأفضل تتقدم بشخصية فريقك أكثر. اللعبة نفسها لا تحفظ شيئًا؛ مواقفك المعدّلة تُحفظ على هذا الجهاز فقط.", "A game for one shared screen in the room. Two teams, each picks the strongest answer to a work situation. A better answer moves your team's character further. The game itself saves nothing; your edited situations are kept on this device only.")}</p>
          {([0, 1] as const).map((i) => (
            <fieldset key={i} className="space-y-2 rounded-xl border border-foreground/15 p-3">
              <legend className="px-1 text-sm font-bold" style={{ color: COLORS[i] }}>{t(`الفريق ${i + 1}`, `Team ${i + 1}`)}</legend>
              <label className="block text-sm font-semibold">{t("اسم الفريق", "Team name")}<Input value={tn[i]} onChange={(e) => setTn((o) => (i === 0 ? [e.target.value, o[1]] : [o[0], e.target.value]))} /></label>
              <label className="block text-sm font-semibold">{t("اللاعبون (افصل بفاصلة أو سطر جديد)", "Players (separate with commas or new lines)")}<Textarea rows={2} value={pl[i]} onChange={(e) => setPl((o) => (i === 0 ? [e.target.value, o[1]] : [o[0], e.target.value]))} /></label>
            </fieldset>
          ))}
          {shown && issues.map((x, k) => <p key={k} role="alert" className="text-sm text-destructive">{ar ? x.ar : x.en}</p>)}
          <div className="flex flex-wrap gap-2"><Button type="button" onClick={begin}>{t("ابدأ اللعبة", "Start the game")}</Button><Button type="button" variant="outline" onClick={fill}>{t("جرّب بأسماء جاهزة", "Try with sample names")}</Button></div>
          <DeckEditor deck={deck} onChange={setDeck} />
        </div>
        <div className="space-y-2 self-start rounded-2xl border border-foreground/15 p-5 text-sm">
          <div className="font-extrabold">{t("موضوع اللعبة التجريبي", "Sample game topic")}: {ar ? SAMPLE_TOPIC.ar : SAMPLE_TOPIC.en}</div>
          <p>{t("المواقف هنا نموذج للتجربة، كتبته بنفسي ولم أنقله من مصدر منشور. عدّلها من المحرر تحت الإعداد أو اكتب مواقفك.", "The situations are a sample for trying the game. They are written for this page, not copied from a published source. Edit them in the editor below the setup or write your own.")}</p>
          <p>{t(`${deck.length} مواقف، ولكل موقف إجابات بنقاط من صفر إلى ٣. الفائز من يصل إلى النهاية أولًا، أو الأقرب إليها بعد آخر جولة.`, `${deck.length} situations, each with answers worth 0 to 3 points. The winner reaches the end first, or is closest after the last round.`)}</p>
        </div>
      </div>
    );
  }
  const team = activeTeam(g); const res = result(g);
  const moving = g.phase === "result" || g.phase === "done";
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"} key={round}>
      <style>{CHARACTER_CSS}</style>
      <div ref={board} style={{ direction: "ltr" }} className="overflow-x-auto rounded-2xl border border-foreground/15 bg-[#0b2a4a] p-2" role="img" aria-label={t("لوحة اللعبة", "Game board")}>
        <svg viewBox="0 0 800 300" className="h-auto w-full min-w-[560px]">
          <polyline points={Array.from({ length: TRACK + 1 }, (_, i) => `${pt(i).x},${pt(i).y}`).join(" ")} fill="none" stroke="#5eead4" strokeOpacity=".35" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          {Array.from({ length: TRACK + 1 }, (_, i) => <g key={i}><circle cx={pt(i).x} cy={pt(i).y} r="13" fill="#12395f" stroke="#5eead4" strokeWidth="2" /><text x={pt(i).x} y={pt(i).y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#e6fffb">{i === 0 ? "S" : i}</text></g>)}
          <g transform={`translate(${pt(TRACK).x + 4} ${pt(TRACK).y - 46})`}><line x1="0" y1="0" x2="0" y2="34" stroke="#fff" strokeWidth="3" /><path d="M0 0 L26 8 L0 16 Z" fill="#f43f5e" /></g>
          {g.teams.map((tm) => { const p = pt(tm.position); return <Pawn key={tm.id} color={COLORS[tm.id]} variant={tm.id === 0 ? 0 : 1} x={p.x + (tm.id === 0 ? -12 : 12)} y={p.y - 22 + (tm.id === 0 ? -4 : 6)} label={tm.name} state={(g.phase === "done" && res?.winnerId === tm.id ? "cheer" : moving && g.last?.teamId === tm.id ? "hop" : "idle") as CharState} />; })}
        </svg>
      </div>
      <div className="flex justify-end"><Button type="button" variant="outline" size="sm" onClick={toggleMute} aria-pressed={muted}>{muted ? t("تشغيل الصوت", "Sound on") : t("كتم الصوت", "Mute sound")}</Button></div>
      <div className="grid grid-cols-2 gap-3" aria-live="polite">
        {g.teams.map((tm) => (
          <div key={tm.id} className={`rounded-xl border p-3 ${g.turn === tm.id && g.phase !== "done" ? "border-2" : "border-foreground/15"}`} style={g.turn === tm.id && g.phase !== "done" ? { borderColor: COLORS[tm.id] } : undefined}>
            <div className="flex items-center justify-between gap-2"><span className="font-extrabold" style={{ color: COLORS[tm.id] }}>{tm.name}</span><span className="text-xs text-foreground/70">{t("النقاط", "Score")} <b dir="ltr" data-testid={`score-${tm.id}`}>{tm.score}</b> · {t("الخطوة", "Step")} <b dir="ltr">{tm.position}/{TRACK}</b></span></div>
            <div className="text-xs text-foreground/70">{tm.players.join("، ")}</div>
          </div>
        ))}
      </div>
      {g.phase !== "done" && g.current && (
        <section className="space-y-3 rounded-2xl border border-foreground/15 p-4" aria-label={t("الموقف", "Situation")}>
          <div className="text-sm"><b style={{ color: COLORS[team.id] }}>{team.name}</b> · {t("الدور على", "Up now")}: <b>{activePlayer(g)}</b> · {t("الجولة", "Round")} <span dir="ltr">{g.round}/{g.rounds}</span></div>
          <p className="text-lg font-bold">{ar ? g.current.ar : g.current.en}</p>
          <div className="grid gap-2">
            {g.current.choices.map((c, i) => {
              const chosen = g.phase === "result" && g.last?.choice === c;
              return (
                <button key={i} type="button" disabled={g.phase !== "pick"} onClick={() => choose(i)}
                  className={`rounded-xl border px-4 py-3 text-start text-sm transition ${chosen ? "border-2 bg-accent/10" : "border-foreground/20 hover:bg-foreground/5"} disabled:cursor-default`}>
                  <span className="me-2 font-extrabold">{"ABC"[i]}.</span>{ar ? c.ar : c.en}
                  {g.phase === "result" && <span className="mt-1 block text-xs text-foreground/80"><b dir="ltr">{c.points}</b> {t("نقاط", "pts")} · {ar ? c.whyAr : c.whyEn}</span>}
                </button>
              );
            })}
          </div>
          {g.phase === "result" && g.last && (
            <div className="flex flex-wrap items-center gap-3"><p role="status" className="text-sm font-bold">{team.name} {t("تقدّم", "moved")} <span dir="ltr">{g.last.steps}</span> {t("خطوات", "steps")}.</p><Button type="button" onClick={() => setG((s) => (s ? next(s) : s))}>{t("التالي", "Next")}</Button></div>
          )}
        </section>
      )}
      {g.phase === "done" && res && (
        <section className="space-y-3 rounded-2xl border-2 border-accent p-5" aria-label={t("النتيجة", "Result")}>
          <h3 className="text-2xl font-extrabold">{res.winnerId === null ? t("تعادل", "It is a tie") : (ar ? `الفائز: ${g.teams[res.winnerId].name}` : `${g.teams[res.winnerId].name} wins`)}</h3>
          <p className="text-sm text-foreground/80">{res.reason === "finish" ? t("وصل إلى النهاية أولًا.", "Reached the end first.") : res.reason === "score" ? t("الأقرب إلى النهاية بعد آخر جولة.", "Closest to the end after the last round.") : t("الفريقان في الموضع نفسه.", "Both teams are at the same step.")}</p>
          <div className="text-sm font-bold">{t("أسئلة النقاش بعد اللعبة", "Debrief questions")}</div>
          <ol className="list-decimal ps-5 text-sm">{DEBRIEF.map((q, i) => <li key={i}>{ar ? q.ar : q.en}</li>)}</ol>
          <Button type="button" variant="outline" onClick={() => setG(null)}>{t("لعبة جديدة", "New game")}</Button>
        </section>
      )}
    </div>
  );
}
