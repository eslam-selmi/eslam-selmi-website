import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Bot, Maximize2, Users, X } from "lucide-react";
import type { QuizGame, SessionState } from "@/lib/quiz/types";
import { createLiveSession, liveKick, liveSaveSession } from "@/lib/quiz/live";
import { sfx } from "./sfx";
import { createSession, getSession, savePlayer, saveSession, usePlayers, useSession, getPlayer, listPlayers } from "@/lib/quiz/store";
import { fastestOn, isCorrect, makeAnswer, ranking, rankingThrough, streakBefore } from "@/lib/quiz/scoring";
import { uid } from "@/lib/quiz/sample";
import { Avatar, ArcTimer, CountdownRing, LETTERS, Leaderboard, Shapes, OptionTile, MuteButton, Podium, STAGE, TimerBar, optionLabels, useCountdown } from "./Shared";
import { TYPES } from "./QuizBuilder";
import { Results } from "./Results";

const GLYPHS = ["\u25B2", "\u25C6", "\u25CF", "\u25A0", "\u2605", "\u2B1F", "\u2B22", "\u271A"];
const BOT_NAMES = ["نورة", "فهد", "سارة", "ماجد", "ريم", "خالد", "لينا", "سلطان", "هند", "عمر"];

export function Host({ game, existing, live, onExit }: { game?: QuizGame; existing?: string; live?: boolean; onExit: () => void }) {
  const [liveErr, setLiveErr] = useState("");
  const creating = useRef(false);
  const [code, setCode] = useState<string>(existing ?? "");
  useEffect(() => {
    if (!existing && game && !code && !creating.current) {
      creating.current = true;
      if (live) createLiveSession(game).then(setCode).catch((e) => setLiveErr(String(e?.message ?? e)));
      else setCode(createSession(game).code);
    }
  }, [game, existing, code]);
  const s = useSession(code);
  const players = usePlayers(code);
  const [qr, setQr] = useState("");
  const joinUrl = typeof window !== "undefined" && code ? `${location.origin}/quiz/join/${code}` : "";
  const bareUrl = joinUrl.replace(/^https?:\/\//, "");
  const shortUrl = bareUrl.length <= 38 ? bareUrl : `\u2026/quiz/join/${code}`;
  useEffect(() => {
    if (joinUrl) QRCode.toDataURL(joinUrl, { margin: 1, width: 360, color: { dark: "#0b1530", light: "#ffffff" } }).then(setQr);
  }, [joinUrl]);

  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<"answer" | "board">("answer");
  const [showFull, setShowFull] = useState(false);
  const copyJoin = async () => {
    if (!joinUrl) return;
    try { await navigator.clipboard.writeText(joinUrl); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = joinUrl;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  const q = s?.game.questions[s.qIndex];
  const { frac, secs, done } = useCountdown(s?.startedAt ?? 0, q?.seconds ?? 1, s?.phase === "question", s?.pausedAt);
  const answered = q ? players.filter((p) => p.answers[q.id]).length : 0;

  const isLive = s?.live === "host";
  const set = (patch: Partial<SessionState>) => {
    if (isLive) { void liveSaveSession(code, patch); return; }
    const cur = getSession(code);
    if (cur) saveSession({ ...cur, ...patch });
  };

  // auto reveal when time is up or everyone answered
  const revealed = useRef("");
  useEffect(() => { setView("answer"); }, [s?.qIndex, s?.phase]);
  useEffect(() => {
    if (!s || s.phase !== "question" || !q || s.pausedAt) return;
    const key = `${s.code}:${s.qIndex}`;
    if ((done || (players.length > 0 && answered >= players.length)) && revealed.current !== key) {
      revealed.current = key;
      set({ phase: "reveal" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, answered, players.length, s?.phase, s?.qIndex, s?.pausedAt]);

  // demo bots answer on timers
  const botTimers = useRef<number[]>([]);
  useEffect(() => {
    botTimers.current.forEach(clearTimeout);
    botTimers.current = [];
    if (!s || s.phase !== "question" || !q || s.live) return;
    const qq = q;
    listPlayers(code).filter((p) => p.bot).forEach((b) => {
      const ms = 1500 + Math.random() * (qq.seconds * 1000 * 0.75);
      botTimers.current.push(window.setTimeout(() => {
        const cur = getPlayer(code, b.id);
        if (!cur || cur.answers[qq.id]) return;
        const good = Math.random() < 0.65;
        let value: number[] | string = [];
        if (qq.type === "text") value = good ? qq.accepted[0] : "لا أعرف";
        else if (qq.type === "order") value = good ? qq.options.map((_, i) => i) : qq.options.map((_, i) => i).reverse();
        else if (qq.type === "multi") value = good ? qq.correct : [0];
        else if (qq.type === "tf") value = good ? qq.correct : [1 - (qq.correct[0] ?? 0)];
        else value = good ? qq.correct.slice(0, 1) : [Math.floor(Math.random() * qq.options.length)];
        const streak = streakBefore(cur, s.game.questions, s.qIndex);
        savePlayer(code, { ...cur, answers: { ...cur.answers, [qq.id]: makeAnswer(qq, value, ms, streak) } });
      }, ms));
    });
    return () => botTimers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s?.phase, s?.qIndex, code]);

  const addBots = () => {
    const have = players.length;
    BOT_NAMES.slice(0, 6).forEach((n, i) => savePlayer(code, { id: uid(), name: n, joinedAt: Date.now() + i, answers: {}, bot: true }));
    void have;
  };
  const start = () => set({ phase: "question", qIndex: 0, startedAt: Date.now() });
  const next = () => {
    if (!s) return;
    if (s.qIndex + 1 >= s.game.questions.length) set({ phase: "final" });
    else set({ phase: "question", qIndex: s.qIndex + 1, startedAt: Date.now() });
  };

  const counts = useMemo(() => {
    if (!q) return [] as number[];
    const c = new Array(Math.max(q.options.length, 2)).fill(0);
    players.forEach((p) => {
      const a = p.answers[q.id];
      if (a && Array.isArray(a.value)) a.value.forEach((v) => { if (q.type !== "order") c[v] = (c[v] ?? 0) + 1; });
    });
    return c;
  }, [players, q]);

  if (!s || !q) return <div className={`fixed inset-0 z-[200] grid place-items-center ${STAGE}`}>{liveErr ? <p className="max-w-sm text-center text-sm">تعذر إنشاء اللعبة المباشرة: {liveErr}</p> : "…"}</div>;
  const total = s.game.questions.length;
  const T = TYPES.find((t) => t.id === q.type)!;
  const labels = optionLabels(q);

  return (
    <div className={`z-[200] ${STAGE}`} dir="rtl"><Shapes />
      <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 py-5 sm:px-10 sm:py-8">
        <header className="flex items-center justify-between gap-3">
          <button onClick={onExit} className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-bold text-white/60 hover:text-white"><X className="size-4" /> إنهاء</button>
          <MuteButton />
          <p className="min-w-0 truncate text-sm font-bold text-white/60">{s.game.title}</p>
          <div className="flex items-center gap-1.5 text-sm font-bold tabular-nums text-white/70"><Users className="size-4" />{players.length}</div>
        </header>

        <AnimatePresence mode="wait">
          {s.phase === "lobby" && (
            <motion.main key="lobby" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="qz2-lobby">
              <div className="qz2-join">
                <span className="qz2-openbadge"><i /> اللوبي مفتوح</span>
                <h1 className="qz2-h">ادخل بالرمز… <mark>والعب</mark></h1>
                <p className="qz2-sub">امسح الـ QR أو افتح الرابط من موبايلك، اكتب اسمك، وخليك جاهز. المسابقة تبدأ لما المدرب يضغط البداية.</p>
                <div className="qz2-codewrap" dir="ltr">
                  {code.split("").map((d, i) => (<b key={i}>{d}</b>))}
                </div>
                <div className="qz2-qrrow">
                  <span className="qz2-qr">{qr ? <img src={qr} alt="رمز QR للانضمام" /> : null}</span>
                  <span>أو امسح الـ QR ويدخلك على طول</span>
                </div>
                <button type="button" className="qz2-copy" onClick={copyJoin} title={joinUrl}>
                  <span className="qz2-url">{shortUrl}</span>
                  <span className="qz2-cp">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                    {copied ? "اتنسخ ✓" : "نسخ الرابط"}
                  </span>
                </button>
              </div>
              <div className="qz2-panel">
                <div className="qz2-phead">
                  <h2 className="qz2-ptitle">الجاهزون الآن</h2>
                  <span className="qz2-pcnt tabular-nums">{players.length} متدرب</span>
                </div>
                <div className="qz2-cloud">
                  <AnimatePresence>
                    {players.map((p) => (
                      <motion.span key={p.id} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className={`qz2-chip2${Date.now() - p.joinedAt < 5000 ? " is-new" : ""}`}>
                        <Avatar name={p.name} size={26} />{p.name}
                        {isLive && <button aria-label={`إزالة ${p.name}`} onClick={() => liveKick(code, p.id)} className="qz2-kick">×</button>}
                      </motion.span>
                    ))}
                  </AnimatePresence>
                  {players.length === 0 && <p className="qz2-empty">بانتظار انضمام المتدربين… أول ما حد يدخل هيظهر هنا فورا.</p>}
                </div>
                <div className="qz2-startrow">
                  <button disabled={players.length === 0} onClick={start} className="qz2-start">
                    ابدأ المسابقة
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 5 13.5h5L9.5 22 19 10h-5.5z"/></svg>
                  </button>
                  <span className="qz2-hint">ينضمون حتى بعد البداية</span>
                </div>
                <div className="qz2-row">
                  {isLive && <button onClick={() => set({ locked: !s.locked })} className="qz2-ghostbtn">{s.locked ? "فتح التسجيل" : "قفل التسجيل"}</button>}
                  {!isLive && <button onClick={addBots} className="qz2-ghostbtn"><Bot className="size-3.5" /> متدربين تجريبيين</button>}
                </div>
              </div>
            </motion.main>
          )}

          {(s.phase === "question" || s.phase === "reveal") && (
            <motion.main key={`q${s.qIndex}-${s.phase === "question" ? "a" : "b"}-${view}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-1 flex-col">
              <div className="qz2-qtop">
                <span className="qz2-codepill">رمز الدخول <b dir="ltr">{code.slice(0, 3)} {code.slice(3)}</b></span>
                <span className="qz2-qnum">السؤال <b>{s.qIndex + 1}</b> من {total} · {T.ar}</span>
              </div>

              {view === "board" && s.phase === "reveal" ? (
                <div className="qz2-board">
                  <span className="qz2-goldchip">بعد السؤال {s.qIndex + 1} من {total}</span>
                  <h2 className="qz2-btitle th">لوحة <span>الترتيب</span></h2>
                  <div className="qz2-bcols">
                    <Leaderboard players={players} questions={s.game.questions} through={s.qIndex} limit={10} climb />
                  </div>
                </div>
              ) : (
                <div className="qz2-qstage">
                  <div className="qz2-qh">
                    {s.phase === "question" && <div className="qz2-ring"><CountdownRing frac={frac} secs={secs} /></div>}
                    <div className="qz2-qbox">
                      <h2 className="th">{q.text}</h2>
                      {s.phase === "question"
                        ? <span className="qz2-livebadge"><i /> أجاب <b className="tabular-nums">{answered}</b> من <b className="tabular-nums">{players.length}</b></span>
                        : <span className="qz2-livebadge"><i /> انتهى الوقت</span>}
                    </div>
                  </div>
                  {q.imageUrl && /^https?:\/\//.test(q.imageUrl) && <img src={q.imageUrl} alt="" className="max-h-56 self-start rounded-2xl object-contain" />}

                  {q.type === "text" ? (
                    <div className="qz2-qbox qz2-textbox">
                      {s.phase === "question" ? <p>المتدربون يكتبون إجاباتهم الآن…</p> : <p>الإجابة: <b>{q.accepted[0]}</b></p>}
                    </div>
                  ) : q.type === "order" ? (
                    <ol className="qz2-answers">
                      {q.options.map((o, i) => (
                        <li key={i} className="qz2-ans qz2-order" data-state={s.phase === "reveal" ? "correct" : "idle"}>
                          <i>{s.phase === "reveal" ? i + 1 : "؟"}</i>{o}
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <div className="qz2-answers">
                      {labels.map((o, i) => {
                        const isRight = q.type === "poll" ? false : q.correct.includes(i);
                        const state = s.phase === "reveal" && q.type !== "poll" ? (isRight ? "correct" : "dim") : "idle";
                        return (
                          <div key={i} className="qz2-answ">
                            <div className="qz2-ans" data-state={state}>
                              <i>{GLYPHS[i % GLYPHS.length]}</i>
                              <span className="min-w-0 flex-1 leading-snug">{o}</span>
                              {state === "correct" && <span className="qz2-check qz-pop">✓</span>}
                            </div>
                            {s.phase === "reveal" && (
                              <div className="qz2-dist">
                                <div className="qz2-distbar"><div style={{ width: `${players.length ? ((counts[i] ?? 0) / players.length) * 100 : 0}%` }} /></div>
                                <span className="tabular-nums">{counts[i] ?? 0}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="sticky bottom-0 z-10 -mx-5 mt-auto flex flex-wrap items-end justify-between gap-4 bg-transparent px-5 py-4 sm:-mx-10 sm:px-10">
                {s.phase === "question" ? (
                  <>
                    <p className="text-sm font-bold text-white/60"><span className="text-2xl font-extrabold tabular-nums text-white">{answered}</span> / {players.length} أجابوا</p>
                    <div className="flex flex-wrap items-center gap-2">
                      {isLive && <>
                        <button onClick={() => set(s.pausedAt ? { startedAt: s.startedAt + (Date.now() - s.pausedAt), pausedAt: undefined } : { pausedAt: Date.now() })} className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-bold hover:bg-white/10">{s.pausedAt ? "استئناف" : "إيقاف مؤقت"}</button>
                        <button onClick={() => set({ startedAt: s.startedAt + 10000 })} className="rounded-xl border border-white/15 px-3 py-2.5 text-sm font-bold hover:bg-white/10">+10 ث</button>
                        <button onClick={() => set({ startedAt: s.startedAt - 10000 })} className="rounded-xl border border-white/15 px-3 py-2.5 text-sm font-bold hover:bg-white/10">−10 ث</button>
                        <button onClick={() => set({ locked: !s.locked })} className="rounded-xl border border-white/15 px-3 py-2.5 text-sm font-bold hover:bg-white/10">{s.locked ? "فتح التسجيل" : "قفل التسجيل"}</button>
                      </>}
                      <button onClick={() => set({ phase: "reveal" })} className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-bold hover:bg-white/10">أنهِ الوقت</button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-bold text-white/60">{(() => { const f = q.type === "poll" ? null : fastestOn(players, q); return f ? <>الأسرع: <span className="text-[#2dd4c8]">{f.p.name} · {(f.ms / 1000).toFixed(1)} ث</span></> : null; })()}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button onClick={() => setView(view === "board" ? "answer" : "board")} className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-bold hover:bg-white/10">{view === "board" ? "الإجابة الصحيحة" : "لوحة الترتيب"}</button>
                      <button onClick={next} className="qz-next">{s.qIndex + 1 >= total ? "النتيجة النهائية" : "السؤال التالي"} <ArrowLeft className="size-5" /></button>
                    </div>
                  </>
                )}
              </div>
            </motion.main>
          )}

          {s.phase === "final" && (
            <motion.main key="final" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="qz2-final">
              <span className="qz2-goldchip">
                <svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 2h12v2h3v3a5 5 0 0 1-5 5h-.4A6 6 0 0 1 13 15.9V18h3v2H8v-2h3v-2.1A6 6 0 0 1 8.4 12H8a5 5 0 0 1-5-5V4h3V2z"/></svg>
                نهاية المسابقة
              </span>
              <h2 className="qz2-btitle th">بطل القاعة… <span className="qz2-gold">{rankingThrough(players, s.game.questions, total)[0]?.p.name}!</span></h2>
              <Podium players={players} questions={s.game.questions} />
              <div className="qz2-ffoot">
                <button onClick={onExit} className="qz2-fprimary">مسابقة جديدة</button>
                <button onClick={() => setShowFull(!showFull)} className="qz2-fghost">{showFull ? "إخفاء النتائج" : "عرض النتائج كاملة"}</button>
              </div>
              {showFull && (
                <div className="flex w-full max-w-md flex-col gap-6 text-start">
                  <Leaderboard players={players} questions={s.game.questions} through={total - 1} limit={10} />
                  <Results players={players} questions={s.game.questions} title={s.game.title} />
                </div>
              )}
            </motion.main>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
void Maximize2; void LETTERS; void isCorrect;
