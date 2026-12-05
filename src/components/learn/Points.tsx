import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Play, RotateCcw, Check, Users } from "lucide-react";
import { GameShell, Debrief } from "./ui";
import type { Mistake, MLevel } from "./debrief";
import { ELEMS, KINDS, Config, Elem, L, makeLearners, stepWeek, activeCount, gaming, comprehension, engagement } from "./sim";

const BEHAV: Record<string, string> = { start: "يبدأ الوحدة", finish: "يكمل الوحدة", correct: "يجيب صح", help: "يساعد زميلا", weekly: "يعود كل أسبوع" };
const BUDGET = 8, MAXE = 4;
const SEED = 7;
const defaultCfg = (): Config => ({ elems: [], links: {}, pts: { start: 25, finish: 25, correct: 25, help: 25 } });

function baseline() {
  const tot = Array(9).fill(0);
  for (let s = 1; s <= 20; s++) { const ls = makeLearners(s); tot[0] += 40; for (let t = 1; t <= 8; t++) { stepWeek(ls, defaultCfg(), t, s); tot[t] += activeCount(ls); } }
  return tot.map((x) => x / 20);
}
const BASE = baseline();

type Run = { cfg: Config; swap: boolean; series: number[]; byKind: Record<string, number>; completion: number; comp: number; intrShare: number; warnings: string[]; learn: number };

function warnings(ls: L[], cfg: Config, series: number[], upto: number): string[] {
  const w: string[] = [];
  const g = gaming(cfg);
  const alive = (k: string) => ls.filter((l) => l.kind === k && (l.alive || l.dropWeek > upto)).length;
  if (cfg.elems.includes("board")) {
    const byPerf = [...ls].sort((a, b) => a.perf - b.perf).slice(0, 13);
    const lost = byPerf.filter((l) => !l.alive && l.dropWeek <= upto).length;
    if (lost >= 5) w.push("المتأخرون يتركون الدورة: لوحة الترتيب تحبطهم. الحل في الدليل: أخفِ الترتيب العام وقارن الشخص بنفسه سابقا.");
  }
  if (g > 0.55 && cfg.elems.includes("points")) w.push("النقاط مرتفعة والفهم ضعيف: يلعبون النظام لا المحتوى. الحل: اربط النقاط بنتيجة الفهم وقلل نقاط الأفعال السهلة.");
  if (upto >= 4 && series[3] - series[4] >= 3 && series[2] - series[3] <= 2) w.push("الإكمال كان ثابتا ثم هبط: زال أثر الجِدة. الحل: أضف تحديات جديدة وأهدافا أسبوعية وفصلا جديدا من القصة.");
  if (cfg.elems.includes("prizes") && upto >= 5) w.push("انتهت الجوائز فتبخر الاهتمام: المكافآت الملموسة المشروطة تقلل الدافعية الداخلية (ديسي وزملاؤه 1999).");
  if (cfg.elems.includes("badges") && !cfg.elems.some((e) => ["story", "team", "choice"].includes(e)) && upto >= 4) w.push("لا أحد يهتم بالشارات: الشارات بلا معنى. اربطها بإنجازات حقيقية وقلل عددها.");
  KINDS.forEach((k) => { if (alive(k.id) <= 4 && upto >= 4) w.push(`مجموعة «${k.n}» تتسرب (بقي ${alive(k.id)} من 10): ${k.d} ولا يوجد عنصر يخدمهم.`); });
  return Array.from(new Set(w));
}

