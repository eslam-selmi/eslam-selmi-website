import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Check, Copy, Eye, Image as ImageIcon, ListOrdered, Play, Plus, Trash2, Type, CircleDot, CheckSquare, ToggleLeft, BarChart3, X } from "lucide-react";
import type { QType, QuizGame, QuizQuestion } from "@/lib/quiz/types";
import { blankQuestion, uid } from "@/lib/quiz/sample";
import { loadGames, saveGames } from "@/lib/quiz/store";
import { isAdmin } from "@/lib/quiz/live";
import { GLYPHS } from "./Shared";

export const TYPES: { id: QType; ar: string; hint: string; icon: typeof Type }[] = [
  { id: "single", ar: "اختيار واحد", hint: "إجابة صحيحة واحدة", icon: CircleDot },
  { id: "multi", ar: "اختيار متعدد", hint: "أكثر من إجابة صحيحة", icon: CheckSquare },
  { id: "tf", ar: "صح أو خطأ", hint: "سؤال سريع", icon: ToggleLeft },
  { id: "text", ar: "اكتب الإجابة", hint: "الإجابة كلمة أو عبارة", icon: Type },
  { id: "order", ar: "رتّب", hint: "رتّب الخطوات بالترتيب", icon: ListOrdered },
  { id: "poll", ar: "استطلاع رأي", hint: "بدون نقاط", icon: BarChart3 },
];

const TIME_STEPS = [5, 10, 15, 20, 30, 45, 60, 90, 120];
const POINT_STEPS = [500, 1000, 1500, 2000];

function Stepper({ value, steps, onChange, suffix, disabled }: { value: number; steps: number[]; onChange: (v: number) => void; suffix?: string; disabled?: boolean }) {
  const i = Math.max(0, steps.indexOf(value));
  return (
    <span className={`qz4-stepper ${disabled ? "is-off" : ""}`}>
      <button type="button" disabled={disabled || i <= 0} onClick={() => onChange(steps[i - 1])} aria-label="أقل">−</button>
      <span className="tabular-nums">{value.toLocaleString("en-US")}{suffix ? ` ${suffix}` : ""}</span>
      <button type="button" disabled={disabled || i >= steps.length - 1} onClick={() => onChange(steps[i + 1])} aria-label="أكثر">+</button>
    </span>
  );
}

