import { useEffect, useMemo, useRef, useState } from "react";
import { BOSS, PROMPT_ROUND, ROUNDS, START, type Delta, type GOpt, type GRound } from "@/lib/ai-journey/game";
import { PromptBox, shuffle } from "./Acts";

type Step = { round: GRound | "prompt"; };
const SECS = 45;
const NODECISION: Delta = { q: -10, t: -2, b: 0, r: 10 };

function Meter({ label, v, max, bad, fmt }: { label: string; v: number; max: number; bad?: boolean; fmt?: (n: number) => string }) {
  const pct = Math.max(0, Math.min(100, (v / max) * 100));
  const low = bad ? pct > 60 : pct < 25;
  return (
    <div className="rounded-xl border border-white/12 bg-white/[0.05] p-3">
      <div className="flex justify-between text-xs text-white/75"><span>{label}</span><b className={low ? "text-rose-300" : "text-white"}>{fmt ? fmt(v) : Math.round(v)}</b></div>
      <div className="mt-2 h-2 rounded bg-white/10"><div className={`h-full rounded transition-all duration-500 ${low ? "bg-rose-400" : "bg-[#3cc4c7]"}`} style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

function grade(m: typeof START) {
  const dead = m.t < 0 || m.b < 0;
  const score = Math.round(Math.max(0, Math.min(100, m.q)) * 0.5 + (100 - Math.max(0, Math.min(100, m.r))) * 0.3 + Math.max(0, Math.min(100, (m.b / START.b) * 100)) * 0.1 + Math.max(0, Math.min(100, (m.t / START.t) * 100)) * 0.1);
  if (dead) return { score, title: "المشروع تعثّر", note: m.b < 0 ? "الميزانية خلصت قبل الإطلاق." : "الوقت خلص قبل الإطلاق.", win: false };
  if (m.q >= 85 && m.r <= 20) return { score, title: "مهندس التدريب الذكي", note: "جودة عالية ومخاطر تحت السيطرة. ده المستوى اللي بنحتاجه في أي قسم تدريب.", win: true };
  if (m.q >= 70 && m.r <= 35) return { score, title: "رئيس قسم موثوق", note: "قرارات سليمة في الغالب. راجع الجولات اللي فقدت فيها نقاط.", win: true };
  return { score, title: "مبتدئ متحمّس", note: "الإطلاق تم، لكن الجودة أو المخاطر محتاجة ضبط. أعد المحاولة.", win: false };
}

export function Final({ onExit, onBest }: { onExit: () => void; onBest: (s: number) => void }) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const steps = useMemo<Step[]>(() => {
    const picks = shuffle(ROUNDS, seed).slice(0, 6);
    const arr: Step[] = picks.map((r) => ({ round: r }));
    arr.splice(3 + (seed % 2), 0, { round: "prompt" });
    arr.push({ round: BOSS });
    return arr;
  }, [seed]);
  const [i, setI] = useState(-1);
  const [m, setM] = useState({ ...START });
  const [res, setRes] = useState<{ d: Delta; fb: string; best: boolean } | null>(null);
  const [left, setLeft] = useState(SECS);
  const [log, setLog] = useState<{ title: string; best: boolean }[]>([]);
  const savedBest = useRef(false);

  const cur = i >= 0 && i < steps.length ? steps[i] : null;
  const isPrompt = cur?.round === "prompt";
  const round = cur && cur.round !== "prompt" ? cur.round : null;
  const opts = useMemo<GOpt[]>(() => (round ? shuffle(round.opts, seed + i) : []), [round, seed, i]);
  const apply = (d: Delta, fb: string, best: boolean, title: string) => {
    setM((p) => ({ q: Math.max(0, Math.min(100, p.q + d.q)), t: p.t + d.t, b: p.b + d.b, r: Math.max(0, Math.min(100, p.r + d.r)) }));
    setRes({ d, fb, best });
    setLog((l) => [...l, { title, best }]);
  };

  useEffect(() => {
    if (!cur || res || isPrompt) return;
    setLeft(SECS);
    const id = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [i, res, isPrompt, cur]);
  useEffect(() => {
    if (round && !res && left <= 0) apply(NODECISION, "انتهى الوقت وما اتخذتش قرار. التأخير نفسه قرار وله تكلفة.", false, round.title);
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = i >= steps.length;
  const g = useMemo(() => grade(m), [m]);
  useEffect(() => {
    if (done && !savedBest.current) { savedBest.current = true; onBest(g.score); }
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = () => { savedBest.current = false; setSeed(Math.floor(Math.random() * 1e9)); setI(-1); setM({ ...START }); setRes(null); setLog([]); };
  const next = () => { setRes(null); setI((n) => n + 1); };

  const shell = "mx-auto w-full max-w-3xl space-y-5";
  if (i === -1) {
    return (
      <div className={shell}>
        <div className="rounded-2xl border border-[#3cc4c7]/40 bg-white/[0.06] p-6 sm:p-8 text-white">
          <div className="text-sm font-bold text-[#3cc4c7]">المرحلة الأخيرة</div>
          <h2 className="mt-1 text-3xl sm:text-4xl font-extrabold">غرفة العمليات</h2>
          <p className="mt-3 leading-relaxed text-white/85">30 يوم، 40,000 ريال، 60 موظف جديد. {steps.length} مواقف مختلفة في كل مرة تلعب فيها، آخرها أزمة حقيقية. كل قرار بيحرّك أربعة عدّادات: <b>الجودة</b> و<b>الوقت</b> و<b>الميزانية</b> و<b>المخاطر</b>. معاك {SECS} ثانية لكل موقف. الوقت اللي بيخلص من غير قرار بيكلّفك.</p>
          <p className="mt-3 text-sm text-white/70">النجاح: جودة 70 أو أكثر، مخاطر 35 أو أقل، وما تخلّصش الوقت ولا الميزانية.</p>
          <div className="mt-5 flex gap-3"><button onClick={() => setI(0)} className="rounded-xl bg-[#3cc4c7] px-6 py-3 font-extrabold text-[#06182e] hover:bg-[#5fd6d8]">ابدأ المهمة</button><button onClick={onExit} className="rounded-xl border border-white/25 px-5 py-3 font-bold text-white hover:bg-white/10">رجوع للخريطة</button></div>
        </div>
      </div>
    );
  }
  return (
    <div className={shell}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Meter label="الجودة" v={m.q} max={100} />
        <Meter label="الوقت (يوم)" v={Math.max(0, m.t)} max={START.t} />
        <Meter label="الميزانية (ريال)" v={Math.max(0, m.b)} max={START.b} fmt={(n) => n.toLocaleString("en-US")} />
        <Meter label="المخاطر" v={m.r} max={100} bad />
      </div>
      {!done && cur && (
        <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5 sm:p-7 text-white">
          <div className="flex items-center justify-between text-xs text-white/70">
            <span>{round?.boss ? "الأزمة" : `موقف ${i + 1} من ${steps.length}`} · {round ? round.who : PROMPT_ROUND.who}</span>
            {!isPrompt && !res && <span className={left <= 10 ? "font-bold text-rose-300" : ""}>{Math.max(0, left)} ث</span>}
          </div>
          {!isPrompt && !res && <div className="mt-2 h-1 rounded bg-white/10"><div className={`h-full rounded transition-all duration-1000 ease-linear ${left <= 10 ? "bg-rose-400" : "bg-[#3cc4c7]"}`} style={{ width: `${(Math.max(0, left) / SECS) * 100}%` }} /></div>}
          <h3 className="mt-3 text-2xl font-extrabold">{round ? round.title : PROMPT_ROUND.title}</h3>
          <p className="mt-2 leading-relaxed text-white/90">{round ? round.story : PROMPT_ROUND.story}</p>
          {round?.artifact && <blockquote className="mt-3 rounded-xl border border-amber-300/40 bg-amber-400/10 p-3 text-amber-50">{round.artifact}</blockquote>}
          {isPrompt && (
            <div className="mt-4">
              {!res ? (
                <PromptBox a={PROMPT_ROUND.act} compact onScore={(p) => {
                  const q = Math.round(p * 14) - 4; const r = p >= 0.8 ? -4 : p >= 0.5 ? 2 : 10;
                  setTimeout(() => apply({ q, t: p >= 0.6 ? -1 : -2, b: 0, r }, p >= 0.8 ? "أمر قوي: الرد هيبقى قريب من المطلوب من أول مرة." : p >= 0.5 ? "أمر متوسط: هتحتاج جولتين تعديل." : "أمر ضعيف: رد عام وهتضيّع وقت في الإصلاح.", p >= 0.8, "اكتب أمرك"), 0);
                }} />
              ) : null}
            </div>
          )}
          {round && !res && (
            <div className="mt-4 grid gap-3">
              {opts.map((o, k) => (
                <button key={k} onClick={() => apply(o.d, o.fb, !!o.best, round.title)} className="rounded-xl border border-white/20 p-4 text-right leading-relaxed transition hover:border-[#3cc4c7] hover:bg-white/[0.07]">{o.x}</button>
              ))}
            </div>
          )}
          {res && (
            <div className="mt-4 space-y-3">
              <div className={`rounded-xl border p-4 leading-relaxed ${res.best ? "border-emerald-300/50 bg-emerald-400/10" : "border-amber-300/50 bg-amber-400/10"}`}>{res.fb}</div>
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                {([["الجودة", res.d.q, false], ["الوقت", res.d.t, false], ["الميزانية", res.d.b, false], ["المخاطر", res.d.r, true]] as const).map(([l, v, inv]) => v !== 0 && (
                  <span key={l} className={`rounded-full px-3 py-1 ${(inv ? v < 0 : v > 0) ? "bg-emerald-400/20 text-emerald-100" : "bg-rose-400/20 text-rose-100"}`}>{l} {v > 0 ? "+" : ""}{v.toLocaleString("en-US")}</span>
                ))}
              </div>
              <button onClick={next} className="rounded-xl bg-[#3cc4c7] px-6 py-2.5 font-extrabold text-[#06182e] hover:bg-[#5fd6d8]">{i + 1 >= steps.length ? "شوف النتيجة" : "الموقف اللي بعده"}</button>
            </div>
          )}
        </div>
      )}
      {done && (
        <div className="rounded-2xl border border-[#3cc4c7]/40 bg-white/[0.06] p-6 sm:p-8 text-white">
          <div className="text-sm font-bold text-[#3cc4c7]">{g.win ? "نجحت المهمة" : "المهمة محتاجة إعادة"}</div>
          <h2 className="mt-1 text-3xl font-extrabold">{g.title}</h2>
          <div className="mt-2 text-5xl font-extrabold text-[#3cc4c7]">{g.score}<span className="text-xl text-white/60"> / 100</span></div>
          <p className="mt-3 leading-relaxed text-white/85">{g.note}</p>
          <ul className="mt-4 grid gap-1 text-sm">
            {log.map((l, k) => <li key={k} className="flex gap-2"><span>{l.best ? "✓" : "•"}</span><span className={l.best ? "text-emerald-200" : "text-white/80"}>{l.title}{l.best ? "" : " (كان في قرار أفضل)"}</span></li>)}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3"><button onClick={restart} className="rounded-xl bg-[#3cc4c7] px-6 py-3 font-extrabold text-[#06182e] hover:bg-[#5fd6d8]">العب تاني (مواقف مختلفة)</button><button onClick={onExit} className="rounded-xl border border-white/25 px-5 py-3 font-bold hover:bg-white/10">رجوع للخريطة</button></div>
        </div>
      )}
    </div>
  );
}
