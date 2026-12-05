import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Check, Copy, Image as ImageIcon, ListOrdered, Play, Plus, Trash2, Type, CircleDot, CheckSquare, ToggleLeft, BarChart3 } from "lucide-react";
import type { QType, QuizGame, QuizQuestion } from "@/lib/quiz/types";
import { blankQuestion, uid } from "@/lib/quiz/sample";
import { loadGames, saveGames } from "@/lib/quiz/store";
import { isAdmin } from "@/lib/quiz/live";
import { Eyebrow, DemoBanner, OPTION_STYLES } from "./ui";

export const TYPES: { id: QType; ar: string; hint: string; icon: typeof Type }[] = [
  { id: "single", ar: "اختيار واحد", hint: "إجابة صحيحة واحدة", icon: CircleDot },
  { id: "multi", ar: "اختيار متعدد", hint: "أكثر من إجابة صحيحة", icon: CheckSquare },
  { id: "tf", ar: "صح أو خطأ", hint: "سؤال سريع", icon: ToggleLeft },
  { id: "text", ar: "اكتب الإجابة", hint: "الإجابة كلمة أو عبارة", icon: Type },
  { id: "order", ar: "رتّب", hint: "رتّب الخطوات بالترتيب", icon: ListOrdered },
  { id: "poll", ar: "استطلاع رأي", hint: "بدون نقاط", icon: BarChart3 },
];

const field =
  "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm sm:text-base outline-none focus:border-[var(--accent-ink)] focus:ring-2 focus:ring-[var(--accent)]/30";

