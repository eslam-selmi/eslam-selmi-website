import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Download, Lock, Star } from "lucide-react";
import { UNITS_A } from "@/lib/ai-journey/units-a";
import { UNITS_B } from "@/lib/ai-journey/units-b";
import type { Beat, Unit } from "@/lib/ai-journey/types";
import { ActView } from "./Acts";
import { Final } from "./Final";

const UNITS: Unit[] = [...UNITS_A, ...UNITS_B];
const KEY = "aij.v1";
type Save = { units: Record<number, { pcts: number[]; done: boolean }>; best: number };
const load = (): Save => {
  try { return JSON.parse(localStorage.getItem(KEY) || "") as Save; } catch { return { units: {}, best: 0 }; }
};
const stars = (u?: { pcts: number[]; done: boolean }) => {
  if (!u?.done) return 0;
  const a = u.pcts.reduce((s, x) => s + x, 0) / Math.max(1, u.pcts.length);
  return a >= 0.85 ? 3 : a >= 0.6 ? 2 : 1;
};

const WHO: Record<Beat["who"], { n: string; c: string; l: string }> = {
  narrator: { n: "", c: "bg-transparent", l: "" },
  sara: { n: "سارة", c: "bg-[#c9a24a] text-[#06182e]", l: "س" },
  omar: { n: "عمر", c: "bg-[#7aa2f7] text-[#06182e]", l: "ع" },
  you: { n: "أنت", c: "bg-[#3cc4c7] text-[#06182e]", l: "أ" },
};

function Beats({ beats, onEnd, endLabel }: { beats: Beat[]; onEnd: () => void; endLabel: string }) {
  const [n, setN] = useState(1);
  return (
    <div className="mx-auto max-w-2xl space-y-3">
      {beats.slice(0, n).map((b, i) => {
        const w = WHO[b.who];
        return b.who === "narrator" ? (
          <p key={i} className="animate-[fadein_.5s] rounded-xl border-r-4 border-[#3cc4c7] bg-white/[0.05] p-4 italic leading-relaxed text-white/85">{b.text}</p>
        ) : (
          <div key={i} className="flex animate-[fadein_.5s] items-start gap-3">
            <span className={`grid size-10 shrink-0 place-items-center rounded-full font-extrabold ${w.c}`}>{w.l}</span>
            <div className="rounded-2xl rounded-tr-sm bg-white/[0.09] p-3.5 leading-relaxed text-white"><div className="text-xs font-bold text-[#3cc4c7]">{w.n}</div>{b.text}</div>
          </div>
        );
      })}
      <div className="pt-2">
        {n < beats.length ? (
          <button onClick={() => setN(n + 1)} className="rounded-xl border border-white/25 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10">كمّل الحوار</button>
        ) : (
          <button onClick={onEnd} className="rounded-xl bg-[#3cc4c7] px-6 py-2.5 text-sm font-extrabold text-[#06182e] hover:bg-[#5fd6d8]">{endLabel}</button>
        )}
      </div>
    </div>
  );
}

