import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Check, X } from "lucide-react";
import type { Act, BudgetAct, ChoiceAct, FlawAct, OrderAct, PickAct, PromptAct, RoiAct, SortAct } from "@/lib/ai-journey/types";

export type ActDone = (pct: number) => void;

export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

export function shuffle<T>(a: T[], seed?: number): T[] {
  const r = [...a];
  let s = seed ?? Math.floor(Math.random() * 1e9);
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const card = "rounded-2xl border border-white/12 bg-white/[0.06] backdrop-blur p-5 sm:p-6";
const btn = "rounded-xl px-5 py-2.5 text-sm font-bold transition";
const primary = `${btn} bg-[#3cc4c7] text-[#06182e] hover:bg-[#5fd6d8] disabled:opacity-40 disabled:hover:bg-[#3cc4c7]`;
const ghost = `${btn} border border-white/25 text-white hover:bg-white/10`;

function Head({ title, intro }: { title: string; intro?: string }) {
  return (
    <div>
      <h3 className="text-xl sm:text-2xl font-extrabold text-white">{title}</h3>
      {intro && <p className="mt-2 text-white/80 leading-relaxed">{intro}</p>}
    </div>
  );
}

function Verdict({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <div className={`mt-3 flex gap-2 rounded-xl border p-3 text-sm leading-relaxed ${ok ? "border-emerald-300/40 bg-emerald-400/10 text-emerald-50" : "border-rose-300/40 bg-rose-400/10 text-rose-50"}`}>
      {ok ? <Check className="size-4 mt-0.5 shrink-0" /> : <X className="size-4 mt-0.5 shrink-0" />}
      <div>{children}</div>
    </div>
  );
}

function ChoiceView({ a, done }: { a: ChoiceAct; done: ActDone }) {
  const opts = useMemo(() => shuffle(a.opts), [a]);
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="space-y-4">
      <Head title={a.title} intro={a.q} />
      <div className="grid gap-3">
        {opts.map((o, i) => {
          const shown = sel !== null;
          const chosen = sel === i;
          return (
            <div key={i}>
              <button
                disabled={shown}
                onClick={() => { setSel(i); done(o.ok ? 1 : 0); }}
                className={`w-full text-right rounded-xl border p-4 transition leading-relaxed ${shown ? (o.ok ? "border-emerald-300/60 bg-emerald-400/10" : chosen ? "border-rose-300/60 bg-rose-400/10" : "border-white/10 opacity-70") : "border-white/20 hover:border-[#3cc4c7] hover:bg-white/[0.06]"} text-white`}
              >
                {o.x}
              </button>
              {shown && (chosen || o.ok) && <Verdict ok={o.ok}>{o.why}</Verdict>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FlawView({ a, done }: { a: FlawAct; done: ActDone }) {
  const [hit, setHit] = useState<Set<number>>(new Set());
  const [fin, setFin] = useState(false);
  const total = a.segs.filter((s) => s.flaw).length;
  const toggle = (i: number) => {
    if (fin) return;
    const n = new Set(hit);
    n.has(i) ? n.delete(i) : n.add(i);
    setHit(n);
  };
  const found = [...hit].filter((i) => a.segs[i].flaw).length;
  const wrong = hit.size - found;
  const pct = Math.max(0, Math.min(1, (found - wrong * 0.5) / total));
  return (
    <div className="space-y-4">
      <Head title={a.title} intro={a.intro} />
      <div className={`${card} text-lg leading-[2.1] text-white`}>
        {a.segs.map((s, i) => {
          const on = hit.has(i);
          let cls = "cursor-pointer rounded px-0.5 transition ";
          if (fin) cls += s.flaw ? (on ? "bg-emerald-400/30" : "bg-amber-400/30 underline decoration-wavy") : on ? "bg-rose-400/30 line-through" : "";
          else cls += on ? "bg-[#3cc4c7]/30" : "hover:bg-white/10";
          return <span key={i} onClick={() => toggle(i)} className={cls}>{s.s}</span>;
        })}
      </div>
      {!fin ? (
        <button className={primary} disabled={hit.size === 0} onClick={() => { setFin(true); done(pct); }}>تأكد من اختياراتي</button>
      ) : (
        <div className="space-y-2">
          <Verdict ok={found === total && wrong === 0}>لقيت {found} من {total} مشاكل{wrong ? `، واخترت ${wrong} جملة سليمة` : ""}.</Verdict>
          {a.segs.map((s, i) => s.flaw && (
            <div key={i} className="rounded-xl border border-white/12 p-3 text-sm text-white/90 leading-relaxed">
              <b className="text-[#3cc4c7]">«{s.s.trim().slice(0, 48)}…»</b> {s.flaw}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SortView({ a, done }: { a: SortAct; done: ActDone }) {
  const items = useMemo(() => shuffle(a.items), [a]);
  const [i, setI] = useState(0);
  const [ok, setOk] = useState(0);
  const [last, setLast] = useState<{ good: boolean; why: string } | null>(null);
  const fin = i >= items.length;
  const cur = items[i];
  const pick = (id: string) => {
    if (last) return;
    const good = cur.b === id;
    if (good) setOk((n) => n + 1);
    setLast({ good, why: cur.why });
  };
  const next = () => {
    const ni = i + 1;
    setI(ni);
    setLast(null);
    if (ni >= items.length) done(ok / items.length);
  };
  return (
    <div className="space-y-4">
      <Head title={a.title} intro={a.intro} />
      {!fin ? (
        <>
          <div className="flex items-center gap-2 text-xs text-white/70">
            <div className="h-1.5 flex-1 rounded bg-white/10"><div className="h-full rounded bg-[#3cc4c7] transition-all" style={{ width: `${(i / items.length) * 100}%` }} /></div>
            {i + 1} / {items.length}
          </div>
          <div className={`${card} text-lg leading-relaxed text-white min-h-[96px] flex items-center`}>{cur.x}</div>
          <div className="grid gap-2 sm:grid-cols-3">
            {a.buckets.map((b) => (
              <button key={b.id} disabled={!!last} onClick={() => pick(b.id)} className={`${ghost} ${last && cur.b === b.id ? "!border-emerald-300 !bg-emerald-400/15" : ""}`}>{b.label}</button>
            ))}
          </div>
          {last && (
            <>
              <Verdict ok={last.good}>{last.good ? "صح. " : "مش كده. "}{last.why}</Verdict>
              <button className={primary} onClick={next}>{i + 1 === items.length ? "شوف نتيجتك" : "اللي بعده"}</button>
            </>
          )}
        </>
      ) : (
        <Verdict ok={ok / items.length >= 0.7}>نتيجتك: {ok} من {items.length}.</Verdict>
      )}
    </div>
  );
}

function PickView({ a, done }: { a: PickAct; done: ActDone }) {
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [fin, setFin] = useState(false);
  const toggle = (i: number) => {
    if (fin) return;
    const n = new Set(sel);
    n.has(i) ? n.delete(i) : n.add(i);
    setSel(n);
  };
  const correct = a.items.filter((x, i) => x.ok === sel.has(i)).length;
  return (
    <div className="space-y-4">
      <Head title={a.title} intro={a.intro} />
      <div className="grid gap-3">
        {a.items.map((o, i) => {
          const on = sel.has(i);
          return (
            <div key={i}>
              <button onClick={() => toggle(i)} className={`w-full text-right rounded-xl border p-4 leading-relaxed text-white transition ${fin ? (o.ok === on ? "border-emerald-300/60 bg-emerald-400/10" : "border-rose-300/60 bg-rose-400/10") : on ? "border-[#3cc4c7] bg-[#3cc4c7]/15" : "border-white/20 hover:bg-white/[0.06]"}`}>
                <span className="inline-block size-4 align-middle ml-2 rounded border border-white/50">{on && <Check className="size-4" />}</span>{o.x}
              </button>
              {fin && <Verdict ok={o.ok === on}>{o.ok ? "مدعوم/مناسب. " : "غير مدعوم/غير مناسب. "}{o.why}</Verdict>}
            </div>
          );
        })}
      </div>
      {!fin && <button className={primary} onClick={() => { setFin(true); done(correct / a.items.length); }}>تأكد</button>}
    </div>
  );
}

function OrderView({ a, done }: { a: OrderAct; done: ActDone }) {
  const start = useMemo(() => {
    let s = shuffle(a.steps.map((_, i) => i));
    if (s.every((v, i) => v === i)) s = [...s].reverse();
    return s;
  }, [a]);
  const [ord, setOrd] = useState(start);
  const [fin, setFin] = useState(false);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= ord.length || fin) return;
    const n = [...ord];
    [n[i], n[j]] = [n[j], n[i]];
    setOrd(n);
  };
  const right = ord.filter((v, i) => v === i).length;
  return (
    <div className="space-y-4">
      <Head title={a.title} intro={a.intro} />
      <div className="grid gap-2">
        {ord.map((v, i) => (
          <div key={v} className={`flex items-center gap-3 rounded-xl border p-3 text-white ${fin ? (v === i ? "border-emerald-300/60 bg-emerald-400/10" : "border-rose-300/60 bg-rose-400/10") : "border-white/20 bg-white/[0.04]"}`}>
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-bold">{i + 1}</span>
            <span className="flex-1 leading-relaxed">{a.steps[v].x}</span>
            {!fin && (
              <span className="flex flex-col gap-1">
                <button aria-label="لفوق" onClick={() => move(i, -1)} className="rounded p-1 hover:bg-white/10"><ArrowUp className="size-4" /></button>
                <button aria-label="لتحت" onClick={() => move(i, 1)} className="rounded p-1 hover:bg-white/10"><ArrowDown className="size-4" /></button>
              </span>
            )}
          </div>
        ))}
      </div>
      {!fin ? (
        <button className={primary} onClick={() => { setFin(true); done(right / ord.length); }}>تأكد من الترتيب</button>
      ) : (
        <div className="space-y-2">
          <Verdict ok={right === ord.length}>{right} من {ord.length} في مكانها. الترتيب الصحيح:</Verdict>
          {a.steps.map((s, i) => (
            <div key={i} className="rounded-xl border border-white/12 p-3 text-sm text-white/90"><b className="text-[#3cc4c7]">{i + 1}.</b> {s.x} <span className="text-white/65">— {s.why}</span></div>
          ))}
        </div>
      )}
    </div>
  );
}

export function scorePrompt(a: PromptAct, text: string) {
  const t = norm(text);
  const res = a.rubric.map((r) => ({ ...r, hit: r.any.some((k) => t.includes(norm(k))) }));
  const hits = res.filter((r) => r.hit).length;
  return { res, hits, short: text.trim().length < 50 };
}

export function PromptBox({ a, onScore, compact }: { a: PromptAct; onScore: (p: number) => void; compact?: boolean }) {
  const [text, setText] = useState("");
  const [out, setOut] = useState<ReturnType<typeof scorePrompt> | null>(null);
  const run = () => {
    const r = scorePrompt(a, text);
    setOut(r);
    onScore(r.short ? 0.2 * (r.hits / a.rubric.length) : r.hits / a.rubric.length);
  };
  return (
    <div className="space-y-4">
      {!compact && <Head title={a.title} intro={a.intro} />}
      <div className={`${card} text-sm leading-relaxed text-white/90`}><b className="text-[#3cc4c7]">الموقف: </b>{a.scenario}</div>
      <textarea
        dir="rtl"
        disabled={!!out}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={7}
        placeholder="اكتب أمرك هنا..."
        className="w-full rounded-xl border border-white/25 bg-[#0a1a30] p-4 text-white placeholder:text-white/40 focus:border-[#3cc4c7] focus:outline-none leading-relaxed"
      />
      {!out && <button className={primary} disabled={text.trim().length < 15} onClick={run}>قيّم أمري</button>}
      {out && (
        <div className="space-y-3">
          {out.short && <Verdict ok={false}>الأمر قصير جداً. الأمر الجيد فيه تفاصيل كفاية.</Verdict>}
          <div className="grid gap-2 sm:grid-cols-2">
            {out.res.map((r) => (
              <div key={r.id} className={`rounded-xl border p-3 text-sm ${r.hit ? "border-emerald-300/50 bg-emerald-400/10 text-emerald-50" : "border-amber-300/50 bg-amber-400/10 text-amber-50"}`}>
                <b>{r.hit ? "✓ " : "✗ "}{r.label}</b>
                {!r.hit && <div className="mt-1 text-white/85">{r.tip}</div>}
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-white/15 p-4 text-sm leading-relaxed text-white/90">
            <b className="text-[#3cc4c7]">نموذج لأمر كامل (قارن، مش لازم تنسخ):</b>
            <p className="mt-2">{a.model}</p>
          </div>
          <p className="text-xs text-white/60">التقييم هنا بيدور على وجود العناصر الخمسة في كلامك، مش على جودة الصياغة نفسها. جرّب أمرك الحقيقي في أي أداة وقارن الرد.</p>
        </div>
      )}
    </div>
  );
}

function PromptView({ a, done }: { a: PromptAct; done: ActDone }) {
  return <PromptBox a={a} onScore={done} />;
}

function BudgetView({ a, done }: { a: BudgetAct; done: ActDone }) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [fin, setFin] = useState(false);
  const chosen = a.items.filter((i) => sel.has(i.id));
  const total = chosen.reduce((s, i) => s + i.cost, 0);
  const covered = new Set(chosen.flatMap((i) => i.tags));
  const missing = a.need.filter((n) => !covered.has(n.tag));
  const bads = chosen.filter((i) => i.bad);
  const over = total > a.cap;
  const valid = !over && missing.length === 0 && bads.length === 0;
  const toggle = (id: string) => {
    if (fin) return;
    const n = new Set(sel);
    n.has(id) ? n.delete(id) : n.add(id);
    setSel(n);
  };
  const pct = valid ? 1 : Math.max(0, (a.need.length - missing.length) / a.need.length - (over ? 0.3 : 0) - bads.length * 0.15);
  return (
    <div className="space-y-4">
      <Head title={a.title} intro={a.intro} />
      <div className={`${card} flex flex-wrap items-center gap-3 text-sm text-white`}>
        <b className={over ? "text-rose-300" : "text-[#3cc4c7]"}>{total.toLocaleString("en-US")} / {a.cap.toLocaleString("en-US")} {a.unit}</b>
        {a.need.map((n) => (
          <span key={n.tag} className={`rounded-full border px-2.5 py-0.5 text-xs ${covered.has(n.tag) ? "border-emerald-300/60 bg-emerald-400/15" : "border-white/25 text-white/70"}`}>{covered.has(n.tag) ? "✓ " : ""}{n.label}</span>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {a.items.map((i) => {
          const on = sel.has(i.id);
          return (
            <button key={i.id} onClick={() => toggle(i.id)} className={`text-right rounded-xl border p-3 transition text-white ${on ? "border-[#3cc4c7] bg-[#3cc4c7]/15" : "border-white/20 hover:bg-white/[0.06]"}`}>
              <div className="font-bold leading-snug">{i.name}</div>
              <div className="mt-1 text-xs text-white/70">{i.bad && !i.cost ? "السعر غير مؤكد" : i.cost ? `${i.cost.toLocaleString("en-US")} ${a.unit}` : "مجاني"} · {i.note}</div>
              {fin && on && i.bad && <div className="mt-1 text-xs text-rose-200">{i.bad}</div>}
            </button>
          );
        })}
      </div>
      {!fin ? (
        <button className={primary} disabled={sel.size === 0} onClick={() => { setFin(true); done(pct); }}>اعتمد المجموعة</button>
      ) : (
        <Verdict ok={valid}>
          {valid ? "مجموعة متوازنة: غطت كل الاحتياجات داخل الميزانية، بدون التزام غير مؤكد." : [
            over ? `تخطيت الميزانية بـ ${(total - a.cap).toLocaleString("en-US")}. ` : "",
            missing.length ? `ناقص: ${missing.map((m) => m.label).join("، ")}. ` : "",
            bads.length ? `مشكلة: ${bads.map((b) => b.bad).join(" ")}` : "",
          ].join("")}
        </Verdict>
      )}
    </div>
  );
}

function RoiView({ a, done }: { a: RoiAct; done: ActDone }) {
  const [cost, setCost] = useState(40000);
  const [esc0, setEsc0] = useState(120);
  const [esc1, setEsc1] = useState(84);
  const [per, setPer] = useState(500);
  const [days0, setDays0] = useState(5);
  const [days1, setDays1] = useState(3.5);
  const [attr, setAttr] = useState(100);
  const [fin, setFin] = useState(false);
  const benefit = ((esc0 - esc1) * per * 3 + (days0 - days1) * 60 * 300) * (attr / 100);
  const roi = ((benefit - cost) / cost) * 100;
  const N = ({ l, v, s, step = 1 }: { l: string; v: number; s: (n: number) => void; step?: number }) => (
    <label className="flex items-center justify-between gap-3 text-sm text-white/90">{l}
      <input type="number" dir="ltr" value={v} step={step} onChange={(e) => s(Number(e.target.value) || 0)} disabled={fin} className="w-28 rounded-lg border border-white/25 bg-[#0a1a30] px-2 py-1.5 text-white" />
    </label>
  );
  return (
    <div className="space-y-4">
      <Head title={a.title} intro={a.intro} />
      <div className={`${card} grid gap-3 sm:grid-cols-2`}>
        <N l="تكلفة المشروع (ريال)" v={cost} s={setCost} step={1000} />
        <N l="شكاوى متصاعدة/شهر قبل" v={esc0} s={setEsc0} />
        <N l="شكاوى متصاعدة/شهر بعد" v={esc1} s={setEsc1} />
        <N l="تكلفة الشكوى المتصاعدة (ريال)" v={per} s={setPer} step={10} />
        <N l="أيام الوصول للإنتاجية قبل" v={days0} s={setDays0} step={0.5} />
        <N l="أيام الوصول للإنتاجية بعد" v={days1} s={setDays1} step={0.5} />
        <div className="sm:col-span-2 text-sm text-white/90">
          <div className="flex justify-between"><span>نسبة الأثر المنسوبة للتدريب (باقي النسبة: موسم الطلب، تحسين النظام، عوامل أخرى)</span><b className="text-[#3cc4c7]">{attr}%</b></div>
          <input type="range" min={10} max={100} step={5} value={attr} onChange={(e) => setAttr(Number(e.target.value))} disabled={fin} className="mt-2 w-full accent-[#3cc4c7]" />
        </div>
      </div>
      <div className={`${card} flex flex-wrap items-center justify-between gap-3 text-white`}>
        <div>منافع منسوبة: <b>{Math.round(benefit).toLocaleString("en-US")}</b> ريال (3 شهور شكاوى + أيام إنتاجية لـ60 موظف بتكلفة 300 ريال/يوم)</div>
        <div className={`text-2xl font-extrabold ${roi >= 0 ? "text-emerald-300" : "text-rose-300"}`}>ROI {Math.round(roi)}%</div>
      </div>
      {!fin ? (
        <button className={primary} onClick={() => { setFin(true); done(attr <= 70 ? 1 : 0.4); }}>اعتمد هذا التقدير للمدير المالي</button>
      ) : (
        <Verdict ok={attr <= 70}>{attr <= 70 ? "قدّرت إن جزء من الأثر لعوامل أخرى. ده تقدير أمين ويمكن الدفاع عنه." : "نسبت 100% من الأثر للتدريب. شهر واحد ومعاه موسم طلب وتحسينات نظام: الرقم هيتشكك فيه. جرّب تخفض النسبة وتقول «تقدير أولي»."}</Verdict>
      )}
    </div>
  );
}

export function ActView({ a, done }: { a: Act; done: ActDone }) {
  switch (a.t) {
    case "choice": return <ChoiceView a={a} done={done} />;
    case "flaw": return <FlawView a={a} done={done} />;
    case "sort": return <SortView a={a} done={done} />;
    case "pick": return <PickView a={a} done={done} />;
    case "order": return <OrderView a={a} done={done} />;
    case "prompt": return <PromptView a={a} done={done} />;
    case "budget": return <BudgetView a={a} done={done} />;
    case "roi": return <RoiView a={a} done={done} />;
  }
}