export function QuizBuilder({ onHost }: { onHost: (g: QuizGame, live?: boolean) => void }) {
  const [games, setGames] = useState<QuizGame[]>([]);
  const [gid, setGid] = useState<string>("");
  const [qi, setQi] = useState(0);
  const [saved, setSaved] = useState(true);
  const [admin, setAdmin] = useState(false);
  useEffect(() => { isAdmin().then(setAdmin); }, []);

  useEffect(() => {
    const g = loadGames();
    setGames(g);
    setGid(g[0].id);
  }, []);

  const game = games.find((g) => g.id === gid);
  const q = game?.questions[qi];

  const update = (fn: (g: QuizGame) => QuizGame) => {
    setGames((all) => {
      const next = all.map((g) => (g.id === gid ? { ...fn(g), updatedAt: Date.now() } : g));
      saveGames(next);
      return next;
    });
    setSaved(true);
  };
  const setQ = (patch: Partial<QuizQuestion>) =>
    update((g) => ({ ...g, questions: g.questions.map((x, i) => (i === qi ? { ...x, ...patch } : x)) }));

  const changeType = (t: QType) => {
    if (!q) return;
    const b = blankQuestion(t);
    setQ({
      type: t,
      options: t === "tf" ? b.options : t === "text" ? [] : q.options.length >= 2 && q.type !== "tf" ? q.options : b.options,
      correct: t === "single" || t === "tf" ? [q.correct[0] ?? 0] : t === "multi" ? q.correct : [],
      accepted: t === "text" ? (q.accepted.length ? q.accepted : [""]) : [],
      points: t === "poll" ? 0 : q.points || 1000,
    });
  };

  const addQ = (t: QType = "single") =>
    update((g) => {
      setQi(g.questions.length);
      return { ...g, questions: [...g.questions, blankQuestion(t)] };
    });
  const delQ = (i: number) =>
    update((g) => {
      setQi(Math.max(0, Math.min(qi, g.questions.length - 2)));
      return { ...g, questions: g.questions.filter((_, k) => k !== i) };
    });
  const move = (i: number, d: -1 | 1) =>
    update((g) => {
      const arr = [...g.questions];
      const j = i + d;
      if (j < 0 || j >= arr.length) return g;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      setQi(j);
      return { ...g, questions: arr };
    });
  const dup = (i: number) =>
    update((g) => {
      const arr = [...g.questions];
      arr.splice(i + 1, 0, { ...g.questions[i], id: uid() });
      setQi(i + 1);
      return { ...g, questions: arr };
    });

  const newGame = () => {
    const g: QuizGame = { id: uid(), title: "لعبة جديدة", questions: [blankQuestion("single")], updatedAt: Date.now() };
    const next = [...games, g];
    saveGames(next);
    setGames(next);
    setGid(g.id);
    setQi(0);
  };

  if (!game || !q) return <p className="py-20 text-center text-foreground/60">جارٍ التحميل…</p>;

  const issues: string[] = [];
  game.questions.forEach((x, i) => {
    if (!x.text.trim()) issues.push(`السؤال ${i + 1}: النص فارغ`);
    if (["single", "multi", "order", "poll"].includes(x.type) && x.options.some((o) => !o.trim())) issues.push(`السؤال ${i + 1}: خيار فارغ`);
    if ((x.type === "single" || x.type === "multi") && x.correct.length === 0) issues.push(`السؤال ${i + 1}: حدد الإجابة الصحيحة`);
    if (x.type === "text" && !x.accepted.some((a) => a.trim())) issues.push(`السؤال ${i + 1}: اكتب إجابة مقبولة`);
  });

  const setOpt = (i: number, v: string) => setQ({ options: q.options.map((o, k) => (k === i ? v : o)) });
  const toggleCorrect = (i: number) => {
    if (q.type === "multi") setQ({ correct: q.correct.includes(i) ? q.correct.filter((c) => c !== i) : [...q.correct, i] });
    else setQ({ correct: [i] });
  };
  const maxOpts = q.type === "order" ? 8 : 6;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          <Eyebrow>منشئ المسابقة</Eyebrow>
          <input
            value={game.title}
            onChange={(e) => update((g) => ({ ...g, title: e.target.value }))}
            className="mt-1 w-full bg-transparent text-2xl sm:text-4xl font-extrabold tracking-tight outline-none border-b border-transparent focus:border-[var(--accent-ink)]"
            aria-label="عنوان المسابقة"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {games.length > 1 && (
            <select value={gid} onChange={(e) => { setGid(e.target.value); setQi(0); }} className="rounded-xl border border-input bg-background px-3 py-2 text-sm">
              {games.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
            </select>
          )}
          <button onClick={newGame} className="rounded-xl border border-input px-3.5 py-2 text-sm font-bold hover:bg-secondary">لعبة جديدة</button>
          <button
            disabled={issues.length > 0}
            onClick={() => onHost(game)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
          >
            <Play className="size-4" /> {admin ? "تجربة على هذا الجهاز" : "ابدأ اللعبة مع المتدربين"}
          </button>
          {admin && (
            <button
              disabled={issues.length > 0}
              onClick={() => onHost(game, true)}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
            >
              <Play className="size-4" /> ابدأ لعبة مباشرة (أجهزة المتدربين)
            </button>
          )}
        </div>
      </div>
      <DemoBanner />
      {issues.length > 0 && (
        <p className="rounded-xl bg-destructive/10 px-4 py-2 text-sm text-destructive">{issues.slice(0, 3).join(" · ")}{issues.length > 3 ? ` · و${issues.length - 3} أخرى` : ""}</p>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
        {/* question list */}
        <aside className="min-w-0 rounded-2xl border border-border bg-card p-3">
          <p className="px-2 pb-2 text-xs font-bold text-foreground/60">الأسئلة ({game.questions.length})</p>
          <ol className="flex gap-2 overflow-x-auto pb-1 lg:block lg:space-y-1.5 lg:overflow-visible lg:pb-0">
            {game.questions.map((x, i) => {
              const T = TYPES.find((t) => t.id === x.type)!;
              return (
                <li key={x.id} className="shrink-0 lg:shrink">
                  <button
                    onClick={() => setQi(i)}
                    className={`flex w-44 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-start lg:w-full ${i === qi ? "border-[var(--accent-ink)] bg-[var(--accent)]/12" : "border-transparent hover:bg-secondary"}`}
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">{i + 1}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold">{x.text || "سؤال بلا نص"}</span>
                      <span className="flex items-center gap-1 text-[11px] text-foreground/55"><T.icon className="size-3" />{T.ar}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <button onClick={() => addQ()} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-input px-3 py-2.5 text-sm font-bold hover:bg-secondary">
            <Plus className="size-4" /> سؤال جديد
          </button>
        </aside>

        {/* editor */}
        <section className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-foreground/60">السؤال {qi + 1}</p>
            <div className="flex items-center gap-1">
              <button onClick={() => move(qi, -1)} disabled={qi === 0} className="grid size-9 place-items-center rounded-lg hover:bg-secondary disabled:opacity-30" aria-label="للأعلى"><ArrowUp className="size-4" /></button>
              <button onClick={() => move(qi, 1)} disabled={qi === game.questions.length - 1} className="grid size-9 place-items-center rounded-lg hover:bg-secondary disabled:opacity-30" aria-label="للأسفل"><ArrowDown className="size-4" /></button>
              <button onClick={() => dup(qi)} className="grid size-9 place-items-center rounded-lg hover:bg-secondary" aria-label="نسخ"><Copy className="size-4" /></button>
              <button onClick={() => game.questions.length > 1 && delQ(qi)} disabled={game.questions.length < 2} className="grid size-9 place-items-center rounded-lg text-destructive hover:bg-destructive/10 disabled:opacity-30" aria-label="حذف"><Trash2 className="size-4" /></button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {TYPES.map((t) => (
              <button key={t.id} onClick={() => changeType(t.id)} className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-start ${q.type === t.id ? "border-[var(--accent-ink)] bg-[var(--accent)]/12" : "border-input hover:bg-secondary"}`}>
                <t.icon className="size-4 shrink-0 text-[var(--accent-ink)]" />
                <span className="min-w-0"><span className="block text-sm font-bold">{t.ar}</span><span className="block truncate text-[11px] text-foreground/55">{t.hint}</span></span>
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <textarea value={q.text} onChange={(e) => setQ({ text: e.target.value })} rows={2} placeholder="اكتب السؤال هنا" className={`${field} text-lg font-bold`} />
            <label className="flex items-center gap-2">
              <ImageIcon className="size-4 shrink-0 text-foreground/50" />
              <input value={q.imageUrl ?? ""} onChange={(e) => setQ({ imageUrl: e.target.value })} placeholder="رابط صورة للسؤال (اختياري)" className={`${field} py-2`} dir="ltr" />
            </label>
            {q.imageUrl && /^https?:\/\//.test(q.imageUrl) && <img src={q.imageUrl} alt="" className="max-h-44 rounded-xl border border-border object-contain" />}
          </div>

          {(q.type === "single" || q.type === "multi" || q.type === "poll") && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-foreground/60">{q.type === "poll" ? "الخيارات" : q.type === "multi" ? "الخيارات (علّم كل الإجابات الصحيحة)" : "الخيارات (علّم الإجابة الصحيحة)"}</p>
              {q.options.map((o, i) => {
                const st = OPTION_STYLES[i % OPTION_STYLES.length];
                const on = q.correct.includes(i);
                return (
                  <div key={i} className="flex items-center gap-2">
                    {q.type !== "poll" ? (
                      <button onClick={() => toggleCorrect(i)} aria-label="إجابة صحيحة" className={`grid size-10 shrink-0 place-items-center rounded-xl border-2 ${on ? `${st.bg} ${st.ring} ${st.text}` : "border-input"}`}>{on && <Check className="size-5" />}</button>
                    ) : (
                      <span className={`size-10 shrink-0 rounded-xl ${st.bg}`} />
                    )}
                    <input value={o} onChange={(e) => setOpt(i, e.target.value)} placeholder={`الخيار ${i + 1}`} className={field} />
                    {q.options.length > 2 && (
                      <button onClick={() => setQ({ options: q.options.filter((_, k) => k !== i), correct: q.correct.filter((c) => c !== i).map((c) => (c > i ? c - 1 : c)) })} className="grid size-9 shrink-0 place-items-center rounded-lg text-foreground/50 hover:bg-secondary" aria-label="حذف الخيار"><Trash2 className="size-4" /></button>
                    )}
                  </div>
                );
              })}
              {q.options.length < maxOpts && <button onClick={() => setQ({ options: [...q.options, ""] })} className="text-sm font-bold text-[var(--accent-ink)]">+ أضف خيارًا</button>}
            </div>
          )}

          {q.type === "tf" && (
            <div className="grid grid-cols-2 gap-2">
              {["صح", "خطأ"].map((o, i) => (
                <button key={o} onClick={() => setQ({ correct: [i] })} className={`flex items-center justify-between rounded-xl border-2 px-4 py-3 text-base font-bold ${q.correct[0] === i ? "border-[var(--accent-ink)] bg-[var(--accent)]/15" : "border-input"}`}>
                  {o}{q.correct[0] === i && <Check className="size-5 text-[var(--accent-ink)]" />}
                </button>
              ))}
              <p className="col-span-2 text-xs text-foreground/55">اضغط على الإجابة الصحيحة.</p>
            </div>
          )}

          {q.type === "text" && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-foreground/60">الإجابات المقبولة (التشكيل والهمزات لا تفرق)</p>
              {q.accepted.map((a, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input value={a} onChange={(e) => setQ({ accepted: q.accepted.map((x, k) => (k === i ? e.target.value : x)) })} placeholder="إجابة مقبولة" className={field} />
                  {q.accepted.length > 1 && <button onClick={() => setQ({ accepted: q.accepted.filter((_, k) => k !== i) })} className="grid size-9 shrink-0 place-items-center rounded-lg text-foreground/50 hover:bg-secondary"><Trash2 className="size-4" /></button>}
                </div>
              ))}
              <button onClick={() => setQ({ accepted: [...q.accepted, ""] })} className="text-sm font-bold text-[var(--accent-ink)]">+ صيغة أخرى مقبولة</button>
            </div>
          )}

          {q.type === "order" && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-foreground/60">اكتب العناصر بالترتيب الصحيح. سيظهر الترتيب مخلوطًا للمتدربين.</p>
              {q.options.map((o, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                  <input value={o} onChange={(e) => setOpt(i, e.target.value)} placeholder={`العنصر ${i + 1}`} className={field} />
                  {q.options.length > 3 && <button onClick={() => setQ({ options: q.options.filter((_, k) => k !== i) })} className="grid size-9 shrink-0 place-items-center rounded-lg text-foreground/50 hover:bg-secondary"><Trash2 className="size-4" /></button>}
                </div>
              ))}
              {q.options.length < maxOpts && <button onClick={() => setQ({ options: [...q.options, ""] })} className="text-sm font-bold text-[var(--accent-ink)]">+ أضف عنصرًا</button>}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
            <label className="block text-xs font-bold text-foreground/60">
              الوقت (ثانية)
              <select value={q.seconds} onChange={(e) => setQ({ seconds: +e.target.value })} className={`${field} mt-1`}>
                {[5, 10, 15, 20, 30, 45, 60, 90, 120].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="block text-xs font-bold text-foreground/60">
              النقاط
              <select disabled={q.type === "poll"} value={q.points} onChange={(e) => setQ({ points: +e.target.value })} className={`${field} mt-1 disabled:opacity-50`}>
                {(q.type === "poll" ? [0] : [500, 1000, 1500, 2000]).map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>
          <p className="text-[11px] text-foreground/50">{saved ? "يُحفظ تلقائيًا في هذا المتصفح (تجريبي)" : ""} · الإجابة الأسرع تأخذ نقاطًا أكثر، وتتابع الإجابات الصحيحة يعطي مكافأة.</p>
        </section>
      </div>
    </div>
  );
}