function DesignPanel({ cfg, setCfg, locked }: { cfg: Config; setCfg: (c: Config) => void; locked?: boolean }) {
  const cost = cfg.elems.reduce((s, e) => s + ELEMS.find((x) => x.id === e)!.cost, 0);
  const toggle = (id: Elem) => {
    const on = cfg.elems.includes(id); const el = ELEMS.find((x) => x.id === id)!;
    if (!on && (cfg.elems.length >= MAXE || cost + el.cost > BUDGET)) return;
    const elems = on ? cfg.elems.filter((x) => x !== id) : [...cfg.elems, id];
    const links = { ...cfg.links }; if (on) delete links[id];
    setCfg({ ...cfg, elems, links });
  };
  const sum = Object.values(cfg.pts).reduce((a, b) => a + b, 0);
  const setPt = (k: keyof Config["pts"], d: number) => setCfg({ ...cfg, pts: { ...cfg.pts, [k]: Math.max(0, Math.min(100, cfg.pts[k] + d)) } });
  const linked = cfg.elems.every((e) => cfg.links[e]);
  const checks = [
    [cfg.elems.length >= 2 && cfg.elems.length <= MAXE, "عنصران إلى أربعة فقط، لا كل العناصر"],
    [linked && cfg.elems.length > 0, "كل عنصر مرتبط بسلوك مكتوب"],
    [!cfg.elems.includes("points") || sum === 100, "جدول النقاط مجموعه 100 ويُفهم بنظرة"],
    [!cfg.elems.includes("prizes"), "لا جوائز مادية تضعف الاهتمام الأصلي"],
  ] as [boolean, string][];
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <div className="glass rounded-3xl p-5">
          <div className="flex items-center justify-between text-sm font-bold"><span>اختر العناصر</span><span className="tabular-nums text-white/60">التعقيد {cost}/{BUDGET} · العناصر {cfg.elems.length}/{MAXE}</span></div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">{ELEMS.map((e) => { const on = cfg.elems.includes(e.id); const dis = !on && (cfg.elems.length >= MAXE || cost + e.cost > BUDGET); return (
            <button key={e.id} disabled={dis} onClick={() => toggle(e.id)} className={`rounded-2xl p-3 text-right transition ${on ? "bg-accent text-[var(--navy-deep)]" : "bg-white/8 hover:bg-white/15"} ${dis ? "opacity-35" : ""}`} style={on ? undefined : { background: "color-mix(in oklab, white 8%, transparent)" }}>
              <div className="flex items-center justify-between"><b>{e.n}</b><span className="rounded-full bg-black/25 px-2 text-xs">{e.cost}</span></div><div className={`text-xs ${on ? "opacity-80" : "text-white/55"}`}>{e.d} · {e.serves}</div>
            </button>); })}</div>
        </div>
        {cfg.elems.length > 0 && (
          <div className="glass rounded-3xl p-5">
            <div className="text-sm font-bold">لأي سلوك يخدم كل عنصر؟</div>
            <div className="mt-3 space-y-2">{cfg.elems.map((e) => (
              <div key={e} className="flex flex-wrap items-center gap-2 text-sm"><span className="w-28 font-bold">{ELEMS.find((x) => x.id === e)!.n}</span>
                {Object.entries(BEHAV).map(([k, v]) => <button key={k} onClick={() => setCfg({ ...cfg, links: { ...cfg.links, [e]: k } })} className={`rounded-full px-3 py-1 text-xs ${cfg.links[e] === k ? "bg-accent text-[var(--navy-deep)] font-bold" : "bg-white/10 hover:bg-white/20"}`}>{v}</button>)}
              </div>))}</div>
          </div>
        )}
        {cfg.elems.includes("points") && (
          <div className="glass rounded-3xl p-5">
            <div className="flex items-center justify-between text-sm font-bold"><span>جدول النقاط (100 نقطة تُوزع)</span><span className={sum === 100 ? "text-accent" : "text-warn"}>{sum}/100</span></div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">{(["start", "finish", "correct", "help"] as const).map((k) => (
              <div key={k} className="flex items-center justify-between rounded-xl bg-white/8 px-3 py-2 text-sm" style={{ background: "color-mix(in oklab, white 8%, transparent)" }}><span>{BEHAV[k]}</span>
                <span className="flex items-center gap-2"><button className="size-7 rounded-full bg-white/15" onClick={() => setPt(k, -5)}>−</button><b className="w-8 text-center tabular-nums">{cfg.pts[k]}</b><button className="size-7 rounded-full bg-white/15" onClick={() => setPt(k, 5)}>+</button></span></div>))}</div>
            <p className="mt-2 text-xs text-white/50">تلميح من الدليل: النقاط على الأفعال المهمة، لا على فتح الصفحة فقط.</p>
          </div>
        )}
      </div>
      <aside className="glass h-fit rounded-3xl p-5 lg:sticky lg:top-24">
        <div className="text-sm font-bold">قائمة فحص التصميم</div>
        <ul className="mt-3 space-y-2 text-sm">{checks.map(([ok, t], i) => <li key={i} className={`flex gap-2 ${ok ? "text-accent" : "text-white/55"}`}><Check className={`mt-0.5 size-4 shrink-0 ${ok ? "" : "opacity-30"}`} />{t}</li>)}</ul>
        {locked && <p className="mt-3 text-xs text-warn">تغيير واحد فقط بين الجولات: غيّر عنصرا واحدا حتى تعرف أيّ تعديل أحدث الفرق.</p>}
      </aside>
    </div>
  );
}