function UnitView({ u, save, onSave, onExit }: { u: Unit; save: Save; onSave: (pcts: number[], done: boolean) => void; onExit: () => void }) {
  // stages: 0 scene, 1 learn, 2..2+acts-1 acts, then resources, then closing
  const nA = u.acts.length;
  const [st, setSt] = useState(0);
  const [pcts, setPcts] = useState<number[]>(save.units[u.id]?.pcts ?? []);
  const [fin, setFin] = useState<boolean[]>(u.acts.map(() => false));
  const labels = ["المشهد", "الفكرة", ...u.acts.map((a) => a.title), "الأدوات والملفات", "الخاتمة"];
  const set = (k: number, p: number) => {
    const n = [...pcts];
    n[k] = Math.max(n[k] ?? 0, p);
    setPcts(n);
    setFin((f) => f.map((x, i) => (i === k ? true : x)));
  };
  const last = labels.length - 1;
  return (
    <div className="mx-auto max-w-3xl">
      <button onClick={onExit} className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-white/70 hover:text-white"><ArrowRight className="size-4" />الخريطة</button>
      <div className="mb-6">
        <div className="text-sm font-bold text-[#3cc4c7]">المحطة {u.id} · {u.place}</div>
        <h2 className="mt-1 text-2xl sm:text-4xl font-extrabold leading-tight text-white">{u.title}</h2>
        <p className="mt-2 text-white/75">{u.hook}</p>
        <div className="mt-4 flex gap-1.5">{labels.map((_, i) => <div key={i} className={`h-1.5 flex-1 rounded ${i < st ? "bg-[#3cc4c7]" : i === st ? "bg-white" : "bg-white/15"}`} />)}</div>
        <div className="mt-1 text-xs text-white/60">{labels[st]}</div>
      </div>

      {st === 0 && <Beats beats={u.scene} endLabel="طيب، نتعلم" onEnd={() => setSt(1)} />}
      {st === 1 && (
        <div className="space-y-3">
          {u.learn.map((l, i) => (
            <div key={i} className="rounded-2xl border border-white/12 bg-white/[0.06] p-5 text-white">
              <h3 className="text-lg font-extrabold text-[#3cc4c7]">{l.h}</h3>
              <p className="mt-2 leading-[1.9] text-white/90">{l.p}</p>
            </div>
          ))}
          <button onClick={() => setSt(2)} className="rounded-xl bg-[#3cc4c7] px-6 py-2.5 font-extrabold text-[#06182e] hover:bg-[#5fd6d8]">يلا نجرّب بإيدينا</button>
        </div>
      )}
      {st >= 2 && st < 2 + nA && (
        <div className="space-y-5">
          <ActView key={st} a={u.acts[st - 2]} done={(p) => set(st - 2, p)} />
          {fin[st - 2] && <button onClick={() => { setSt(st + 1); }} className="rounded-xl bg-[#3cc4c7] px-6 py-2.5 font-extrabold text-[#06182e] hover:bg-[#5fd6d8]">{st - 2 + 1 < nA ? "التحدي اللي بعده" : "الأدوات والملفات"}</button>}
        </div>
      )}
      {st === 2 + nA && (
        <div className="space-y-5">
          <h3 className="text-xl font-extrabold text-white">ملفات التمرين</h3>
          <p className="text-sm text-white/70">حمّلها وجرّب بنفسك على أداة AI من اختيارك (مجانية). الملفات بيانات تجريبية مصنوعة للتدريب، مش بيانات شركة حقيقية.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {u.files.map((f) => (
              <a key={f.href} href={f.href} download className="group flex gap-3 rounded-2xl border border-white/12 bg-white/[0.06] p-4 text-white hover:border-[#3cc4c7]">
                <Download className="mt-1 size-5 shrink-0 text-[#3cc4c7]" />
                <div><div className="font-bold">{f.name}</div><div className="mt-1 text-sm text-white/70 leading-relaxed">{f.what}</div></div>
              </a>
            ))}
          </div>
          <h3 className="pt-2 text-xl font-extrabold text-white">كمان تعرف: أدوات (مدفوعة وبديلها المجاني)</h3>
          <p className="text-xs text-white/60">الأسعار من صفحات المورّدين أو مقارنات خارجية وقت المراجعة (30 نوفمبر 2026) وقد تتغيّر. «غير مؤكد» يعني ما لقيناش مصدر رسمي. جرّب قبل ما تشتري.</p>
          <div className="grid gap-3">
            {u.tools.map((t) => (
              <div key={t.name} className="rounded-2xl border border-white/12 bg-white/[0.05] p-4 text-white">
                <div className="font-extrabold">{t.name}</div>
                <dl className="mt-2 grid gap-1 text-sm text-white/85 sm:grid-cols-3">
                  <div><dt className="text-xs text-white/55">المجاني</dt>{t.free}</div>
                  <div><dt className="text-xs text-white/55">المدفوع</dt>{t.paid}</div>
                  <div><dt className="text-xs text-white/55">العربي</dt>{t.ar}</div>
                </dl>
                <a href={t.src} target="_blank" rel="noreferrer noopener" className="mt-2 inline-block text-xs text-[#3cc4c7] underline" dir="ltr">المصدر</a>
              </div>
            ))}
          </div>
          <button onClick={() => setSt(last)} className="rounded-xl bg-[#3cc4c7] px-6 py-2.5 font-extrabold text-[#06182e] hover:bg-[#5fd6d8]">أنهي المحطة</button>
        </div>
      )}
      {st === last && (
        <div className="space-y-6">
          <Beats beats={u.closing} endLabel="سجّل الإنجاز" onEnd={() => { onSave(pcts, true); onExit(); }} />
        </div>
      )}
    </div>
  );
}

