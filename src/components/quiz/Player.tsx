import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { getPlayer, savePlayer, usePlayers, useSession } from "@/lib/quiz/store";
import { detectLive, liveJoin, liveMe, liveSubmit } from "@/lib/quiz/live";
import { sfx } from "./sfx";
import { currentStreak, fastestOn, makeAnswer, rankingThrough, streakBefore, totalScore } from "@/lib/quiz/scoring";
import { uid } from "@/lib/quiz/sample";
import type { PlayerAnswer, PlayerRecord } from "@/lib/quiz/types";
import { Avatar, CountUp, CountdownRing, Leaderboard, Shapes, OptionTile, PhoneTile, ArcTimer, Podium, RankDelta, STAGE, TimerBar, optionLabels, shuffleSeeded, useCountdown } from "./Shared";

export function Player({ code }: { code: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { detectLive(code).finally(() => setReady(true)); }, [code]);
  if (!ready) return <Frame><p className="m-auto text-white/50">…</p></Frame>;
  return <PlayerInner code={code} />;
}

function PlayerInner({ code }: { code: string }) {
  const s = useSession(code);
  const [err, setErr] = useState("");
  const seenSelf = useRef(false);
  const [localAns, setLocalAns] = useState<Record<string, PlayerAnswer>>({});
  const players = usePlayers(code);
  const [me, setMe] = useState<PlayerRecord | null>(null);
  const [name, setName] = useState("");
  useEffect(() => {
    const lm = liveMe(code);
    if (lm && s?.live === "player") { setMe({ id: lm.id, name: lm.name, joinedAt: 0, answers: {} }); return; }
    const id = localStorage.getItem(`quiz-demo:me:${code}`);
    const p = id ? getPlayer(code, id) : null;
    if (p) setMe(p);
  }, [code, s?.live]);
  const mine = players.find((p) => p.id === me?.id) ?? me;

  const rawq = s?.game.questions[s.qIndex];
  const q = rawq && !rawq.id.startsWith("ph-") ? rawq : undefined;
  const { frac, secs, done } = useCountdown(s?.startedAt ?? 0, q?.seconds ?? 1, s?.phase === "question", s?.pausedAt);
  const [picked, setPicked] = useState<number[]>([]);
  const [text, setText] = useState("");
  useEffect(() => { setPicked([]); setText(""); }, [s?.qIndex, s?.phase === "lobby"]);
  useEffect(() => {
    if (s?.phase !== "reveal" || !q) return;
    const a = localAns[q.id];
    if (a?.correct) sfx.correct(); else if (a) sfx.wrong();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s?.phase, s?.qIndex]);
  const order = useMemo(() => (q && q.type === "order" ? (s?.live ? q.options.map((_, i) => i) : shuffleSeeded(q.options.length, q.id)) : []), [q?.id]); // eslint-disable-line

  const present = !!(me && players.some((p) => p.id === me.id));
  if (present) seenSelf.current = true;
  const kicked = !!(s?.live && me && seenSelf.current && !present);
  if (kicked) return <Frame><div className="my-auto text-center"><h2 className="text-3xl font-extrabold">تمت إزالتك من اللعبة</h2><p className="mt-3 text-white/55">يمكنك الانضمام مرة أخرى بالرمز إذا سمح المدرب.</p><button onClick={() => { localStorage.removeItem(`quiz-live:me:${code}`); seenSelf.current = false; setMe(null); }} className="mt-6 rounded-2xl bg-[oklch(0.78_0.12_195)] px-6 py-3 font-extrabold text-[oklch(0.14_0.05_252)]">انضم من جديد</button></div></Frame>;
  if (!s) return <Frame><p className="m-auto text-white/60">اللعبة غير موجودة أو لم تبدأ بعد. تأكد من الرمز.</p></Frame>;

  const join = async () => {
    const n = name.trim().slice(0, 24);
    if (!n) return;
    if (s.live) {
      try { const r = await liveJoin(code, n); setMe({ id: r.id, name: n, joinedAt: Date.now(), answers: {} }); sfx.lock(); }
      catch (e) { setErr(String((e as Error).message).includes("join_locked") ? "التسجيل مغلق الآن" : "تعذر الانضمام، جرّب مرة أخرى"); }
      return;
    }
    const p: PlayerRecord = { id: uid(), name: n, joinedAt: Date.now(), answers: {} };
    localStorage.setItem(`quiz-demo:me:${code}`, p.id);
    savePlayer(code, p);
    setMe(p);
  };

  if (!mine) {
    return (
      <Frame>
        <div className="my-auto space-y-8">
          <div>
            <p className="text-sm font-bold text-[oklch(0.78_0.12_195)]">{s.game.title}</p>
            <h1 className="mt-2 text-4xl font-extrabold leading-tight tracking-tight">ما اسمك؟</h1>
            <p className="mt-2 text-white/55">سيظهر اسمك في لوحة الترتيب.</p>
          </div>
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && join()} maxLength={24} placeholder="اكتب اسمك" className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-4 text-xl font-bold outline-none placeholder:text-white/30 focus:border-[oklch(0.78_0.12_195)]" />
          {err && <p className="text-sm font-bold text-[oklch(0.8_0.14_25)]">{err}</p>}
          <button onClick={join} disabled={!name.trim()} className="w-full rounded-2xl bg-[oklch(0.78_0.12_195)] py-4 text-lg font-extrabold text-[oklch(0.14_0.05_252)] disabled:opacity-30">انضم</button>
        </div>
      </Frame>
    );
  }

  const myAns = q ? (s.live ? localAns[q.id] ?? (s.phase === "reveal" ? mine.answers[q.id] : undefined) : mine.answers[q.id]) : undefined;

  const submit = (value: number[] | string) => {
    if (!q || myAns || s.phase !== "question" || s.pausedAt) return;
    if (s.live) {
      sfx.lock();
      const qid = q.id;
      setLocalAns((m) => ({ ...m, [qid]: { value, ms: 0, points: 0, correct: null } }));
      liveSubmit(code, value).then((r) => setLocalAns((m) => ({ ...m, [qid]: { value, ms: r.ms, points: r.points, correct: r.correct } }))).catch(() => {});
      return;
    }
    const cur = getPlayer(code, mine.id) ?? mine;
    const ms = Date.now() - s.startedAt;
    const streak = streakBefore(cur, s.game.questions, s.qIndex);
    const next = { ...cur, answers: { ...cur.answers, [q.id]: makeAnswer(q, value, ms, streak) } };
    savePlayer(code, next);
    setMe(next);
  };

  const Head = (
    <div className="flex items-center justify-between gap-3 text-sm font-bold">
      <span className="inline-flex min-w-0 items-center gap-2 text-white/80"><Avatar name={mine.name} size={28} /><span className="truncate">{mine.name}</span></span>
      <span className="qz-score tabular-nums">{(mine.score ?? totalScore(mine)).toLocaleString("en-US")} <span className="text-[0.7rem] font-bold opacity-70">نقطة</span></span>
    </div>
  );

  return (
    <Frame>
      {Head}
      {s.pausedAt && s.phase === "question" && <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center text-sm font-extrabold">المدرب أوقف اللعبة مؤقتًا</div>}
      <AnimatePresence mode="wait">
        {s.phase === "lobby" && (
          <motion.div key="lobby" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="my-auto text-center">
            <div className="mx-auto mb-6 grid size-16 place-items-center rounded-full bg-[oklch(0.78_0.12_195)] text-[oklch(0.14_0.05_252)]"><Check className="size-8" strokeWidth={3} /></div>
            <h2 className="text-3xl font-extrabold">أنت داخل يا {mine.name}</h2>
            <p className="mt-3 text-white/55">انتظر المدرب ليبدأ اللعبة. شاهد الشاشة الكبيرة.</p>
          </motion.div>
        )}

        {s.phase === "question" && q && (
          <motion.div key={`q${s.qIndex}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-1 flex-col gap-3 pt-1">
            <ArcTimer frac={frac} secs={secs} size={230} />
            <div className="qz-qcard">
              <span dir="ltr" className="qz-chip !px-3 !py-1 tabular-nums">{s.qIndex + 1} / {s.game.questions.length}</span>
              <h2 className="qz-title mt-3 text-[1.65rem] font-extrabold leading-tight">{q.text}</h2>
            </div>
            {q.imageUrl && /^https?:\/\//.test(q.imageUrl) && <img src={q.imageUrl} alt="" className="max-h-40 rounded-xl object-contain" />}

            {myAns || done ? (
              <div className="text-center">
                <div className="qz-lock qz-pop mx-auto mb-3"><Check className="size-8" strokeWidth={3.2} /></div>
                <p className="text-2xl font-extrabold">{myAns ? "تم تسجيل إجابتك" : "انتهى الوقت"}</p>
                <p className="mt-1 mb-4 text-sm text-white/55">{myAns ? "ننتظر بقية اللاعبين، والترتيب يتحدث مباشرة" : ""}</p>
                <div className="text-start"><Leaderboard players={players} questions={s.game.questions} through={s.qIndex} limit={5} highlight={mine.id} climb={false} /></div>
              </div>
            ) : q.type === "single" || q.type === "tf" || q.type === "poll" ? (
              <div className="qz-pgrid flex flex-1 flex-col gap-3">{optionLabels(q).map((o, i) => <PhoneTile key={i} i={i} label={o} onClick={() => submit([i])} />)}</div>
            ) : q.type === "multi" ? (
              <>
                <div className="grid gap-2.5">{q.options.map((o, i) => <OptionTile key={i} i={i} label={o} state={picked.includes(i) ? "selected" : "idle"} onClick={() => setPicked(picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i])} />)}</div>
                <Confirm disabled={picked.length === 0} onClick={() => submit(picked)} />
              </>
            ) : q.type === "order" ? (
              <>
                <p className="text-sm text-white/55">اضغط العناصر بالترتيب الصحيح. اضغط مرة أخرى للإلغاء.</p>
                <div className="grid gap-2">
                  {order.map((idx) => {
                    const pos = picked.indexOf(idx);
                    return (
                      <button key={idx} onClick={() => setPicked(pos >= 0 ? picked.filter((x) => x !== idx) : [...picked, idx])} className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-start text-base font-bold transition-colors ${pos >= 0 ? "border-[oklch(0.78_0.12_195)] bg-[oklch(0.78_0.12_195)]/15" : "border-white/15 bg-white/[0.05]"}`}>
                        <span className={`grid size-8 shrink-0 place-items-center rounded-lg text-sm font-extrabold tabular-nums ${pos >= 0 ? "bg-[oklch(0.78_0.12_195)] text-[oklch(0.14_0.05_252)]" : "bg-white/10 text-white/40"}`}>{pos >= 0 ? pos + 1 : ""}</span>
                        {q.options[idx]}
                      </button>
                    );
                  })}
                </div>
                <Confirm disabled={picked.length !== q.options.length} onClick={() => submit(picked)} />
              </>
            ) : (
              <>
                <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && text.trim() && submit(text)} placeholder="اكتب إجابتك" className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-4 text-xl font-bold outline-none placeholder:text-white/30 focus:border-[oklch(0.78_0.12_195)]" />
                <Confirm disabled={!text.trim()} onClick={() => submit(text)} />
              </>
            )}
          </motion.div>
        )}

        {s.phase === "reveal" && q && (() => {
          const qs = s.game.questions;
          const now = rankingThrough(players, qs, s.qIndex + 1);
          const prev = rankingThrough(players, qs, s.qIndex);
          const myNow = now.find((r) => r.p.id === mine.id)!;
          const delta = (prev.find((r) => r.p.id === mine.id)?.rank ?? myNow.rank) - myNow.rank;
          const above = myNow.rank > 1 ? now[myNow.rank - 2] : null;
          const below = now[1];
          const streak = currentStreak(mine, qs, s.qIndex);
          const fast = fastestOn(players, q);
          const isFast = !s.live && fast?.p.id === mine.id;
          const gained = myAns?.points ?? 0;
          const verdict = q.type === "poll" ? "شكرًا لمشاركتك" : myAns?.correct ? "إجابة صحيحة" : myAns ? "ليست صحيحة" : "لم تجب";
          const good = q.type === "poll" || myAns?.correct;
          return (
            <motion.div key={`r${s.qIndex}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-1 flex-col gap-4 pt-6">
              <div className="text-center">
                <div className="qz-pop mx-auto mb-3 grid size-20 place-items-center rounded-full text-4xl font-extrabold" style={good ? { background: "linear-gradient(180deg, oklch(0.92 0.1 192), oklch(0.74 0.13 198))", color: "oklch(0.14 0.05 252)", boxShadow: "0 0 0 10px oklch(0.8 0.13 192 / .16), 0 0 50px oklch(0.8 0.13 192 / .6)" } : { background: "linear-gradient(180deg, oklch(0.72 0.19 28), oklch(0.58 0.22 25))", color: "#fff", boxShadow: "0 0 0 10px oklch(0.65 0.2 28 / .16), 0 0 50px oklch(0.65 0.2 28 / .5)" }}>{good ? "✓" : "✕"}</div>
                <p className={`text-2xl font-extrabold ${good ? "text-[oklch(0.86_0.1_192)]" : "text-[oklch(0.82_0.12_35)]"}`}>{verdict}</p>
                {q.type !== "poll" && (
                  <p dir="ltr" className="qz-pts mt-1 text-6xl font-extrabold tabular-nums tracking-tight">+<CountUp value={gained} /></p>
                )}
                {(q.type === "single" || q.type === "tf" || q.type === "multi") && q.correct.length > 0 && !myAns?.correct && (
                  <div className="mx-auto mt-4 max-w-xs text-start">
                    <p className="mb-1.5 text-center text-xs font-bold text-white/50">الإجابة الصحيحة</p>
                    <div className="grid gap-2">{q.correct.map((ci) => <OptionTile key={ci} i={ci} label={optionLabels(q)[ci] ?? q.options[ci]} state="correct" />)}</div>
                  </div>
                )}
                {q.type === "text" && !myAns?.correct && <p className="mt-2 text-sm text-white/55">الإجابة: {q.accepted[0]}</p>}
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {streak >= 2 && <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-bold">{streak} إجابات صحيحة متتالية{streak >= 3 ? " · مكافأة" : ""}</span>}
                  {isFast && fast && <span className="rounded-full border border-[oklch(0.78_0.12_195)]/40 bg-[oklch(0.78_0.12_195)]/10 px-3 py-1 text-xs font-bold text-[oklch(0.82_0.1_195)]">الأسرع · {(fast.ms / 1000).toFixed(1)} ث</span>}
                  {!s.live && !isFast && fast && q.type !== "poll" && <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/50">الأسرع: {fast.p.name}</span>}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5">
                <div>
                  <p className="text-xs font-bold text-white/50">ترتيبك</p>
                  <p className="flex items-center gap-2 text-4xl font-extrabold tabular-nums">{myNow.rank}<RankDelta delta={delta} /></p>
                </div>
                <p className="max-w-[11rem] text-end text-sm leading-relaxed text-white/70">
                  {above ? <>يفصلك <b className="tabular-nums text-white">{(above.score - myNow.score).toLocaleString("en-US")}</b> نقطة عن <b className="text-white">{above.p.name}</b></> : below && below.p.id !== mine.id ? <>أنت في الصدارة بفارق <b className="tabular-nums text-white">{(myNow.score - below.score).toLocaleString("en-US")}</b> نقطة</> : "أنت في الصدارة"}
                </p>
              </div>

              <div>
                <p className="qz-lbhead mb-2"><span>لوحة الصدارة</span></p>
                <Leaderboard players={players} questions={qs} through={s.qIndex} highlight={mine.id} />
              </div>
            </motion.div>
          );
        })()}

        {s.phase === "final" && (() => {
          const qs = s.game.questions;
          const now = rankingThrough(players, qs, qs.length);
          const my = now.find((r) => r.p.id === mine.id)!;
          const msg = my.rank === 1 ? "أنت الفائز" : my.rank <= 3 ? "على المنصة" : "أحسنت المشاركة";
          return (
            <motion.div key="final" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-1 flex-col gap-7 pt-6 text-center">
              <div>
                <p className="text-sm font-bold text-[oklch(0.78_0.12_195)]">{msg}</p>
                <p className="mt-1 text-8xl font-extrabold tabular-nums leading-none">{my.rank}</p>
                <p className="mt-2 text-white/60"><CountUp value={my.score} ms={1400} /> نقطة · من {players.length} متدربين</p>
              </div>
              <Podium players={players} questions={qs} />
              <div className="text-start"><Leaderboard players={players} questions={qs} through={qs.length - 1} highlight={mine.id} /></div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </Frame>
  );
}

function Confirm({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return <button disabled={disabled} onClick={onClick} className="mt-1 w-full rounded-2xl bg-[oklch(0.78_0.12_195)] py-4 text-lg font-extrabold text-[oklch(0.14_0.05_252)] disabled:opacity-30">تأكيد</button>;
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className={`z-[200] ${STAGE}`} dir="rtl"><Shapes />
      <div className="mx-auto flex min-h-full max-w-md flex-col gap-3 px-5 py-6">{children}</div>
    </div>
  );
}