function Chart({ series, upto }: { series: number[]; upto: number }) {
  const W = 560, H = 220, px = 34, py = 18;
  const x = (i: number) => px + (i * (W - px - 10)) / 8, y = (v: number) => H - py - (v / 40) * (H - 2 * py);
  const line = (a: number[], n: number) => a.slice(0, n + 1).map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ direction: "ltr" }}>
      {[0, 10, 20, 30, 40].map((v) => <g key={v}><line x1={px} x2={W - 10} y1={y(v)} y2={y(v)} stroke="white" strokeOpacity=".08" /><text x={px - 6} y={y(v) + 4} fontSize="10" fill="white" fillOpacity=".5" textAnchor="end">{v}</text></g>)}
      {Array.from({ length: 9 }).map((_, i) => <text key={i} x={x(i)} y={H - 2} fontSize="10" fill="white" fillOpacity=".5" textAnchor="middle">{i}</text>)}
      <path d={line(BASE, 8)} fill="none" stroke="white" strokeOpacity=".35" strokeDasharray="4 5" />
      <path d={line(series, upto)} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {series.slice(0, upto + 1).map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="4" fill="var(--accent)" />)}
    </svg>
  );
}

const ptsMistakes = (last: Run, cfgAtPause: Config | null, cfg: Config): Mistake[] => {
  const c = last.cfg; const changed = cfgAtPause ? JSON.stringify(cfgAtPause) !== JSON.stringify(cfg) : false;
  const socialLeft = last.byKind.social;
  return [
    { id: "board", title: "لوحة ترتيب عامة للجميع", hit: c.elems.includes("board"), evidence: c.elems.includes("board") ? `اخترت لوحة الترتيب. بقي من «الاجتماعيين» ${socialLeft} من 10.` : "لم تستخدم لوحة ترتيب عامة.", fix: "ترتيب فرق، أو ترتيب شخصي، أو مقارنة بنفسك سابقا.", ref: "ص 21" },
    { id: "prizes", title: "جوائز مادية كبيرة", hit: c.elems.includes("prizes"), evidence: c.elems.includes("prizes") ? "اخترت جوائز مادية، وهي تنقل الاهتمام إلى الجائزة." : "لم تستخدم جوائز مادية.", fix: "مكافآت معنوية، وجوائز رمزية.", ref: "ص 21" },
    { id: "attend", title: "نقاط على الحضور فقط", hit: c.elems.includes("points") && (c.pts.start >= 50), evidence: c.elems.includes("points") ? `نقاط بدء الوحدة ${c.pts.start} من 100.` : "لم تستخدم النقاط.", fix: "اربط النقاط بالفهم والتطبيق: إكمال الوحدة والإجابة الصحيحة.", ref: "ص 21" },
    { id: "follow", title: "عدم المتابعة وتعديل الخطة", hit: !changed, evidence: changed ? "عدلت تصميمك بعد علامات التحذير." : "لم تعدل شيئا بعد توقف الأسبوع 4.", fix: "أرقام أسبوعية، وتعديل واحد كل أسبوعين.", ref: "ص 21" },
    { id: "weak", title: "تلعيب محتوى ضعيف", hit: false, evidence: "اللعبة لا تقيس جودة المحتوى. هذا خطر يبقى في عملك.", fix: "أصلح المحتوى أولا، فمحتوى ممل بنقاط يبقى مملا.", ref: "ص 21" },
  ];
};
const PMEASURE: MLevel[] = [
  { name: "", ask: "ماذا تسأل المتدرب؟", opts: [
    { t: "عدد مرات فتح لوحة الترتيب", good: false, note: "يقيس الفضول لا الشعور." },
    { t: "هل شعرت أن النقاط تساعدك أم تضغط عليك؟", good: true, note: "يكشف إن كان التلعيب يخدم الدافعية أم يضرها." },
    { t: "عدد النقاط الموزعة", good: false, note: "رقم من صنعك أنت." } ] },
  { name: "", ask: "كيف تعرف أنهم فهموا؟", opts: [
    { t: "نسبة الإكمال", good: false, note: "إكمال لا يعني فهما. كثيرون يلعبون النظام." },
    { t: "درجات اختبارات الوحدات قبل التلعيب وبعده", good: true, note: "فهم يقارن بما قبل." },
    { t: "عدد الشارات الممنوحة", good: false, note: "نشاط لا تعلم." } ] },
  { name: "", ask: "كيف تعرف أنهم يطبقون؟", opts: [
    { t: "عدد مرات الدخول للمنصة", good: false, note: "حضور رقمي لا تطبيق." },
    { t: "ترتيبهم في اللوحة", good: false, note: "ترتيب داخل اللعبة." },
    { t: "مهمة تطبيقية في عملهم بعد الدورة، يراجعها المدير", good: true, note: "سلوك في العمل يراه شخص آخر." } ] },
  { name: "", ask: "أي مؤشر عمل ستتابعه؟", opts: [
    { t: "إجمالي النقاط في الشركة", good: false, note: "رقم داخل النظام." },
    { t: "عدد المتدربين المسجلين", good: false, note: "حجم لا أثر." },
    { t: "مؤشر عمل واحد مرتبط بالدورة، كزمن إنجاز المهمة أو الأخطاء", good: true, note: "أثر في العمل الفعلي." } ] },
];