function MapView({ save, unlock, open }: { save: Save; unlock: boolean; open: (i: number | "final") => void }) {
  const total = UNITS.length + 1;
  const doneN = UNITS.filter((u) => save.units[u.id]?.done).length;
  const allDone = doneN === UNITS.length;
  const gap = 132;
  const H = total * gap + 40;
  const xs = (i: number) => (i % 2 === 0 ? 72 : 28);
  const pts = Array.from({ length: total }, (_, i) => ({ x: xs(i), y: 60 + i * gap }));
  const d = pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `C ${pts[i - 1].x} ${(pts[i - 1].y + p.y) / 2}, ${p.x} ${(pts[i - 1].y + p.y) / 2}, ${p.x} ${p.y}`)).join(" ");
  const progress = doneN / (total - 1);
  const firstOpen = UNITS.findIndex((u) => !save.units[u.id]?.done);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 text-center">
        <div className="text-sm font-bold text-[#3cc4c7]">رحلة من 9 محطات وغرفة عمليات</div>
        <h1 className="mt-2 text-4xl sm:text-6xl font-extrabold leading-tight text-white">المدرّب المُعزَّز</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-white/80">أول يوم ليك رئيس قسم التدريب في «شركة الريادة»: 60 موظف، 30 يوم، 40,000 ريال. كل محطة مشكلة حقيقية، وكل حل بتجرّبه بإيدك.</p>
        <div className="mx-auto mt-5 flex max-w-sm items-center gap-3 text-xs text-white/70"><div className="h-2 flex-1 rounded bg-white/10"><div className="h-full rounded bg-[#3cc4c7] transition-all" style={{ width: `${(doneN / UNITS.length) * 100}%` }} /></div>{doneN} / {UNITS.length}</div>
      </div>
      <div className="relative mx-auto" style={{ height: H }}>
        <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          <path d={d} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="0.9" strokeDasharray="1.5 2" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 3 }} />
          <path d={d} pathLength={1} fill="none" stroke="#3cc4c7" strokeDasharray={`${progress} 1`} style={{ strokeWidth: 4, transition: "stroke-dasharray .8s" }} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        </svg>
        {pts.map((p, i) => {
          const isFinal = i === UNITS.length;
          const u = UNITS[i];
          const dn = !isFinal && save.units[u.id]?.done;
          const locked = isFinal ? !(allDone || unlock) : !unlock && i > firstOpen && firstOpen !== -1;
          const current = !isFinal && i === firstOpen;
          return (
            <button
              key={i}
              disabled={locked}
              onClick={() => open(isFinal ? "final" : i)}
              style={{ top: p.y - 34, left: `${p.x - 22}%` }}
              className={`absolute flex w-[44%] items-center gap-3 rounded-2xl border p-3 text-right transition ${locked ? "cursor-not-allowed border-white/10 bg-[#0d2039] opacity-70" : current ? "border-[#3cc4c7] bg-[#0e3a4a] hover:bg-[#12485a]" : "border-white/20 bg-[#112a47] hover:border-[#3cc4c7]"} ${isFinal && !locked ? "!border-[#c9a24a] !bg-[#33300f]" : ""}`}
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-full font-extrabold ${dn ? "bg-[#3cc4c7] text-[#06182e]" : isFinal ? "bg-[#c9a24a] text-[#06182e]" : "bg-white/12 text-white"}`}>{locked ? <Lock className="size-4" /> : dn ? <Check className="size-5" /> : isFinal ? "★" : u.id}</span>
              <span className="min-w-0 text-white">
                <span className="block text-[11px] text-white/60">{isFinal ? "المرحلة الأخيرة" : u.place}</span>
                <span className="block text-sm font-extrabold leading-snug">{isFinal ? "غرفة العمليات" : u.title.split(":")[0]}</span>
                {dn && <span className="mt-0.5 flex">{[1, 2, 3].map((s) => <Star key={s} className={`size-3.5 ${s <= stars(save.units[u.id]) ? "fill-[#c9a24a] text-[#c9a24a]" : "text-white/25"}`} />)}</span>}
                {isFinal && save.best > 0 && <span className="block text-xs text-[#c9a24a]">أفضل نتيجة: {save.best}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Journey({ unlock }: { unlock: boolean }) {
  const [save, setSave] = useState<Save>({ units: {}, best: 0 });
  const [view, setView] = useState<number | "final" | null>(null);
  useEffect(() => setSave(load()), []);
  const persist = (s: Save) => { setSave(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } };
  const u = typeof view === "number" ? UNITS[view] : null;
  const xp = useMemo(() => Object.values(save.units).reduce((s, x) => s + x.pcts.reduce((a, b) => a + Math.round(b * 10), 0), 0) + save.best, [save]);
  return (
    <div dir="rtl" className="min-h-screen bg-[#0a1a30] text-white">
      <style>{`@keyframes fadein{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0a1a30]/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-sm font-bold text-white/75 hover:text-white">إسلام سلمي</Link>
          <button onClick={() => setView(null)} className="text-sm font-bold text-white/75 hover:text-white">الخريطة</button>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">نقاطك: <span className="text-[#3cc4c7]">{xp}</span></span>
        </div>
      </header>
      <main className="px-4 pb-24 pt-8 sm:pt-12">
        {view === null && <MapView save={save} unlock={unlock} open={(i) => setView(i)} />}
        {u && <UnitView key={u.id} u={u} save={save} onExit={() => { setView(null); window.scrollTo(0, 0); }} onSave={(pcts, done) => persist({ ...save, units: { ...save.units, [u.id]: { pcts, done } } })} />}
        {view === "final" && <Final onExit={() => setView(null)} onBest={(s) => persist({ ...save, best: Math.max(save.best, s) })} />}
      </main>
    </div>
  );
}