/** The trainee phone view of the current question, rendered live inside the builder */
function PhonePreview({ game, q, qi }: { game: QuizGame; q: QuizQuestion; qi: number }) {
  const labels = q.type === "tf" ? ["صح", "خطأ"] : q.options;
  return (
    <div className="qz4-phone">
      <div className="qz4-phead">
        <span className="qz4-pme"><span className="qz4-pav">ض</span><span>ضيف</span></span>
        <span className="qz4-ppts tabular-nums">0 نقطة</span>
      </div>
      <div className="qz4-pchipwrap"><span className="qz4-pchip">السؤال {qi + 1} من {game.questions.length} · {q.seconds} ث</span></div>
      <p className="qz4-pq th">{q.text.trim() || "اكتب السؤال هنا…"}</p>
      {q.imageUrl && /^https?:\/\//.test(q.imageUrl) && <img src={q.imageUrl} alt="" className="qz4-pimg" />}
      {(q.type === "single" || q.type === "tf" || q.type === "poll") && (
        <div className={`qz4-pans ${labels.length <= 2 ? "two" : ""}`}>
          {labels.map((o, i) => (
            <div key={i} className={`qz4-pt g${i % 6}`}>
              <i>{GLYPHS[i % GLYPHS.length]}</i>
              <span>{o.trim() || `الخيار ${i + 1}`}</span>
            </div>
          ))}
          {labels.length === 0 && <p className="qz4-pempty">أضف خيارات لتظهر هنا</p>}
        </div>
      )}
      {q.type === "multi" && (
        <div className="qz4-plist">
          {q.options.map((o, i) => (
            <div key={i} className={`qz4-prow g${i % 6}`}><i>{GLYPHS[i % GLYPHS.length]}</i><span>{o.trim() || `الخيار ${i + 1}`}</span></div>
          ))}
          <div className="qz4-pconfirm">تأكيد الاختيار</div>
        </div>
      )}
      {q.type === "order" && (
        <div className="qz4-plist">
          {q.options.map((o, i) => (
            <div key={i} className="qz4-porder"><b>{i + 1}</b><span>{o.trim() || `العنصر ${i + 1}`}</span></div>
          ))}
          <div className="qz4-pconfirm">تأكيد الترتيب</div>
        </div>
      )}
      {q.type === "text" && (
        <div className="qz4-plist">
          <div className="qz4-pinput">اكتب إجابتك…</div>
          <div className="qz4-pconfirm">إرسال</div>
        </div>
      )}
      {q.type === "poll" && <p className="qz4-pnote">استطلاع، بلا إجابة صحيحة ولا نقاط</p>}
    </div>
  );
}

export function QuizBuilder({ onHost }: { onHost: (g: QuizGame, live?: boolean) => void }) {
  const [games, setGames] = useState<QuizGame[]>([]);
  const [gid, setGid] = useState<string>("");
  const [qi, setQi] = useState(0);
  const [admin, setAdmin] = useState(false);
  const [showPrev, setShowPrev] = useState(false);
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
    <div className="qz4">
      {/* top bar */}
      <div className="qz4-top">
        <span className="qz4-logo">منشئ المسابقة</span>
        <input
          value={game.title}
          onChange={(e) => update((g) => ({ ...g, title: e.target.value }))}
          className="qz4-title"
          aria-label="عنوان المسابقة"
          placeholder="اسم المسابقة"
        />
        {games.length > 1 && (
          <select value={gid} onChange={(e) => { setGid(e.target.value); setQi(0); }} className="qz4-select">
            {games.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
          </select>
        )}
        <button onClick={newGame} className="qz4-ghost">لعبة جديدة</button>
        <button disabled={issues.length > 0} onClick={() => onHost(game, true)} className="qz4-start">
          <Play className="size-5" /> ابدأ اللعبة
        </button>
      </div>
      {issues.length > 0 && (
        <p className="qz4-issues">{issues.slice(0, 3).join(" · ")}{issues.length > 3 ? ` · و${issues.length - 3} أخرى` : ""}</p>
      )}

      {/* question filmstrip */}
      <div className="qz4-strip">
        {game.questions.map((x, i) => {
          const T = TYPES.find((t) => t.id === x.type)!;
          return (
            <button key={x.id} onClick={() => setQi(i)} className={`qz4-film ${i === qi ? "on" : ""}`}>
              <span className="n tabular-nums">{i + 1}</span>
              <b>{x.text.trim() || "سؤال بلا نص"}</b>
              <span className="t">{T.ar}</span>
            </button>
          );
        })}
        <button onClick={() => addQ()} className="qz4-addq"><Plus className="size-4" /> سؤال</button>
      </div>

      <div className="qz4-layout">
        {/* editor */}
        <section className="qz4-edit">
          <div className="qz4-qbar">
            <p className="qz4-qn">السؤال <span className="tabular-nums">{qi + 1}</span></p>
            <div className="qz4-qtools">
              <button onClick={() => move(qi, 1)} disabled={qi === game.questions.length - 1} aria-label="تقديم"><ArrowDown className="size-4" /></button>
              <button onClick={() => move(qi, -1)} disabled={qi === 0} aria-label="تأخير"><ArrowUp className="size-4" /></button>
              <button onClick={() => dup(qi)} aria-label="نسخ السؤال"><Copy className="size-4" /></button>
              <button onClick={() => game.questions.length > 1 && delQ(qi)} disabled={game.questions.length < 2} aria-label="حذف السؤال" className="danger"><Trash2 className="size-4" /></button>
            </div>
          </div>

          <div className="qz4-typerow">
            {TYPES.map((t) => (
              <button key={t.id} onClick={() => changeType(t.id)} className={`qz4-ty ${q.type === t.id ? "on" : ""}`} title={t.hint}>
                <t.icon className="size-4" /> {t.ar}
              </button>
            ))}
          </div>

          <textarea value={q.text} onChange={(e) => setQ({ text: e.target.value })} rows={2} placeholder="اكتب السؤال هنا" className="qz4-qtext" />

          <label className="qz4-imgrow">
            <ImageIcon className="size-4 shrink-0" />
            <input value={q.imageUrl ?? ""} onChange={(e) => setQ({ imageUrl: e.target.value })} placeholder="رابط صورة للسؤال (اختياري)" dir="ltr" />
          </label>
          {q.imageUrl && /^https?:\/\//.test(q.imageUrl) && <img src={q.imageUrl} alt="" className="max-h-40 rounded-xl border-2 border-[#04101f] object-contain" />}

          {(q.type === "single" || q.type === "multi" || q.type === "poll") && (
            <div className="qz4-optwrap">
              <p className="qz4-lbl">{q.type === "poll" ? "الخيارات" : q.type === "multi" ? "الخيارات، علّم كل الإجابات الصحيحة بضغطة على الدائرة" : "الخيارات، علّم الإجابة الصحيحة بضغطة على الدائرة"}</p>
              <div className="qz4-opts">
                {q.options.map((o, i) => {
                  const on = q.correct.includes(i);
                  return (
                    <div key={i} className={`qz4-opt g${i % 6} ${on && q.type !== "poll" ? "right" : ""}`}>
                      <i>{GLYPHS[i % GLYPHS.length]}</i>
                      <input value={o} onChange={(e) => setOpt(i, e.target.value)} placeholder={`الخيار ${i + 1}`} />
                      {q.type !== "poll" && (
                        <button type="button" onClick={() => toggleCorrect(i)} aria-label="إجابة صحيحة" className="qz4-ck">{on && <Check className="size-4" strokeWidth={3.5} />}</button>
                      )}
                      {q.options.length > 2 && (
                        <button type="button" onClick={() => setQ({ options: q.options.filter((_, k) => k !== i), correct: q.correct.filter((c) => c !== i).map((c) => (c > i ? c - 1 : c)) })} aria-label="حذف الخيار" className="qz4-odel"><X className="size-3.5" /></button>
                      )}
                    </div>
                  );
                })}
                {q.options.length < maxOpts && (
                  <button onClick={() => setQ({ options: [...q.options, ""] })} className="qz4-oadd"><Plus className="size-4" /> أضف خيارًا</button>
                )}
              </div>
            </div>
          )}

          {q.type === "tf" && (
            <div className="qz4-optwrap">
              <p className="qz4-lbl">اضغط على الإجابة الصحيحة</p>
              <div className="qz4-opts two">
                {["صح", "خطأ"].map((o, i) => (
                  <button key={o} type="button" onClick={() => setQ({ correct: [i] })} className={`qz4-opt g${i} ${q.correct[0] === i ? "right" : ""}`}>
                    <i>{GLYPHS[i]}</i>
                    <span className="qz4-tflabel">{o}</span>
                    <span className="qz4-ck">{q.correct[0] === i && <Check className="size-4" strokeWidth={3.5} />}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {q.type === "text" && (
            <div className="qz4-optwrap">
              <p className="qz4-lbl">الإجابات المقبولة، التشكيل والهمزات لا تفرق</p>
              <div className="qz4-rows">
                {q.accepted.map((a, i) => (
                  <div key={i} className="qz4-row">
                    <input value={a} onChange={(e) => setQ({ accepted: q.accepted.map((x, k) => (k === i ? e.target.value : x)) })} placeholder="إجابة مقبولة" />
                    {q.accepted.length > 1 && <button onClick={() => setQ({ accepted: q.accepted.filter((_, k) => k !== i) })} aria-label="حذف" className="qz4-odel always"><Trash2 className="size-4" /></button>}
                  </div>
                ))}
              </div>
              <button onClick={() => setQ({ accepted: [...q.accepted, ""] })} className="qz4-oadd wide"><Plus className="size-4" /> صيغة أخرى مقبولة</button>
            </div>
          )}

          {q.type === "order" && (
            <div className="qz4-optwrap">
              <p className="qz4-lbl">اكتب العناصر بالترتيب الصحيح، وسيظهر الترتيب مخلوطًا للمتدربين</p>
              <div className="qz4-rows">
                {q.options.map((o, i) => (
                  <div key={i} className="qz4-row">
                    <span className="qz4-ron tabular-nums">{i + 1}</span>
                    <input value={o} onChange={(e) => setOpt(i, e.target.value)} placeholder={`العنصر ${i + 1}`} />
                    {q.options.length > 3 && <button onClick={() => setQ({ options: q.options.filter((_, k) => k !== i) })} aria-label="حذف" className="qz4-odel always"><Trash2 className="size-4" /></button>}
                  </div>
                ))}
              </div>
              {q.options.length < maxOpts && <button onClick={() => setQ({ options: [...q.options, ""] })} className="qz4-oadd wide"><Plus className="size-4" /> أضف عنصرًا</button>}
            </div>
          )}

          <div className="qz4-settings">
            <span className="qz4-lbl">الوقت</span>
            <Stepper value={q.seconds} steps={TIME_STEPS} onChange={(v) => setQ({ seconds: v })} suffix="ث" />
            <span className="qz4-lbl">النقاط</span>
            <Stepper value={q.points} steps={POINT_STEPS} onChange={(v) => setQ({ points: v })} disabled={q.type === "poll"} />
          </div>
          <p className="qz4-note">تُحفظ مسودتك تلقائيًا في هذا المتصفح · الإجابة الأسرع تأخذ نقاطًا أكثر وتتابع الإجابات الصحيحة يعطي مكافأة</p>
          <button type="button" className="qz4-previewbtn" onClick={() => setShowPrev(true)}><Eye className="size-4" /> معاينة كمتدرب</button>
        </section>

        {/* live trainee preview */}
        <aside className="qz4-prev">
          <h4><span className="qz4-live" /> معاينة حية · هكذا يراها المتدرب</h4>
          <PhonePreview game={game} q={q} qi={qi} />
        </aside>
      </div>

      {/* mobile preview */}
      {showPrev && (
        <div className="qz4-sheet" onClick={() => setShowPrev(false)}>
          <div className="qz4-sheetin" onClick={(e) => e.stopPropagation()}>
            <div className="qz4-sheetbar">
              <h4><span className="qz4-live" /> معاينة حية</h4>
              <button onClick={() => setShowPrev(false)} aria-label="إغلاق"><X className="size-5" /></button>
            </div>
            <PhonePreview game={game} q={q} qi={qi} />
          </div>
        </div>
      )}
    </div>
  );
}