export default function Points() {
  const [stage, setStage] = useState<"intro" | "design" | "run" | "pause" | "result">("intro");
  const [cfg, setCfg] = useState<Config>(defaultCfg());
  const [week, setWeek] = useState(0);
  const [series, setSeries] = useState<number[]>([40]);
  const lsRef = useRef<L[]>(makeLearners(SEED));
  const [runs, setRuns] = useState<Run[]>([]);
  const [swapped, setSwapped] = useState(false);
  const [cfgAtPause, setCfgAtPause] = useState<Config | null>(null);
  const [warn, setWarn] = useState<string[]>([]);

  const start = () => { lsRef.current = makeLearners(SEED); setSeries([40]); setWeek(0); setSwapped(false); setCfgAtPause(null); setWarn([]); setStage("run"); };
  useEffect(() => {
    if (stage !== "run") return;
    const t = setTimeout(() => {
      const nw = week + 1; stepWeek(lsRef.current, cfg, nw, SEED);
      const s = [...series, activeCount(lsRef.current)]; setSeries(s); setWeek(nw);
      if (nw === 4 && !swapped) { setWarn(warnings(lsRef.current, cfg, s, 4)); setCfgAtPause(cfg); setStage("pause"); }
      else if (nw === 8) finish(s);
    }, 650);
    return () => clearTimeout(t);
  }, [stage, week]);

  const finish = (s: number[]) => {
    const ls = lsRef.current;
    const byKind: Record<string, number> = {}; KINDS.forEach((k) => (byKind[k.id] = ls.filter((l) => l.kind === k.id && l.alive).length));
    const completion = s[8] / 40;
    let I = 0, E = 0; ls.forEach((l) => l.eng.forEach((_, i) => { const r = engagement(l, cfg, i + 1, 0.5); I += r.intr; E += r.ext; }));
    const comp = comprehension(cfg) / 100;
    const w = warnings(ls, cfg, s, 8); setWarn(w);
    const run: Run = { cfg, swap: swapped, series: s, byKind, completion, comp, intrShare: I / (I + E + 1e-9), warnings: w, learn: completion * comp };
    setRuns((r) => [...r, run]); setStage("result");
  };
  const resume = () => { setSwapped(true); setStage("run"); };

  const last = runs[runs.length - 1];
  const valid = cfg.elems.length >= 2 && cfg.elems.every((e) => cfg.links[e]) && (!cfg.elems.includes("points") || Object.values(cfg.pts).reduce((a, b) => a + b, 0) === 100);
  const reset = () => { setStage("intro"); setRuns([]); setCfg(defaultCfg()); };

  const shell = (children: React.ReactNode) => (
    <GameShell n="2" title="اقتصاد النقاط" tag="تلعيب · 8 أسابيع محاكاة · 40 متدربا" goal="أن تصمم نظام تلعيب يرفع إكمال الدورة دون أن يقتل الدافعية الداخلية."
      rules={["اختر من عنصرين إلى أربعة، وكل عنصر مرتبط بسلوك تريد زيادته.", "وزع 100 نقطة على الأفعال. النقاط على الفهم لا على فتح الصفحة.", "في الأسبوع الرابع تقرأ لوحة الأرقام وتغيّر عنصرا واحدا فقط."]}
      guideRefs={["المشكلة مكتوبة برقم حالي، وسؤال الجمهور قبل التصميم", "ثلاثة أو أربعة عناصر لا كل العناصر", "ربط كل عنصر بسلوك وبحاجة نفسية: استقلالية، كفاءة، انتماء، معنى", "جدول نقاط في صفحة واحدة", "الدافعية الخارجية مقابل الداخلية، وأثر الجوائز", "لوحة الأرقام الأسبوعية وعلامات التحذير بعد الإطلاق", "تجريب ثم تعديل واحد بين الجولات", "مراجعة وتعهد"]} onRestart={reset} compact={stage !== "intro"}>{children}</GameShell>
  );

  if (stage === "intro") return shell(
    <div className="space-y-5">
      <div className="glass rounded-3xl p-6 sm:p-8">
        <h2 className="display text-3xl">دورة «مهارات العمل»: ٦٠٪ يتركونها قبل الأسبوع الخامس</h2>
        <p className="mt-3 max-w-2xl text-white/75">الدورة إلكترونية من 8 أسابيع، والمحتوى جيد ولن يتغير. مشكلتك رقم واحد: نسبة التسرب. ستضيف فوق المحتوى عناصر مأخوذة من الألعاب. وقبل أن تبدأ، اقرأ جمهورك.</p>
      </div>
      <div className="glass rounded-3xl p-6">
        <div className="flex items-center gap-2 font-bold"><Users className="size-4 text-accent" />نتيجة استبيان قصير على 40 متدربا</div>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">{KINDS.map((k, i) => (
          <div key={k.id} className="rounded-2xl bg-white/5 p-4"><div className="display text-3xl text-accent">10</div><div className="font-bold">{k.n}</div>
            <div className="mt-1 text-sm text-white/60">«{["أريد أن أرى مستواي يرتفع", "أريد أن أختار ما أتعلمه بنفسي", "أحب أن أتعلم مع زملائي", "أريد أن أفهم أين سأستخدم هذا في عملي"][i]}»</div></div>))}</div>
        <p className="mt-4 text-sm text-white/60">لا يوجد عنصر واحد يناسب الجميع. اختر ما يخدم أكبر عدد من المجموعات دون أن يؤذي مجموعة.</p>
      </div>
      <button className="btn btn-accent" onClick={() => setStage("design")}>ابدأ التصميم</button>
    </div>);

  if (stage === "design") return shell(
    <div className="space-y-5"><DesignPanel cfg={cfg} setCfg={setCfg} />
      <button className="btn btn-accent" disabled={!valid} onClick={start}><Play className="size-4" />أطلق الدورة التجريبية</button>
      {!valid && <span className="mr-3 text-sm text-white/55">اختر عنصرين على الأقل، واربط كل عنصر بسلوك{cfg.elems.includes("points") ? "، واجعل مجموع النقاط 100" : ""}.</span>}
    </div>);

  const grid = (
    <div className="glass rounded-3xl p-5">
      <div className="flex items-center justify-between text-sm font-bold"><span>الأسبوع {week} من 8</span><span className="text-accent tabular-nums">{series[week]} نشطون من 40</span></div>
      <div className="mt-3 space-y-1.5">{KINDS.map((k) => (<div key={k.id} className="flex items-center gap-2"><span className="w-24 text-xs text-white/60">{k.n}</span>
        <div className="flex gap-1.5">{lsRef.current.filter((l) => l.kind === k.id).map((l) => <span key={l.id} className={`size-5 rounded-full transition-all duration-500 ${l.alive ? "bg-accent" : "bg-white/12 scale-75"}`} />)}</div></div>))}</div>
      <div className="mt-4"><Chart series={series} upto={week} /></div>
      <div className="flex gap-4 text-xs text-white/55"><span className="flex items-center gap-1.5"><i className="inline-block h-0.5 w-5 bg-accent" />تصميمك</span><span className="flex items-center gap-1.5"><i className="inline-block h-0 w-5 border-t border-dashed border-white/50" />دورة بلا تلعيب</span></div>
    </div>
  );

  if (stage === "run") return shell(<div className="space-y-4">{grid}<div className="text-sm text-white/50">المحاكاة تعمل… كل أسبوع يقرر كل متدرب هل يكمل، بحسب ما يشعر به.</div></div>);

  if (stage === "pause") return shell(
    <div className="space-y-5">
      {grid}
      <div className="glass rounded-3xl p-5">
        <div className="display text-2xl">لوحة الأرقام بعد الأسبوع الرابع</div>
        <p className="mt-1 text-sm text-white/60">بقي {series[4]} من 40 ({Math.round((series[4] / 40) * 100)}٪). دورة بلا تلعيب كان سيبقى فيها نحو {Math.round(BASE[4])}.</p>
        {warn.length > 0 ? <ul className="mt-3 space-y-2">{warn.map((w, i) => <li key={i} className="flex gap-2 rounded-2xl bg-warn/10 p-3 text-sm"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" />{w}</li>)}</ul> : <p className="mt-3 rounded-2xl bg-accent/10 p-3 text-sm">لا علامات تحذير واضحة حتى الآن. يمكنك المتابعة، أو تجربة تعديل واحد.</p>}
      </div>
      <div className="glass rounded-3xl p-5"><div className="mb-3 font-bold">لك تعديل واحد فقط الآن: أضف أو احذف عنصرا واحدا أو غيّر جدول النقاط.</div>
        <DesignPanel cfg={cfg} setCfg={setCfg} locked /></div>
      <button className="btn btn-accent" disabled={cfg.elems.length < 2 || !cfg.elems.every((e) => cfg.links[e])} onClick={resume}>أكمل إلى الأسبوع الثامن{JSON.stringify(cfg) !== JSON.stringify(cfgAtPause) ? " بالتعديل" : " دون تعديل"}</button>
    </div>);

  return shell(last && (
    <div className="space-y-5">
      {grid}
      <div className="grid gap-4 sm:grid-cols-4">
        {[["الإكمال", Math.round(last.completion * 100) + "٪", `دورة بلا تلعيب: ${Math.round((BASE[8] / 40) * 100)}٪`], ["فهم المحتوى", Math.round(last.comp * 100) + "٪", "متوسط نتائج الاختبارات"], ["دافعية داخلية", Math.round(last.intrShare * 100) + "٪", "من مجموع ما حرك المتدربين"], ["العائد على التعلم", Math.round(last.learn * 100), "إكمال × فهم"]].map((m, i) => (
          <div key={i} className="glass rounded-2xl p-4 pop"><div className="text-xs text-white/55">{m[0]}</div><div className="display text-4xl text-accent">{m[1]}</div><div className="text-xs text-white/50">{m[2]}</div></div>))}
      </div>
      <div className="glass rounded-3xl p-5">
        <div className="font-bold">من بقي من كل مجموعة</div>
        <div className="mt-3 space-y-2">{KINDS.map((k) => <div key={k.id} className="flex items-center gap-3 text-sm"><span className="w-28">{k.n}</span><div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: last.byKind[k.id] * 10 + "%" }} /></div><span className="w-10 tabular-nums">{last.byKind[k.id]}/10</span></div>)}</div>
        {last.warnings.length > 0 && <ul className="mt-4 space-y-2">{last.warnings.map((w, i) => <li key={i} className="flex gap-2 rounded-2xl bg-warn/10 p-3 text-sm"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" />{w}</li>)}</ul>}
      </div>
      {runs.length > 1 && <div className="glass rounded-3xl p-5 text-sm"><b>محاولاتك</b><div className="mt-2 grid gap-2 sm:grid-cols-3">{runs.map((r, i) => <div key={i} className="rounded-xl bg-white/5 p-3"><div className="text-white/50">المحاولة {i + 1}</div><div>إكمال {Math.round(r.completion * 100)}٪ · فهم {Math.round(r.comp * 100)}٪</div><div className="text-xs text-white/50">{r.cfg.elems.map((e) => ELEMS.find((x) => x.id === e)!.n).join("، ")}</div></div>)}</div></div>}
      <div className="flex flex-wrap gap-3"><button className="btn btn-ghost" onClick={() => { setStage("design"); }}><RotateCcw className="size-4" />جرّب تصميما آخر</button></div>
      <Debrief id={"points"} mistakes={ptsMistakes(last, cfgAtPause, cfg)} measure={{ levels: PMEASURE, work: "الهدف: رفع الإكمال دون قتل الدافعية الداخلية." }}
        template={{ title: "جدول عناصر التلعيب", ref: "القالب 2 · ص 36", intro: "كل عنصر مرتبط بالسلوك الذي تريد زيادته وبالحاجة التي يخدمها.", rows: [
          ...last.cfg.elems.map((e) => ({ k: ELEMS.find((x) => x.id === e)!.n, v: `السلوك: ${BEHAV[last.cfg.links[e] || ""] || "غير محدد"}\nيخدم: ${ELEMS.find((x) => x.id === e)!.serves}` })),
          ...(last.cfg.elems.includes("points") ? [{ k: "جدول النقاط (مجموعه 100)", v: `بدء الوحدة ${last.cfg.pts.start}\nإكمال الوحدة ${last.cfg.pts.finish}\nإجابة صحيحة ${last.cfg.pts.correct}\nمساعدة زميل ${last.cfg.pts.help}` }] : []),
          { k: "نتيجة التجربة", v: `الإكمال ${Math.round(last.completion * 100)}٪ مقابل ${Math.round((BASE[8] / 40) * 100)}٪ بلا تلعيب. فهم المحتوى ${Math.round(last.comp * 100)}٪.` },
        ] }} bridge="اربط ما حدث في اللعبة بدورة حقيقية تديرها."
        pledgeLabel="اكتب ثلاثة قرارات ستطبقها على منصتك أو دورتك القادمة."
        summary={<p>أطلقت تصميما حقق إكمالا {Math.round(last.completion * 100)}٪ وفهما {Math.round(last.comp * 100)}٪. قيمة التلعيب ليست في عدد العناصر، بل في أنها تخدم سلوكا وحاجة محددين.</p>}
        stations={[
          { key: "1", title: "ماذا حدث؟", sub: "الوقائع قبل التحليل.", prompts: ["متى بدأ المتدربون يتركون الدورة؟", "ما أكثر ما فاجأك في لوحة الأرقام؟"], evidence: [`الإكمال النهائي ${Math.round(last.completion * 100)}٪ مقابل ${Math.round((BASE[8] / 40) * 100)}٪ بلا تلعيب.`, `العناصر: ${last.cfg.elems.map((e) => ELEMS.find((x) => x.id === e)!.n).join("، ")}.`] },
          { key: "2", title: "لماذا حدث؟", sub: "اربط العنصر بالحاجة النفسية.", prompts: ["أي مجموعة بقيت وأيها تسربت؟ ولماذا؟", "هل كان دافعك خارجيا أم داخليا؟"], evidence: KINDS.map((k) => `${k.n}: بقي ${last.byKind[k.id]} من 10.`).concat(last.warnings.slice(0, 2)) },
          { key: "3", title: "ماذا نتعلم؟", sub: "المبدأ.", prompts: ["ما المبدأ الذي يفسر ما رأيته؟", "لو جربت مرة ثانية ماذا ستغير؟ (عنصر واحد فقط)"] },
          { key: "4", title: "أين نطبقه؟", sub: "من اللعبة إلى عملك.", prompts: ["ما موقف قادم هذا الأسبوع ستستخدم فيه ما تعلمت؟", "ما أول خطوة ومتى؟"] },
        ]} />
    </div>));
}
