import { useEffect, useMemo, useRef, useState } from "react";
import { analyzeWith, clamp, intentOf, shuffleSeed, smallTalk, type Carry, type Doc, type Flaw, type Outcome, type PromptStep, type Station, type Who } from "./engine";
import { STATIONS } from "./stations";
import { FLAWS as F1, fakeSources } from "./sim";
import { Launch } from "./Launch";

export type Theme = "a" | "b" | "c";
type Msg = { id: number; who: Who; text: string; time: string; unread?: boolean };
type Chat = { role: "me" | "ai"; text: string; chips?: { l: string; ok: boolean }[]; typing?: boolean };
type Game = { started?: boolean; done: Record<number, boolean>; trust: number; qual: number; budget: number; carry: Carry; best: number };

const WHO: Record<Who, { n: string; c: string }> = { sara: { n: "سارة", c: "س" }, omar: { n: "عمر", c: "ع" }, cfo: { n: "أ. خالد", c: "خ" }, sys: { n: "النظام", c: "•" } };
const fmtT = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const KEY = "aio.v2";
const fresh = (): Game => ({ done: {}, trust: 50, qual: 40, budget: 40000, carry: {}, best: 0 });
const load = (): Game => { try { return { ...fresh(), ...(JSON.parse(localStorage.getItem(KEY) || "{}") as Game) }; } catch { return fresh(); } };


const BRIEF: Record<number, [string, string]> = {
  1: ["أول يوم شغل. هتطلب من المساعد خطة توجيه لـ60 موظف جديد.", "هتتعلم: تكتب أمراً كاملاً، وتراجع قبل ما تسلّم."],
  2: ["هتكتب رسالة ترحيب مبنية على دليل الموظف.", "هتتعلم: تخلي المساعد يلتزم بالمصدر ولا يخترع سياسات."],
  3: ["قبل ما تصمم أي تدريب لازم تعرف: المشكلة تدريب ولا لأ؟", "هتصنّف نتائج استبيان حقيقي وتطلب ملخصاً بالأعداد."],
  4: ["هتصمم جلسة 90 دقيقة عن التعامل مع اعتراض العميل.", "هتتعلم: أهداف تتقاس، وممارسة بدل المحاضرة."],
  5: ["هتطلب اختبار من 8 أسئلة وتفحصه سؤال سؤال.", "هتتعلم: تلقط المفتاح الغلط والأسئلة الضعيفة."],
  6: ["هتجهّز نص فيديو ترحيب بصوت مولّد.", "هتتعلم: الأرقام والاختصارات، وموافقة الصوت."],
  7: ["هتستخدم الأداة كعميل غاضب في لعب الأدوار.", "هتتعلم: متى تستخدم الأداة في القاعة ومتى لا."],
  8: ["بعد شهر الإدارة تسأل: التدريب نفع ولا لأ؟", "هتحسب العائد بأمانة من أرقام حقيقية."],
  9: ["هتكتب سياسة استخدام الذكاء الاصطناعي لقسمك.", "وتقرر تشتري إيه وإيه لا."],
};

export function Office({ theme, unlock }: { theme: Theme; unlock: boolean }) {
  const [g, setG] = useState<Game>(fresh);
  const [sel, setSel] = useState<number | "launch" | "welcome">("welcome");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const l = load();
    setG(l);
    if (l.started || unlock) {
      const next = STATIONS.find((s) => !l.done[s.id]);
      setSel(next ? next.id : "launch");
    }
    setReady(true);
  }, []); // eslint-disable-line
  const save = (n: Game) => { setG(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* ignore */ } };
  const station = typeof sel === "number" ? STATIONS.find((s) => s.id === sel) : null;
  const unlocked = (id: number) => unlock || id === 1 || !!g.done[id - 1];
  const allDone = STATIONS.every((s) => g.done[s.id]);
  const begin = () => { save({ ...g, started: true }); setSel(STATIONS.find((s) => !g.done[s.id])?.id ?? 1); window.scrollTo(0, 0); };
  if (!ready) return <div className="of" data-theme={theme} />;
  const total = STATIONS.length;
  return (
    <div className="of ox" data-theme="b" dir="rtl">
      <header className="ox-top">
        <button className="ox-brand" onClick={() => setSel("welcome")} aria-label="الصفحة الرئيسية"><span className="ox-logo">م</span><b>مكتبك</b><i>كورس الذكاء الاصطناعي للمدربين</i></button>
        {sel !== "welcome" && (
          <div className="ox-stats" title="اللي بيتغير بقراراتك">
            <span><i>ثقة الإدارة</i><b>{g.trust}</b></span>
            <span><i>جودة شغلك</i><b>{g.qual}</b></span>
            <span><i>الميزانية (ريال)</i><b dir="ltr">{g.budget.toLocaleString("en-US")}</b></span>
          </div>
        )}
      </header>
      {sel !== "welcome" && (
        <nav className="ox-route" aria-label="خريطة المحطات">
          {STATIONS.map((s) => (
            <button key={s.id} disabled={!unlocked(s.id)} onClick={() => setSel(s.id)} className={`${sel === s.id ? "on" : ""} ${g.done[s.id] ? "dn" : ""}`} title={s.title}><b>{g.done[s.id] ? "✓" : s.id}</b><span>{s.title}</span></button>
          ))}
          <button disabled={!(allDone || unlock)} onClick={() => setSel("launch")} className={`fin ${sel === "launch" ? "on" : ""}`} title="أسبوع الإطلاق"><b>★</b><span>أسبوع الإطلاق</span></button>
        </nav>
      )}
      <main className="ox-main">
        {sel === "welcome" && (
          <section className="ox-welcome">
            <p className="ox-kick">كورس تفاعلي للمدربين ومسؤولي التعلم والتطوير</p>
            <h1>اتعلّم الذكاء الاصطناعي بإنك تشتغل بيه</h1>
            <p className="ox-lead">إنت مدرب جديد في شركة «الريادة». قدامك {total} محطات، كل محطة موقف شغل حقيقي. بتكتب للمساعد، بتراجع اللي كتبه، وبتاخد قرار. قراراتك بتتنقل معاك للمحطة اللي بعدها، وفي الآخر ليك أسبوع إطلاق كامل.</p>
            <button className="ox-cta" onClick={begin}>{g.started && Object.keys(g.done).length ? "كمّل من حيث وقفت" : "ابدأ المحطة 1"}<span>←</span></button>
            <div className="ox-how">
              <h2>كل محطة بتمشي بنفس الترتيب</h2>
              <ol>
                <li><b>اقرأ الموقف</b><span>رسائل من زمايلك في الشغل.</span></li>
                <li><b>اشتغل مع المساعد</b><span>اكتب له اللي عايزه. المساعد هنا محاكاة للتدريب.</span></li>
                <li><b>راجع قبل ما تسلّم</b><span>المساعد بيغلط. إنت اللي بتلقط الغلط.</span></li>
                <li><b>قرّر</b><span>قرارك بيغيّر النتيجة، وبيتنقل للمحطة اللي بعدها.</span></li>
              </ol>
            </div>
            <div className="ox-map">
              <h2>المحطات</h2>
              {STATIONS.map((s) => <div key={s.id}><b>{s.id}</b><div><strong>{s.title}</strong><span>{BRIEF[s.id]?.[0]}</span></div></div>)}
              <div className="fin"><b>★</b><div><strong>أسبوع الإطلاق</strong><span>5 أيام، مواقف بعدّاد وقت، وتتغير حسب قراراتك قبل كده.</span></div></div>
            </div>
            <ul className="ox-notes">
              <li>الأدوات المستخدمة في التمارين مجانية. في آخر كل محطة قسم اختياري عن الأدوات المدفوعة.</li>
              <li>مفيش فيديوهات بتقرأ شرائح. كله مواقف وتمارين وملفات تشتغل عليها.</li>
              <li>المساعد جوه الكورس نموذج مكتوب للتدريب، مش ذكاء اصطناعي حي. اللي بتتعلمه ينفع مع الأدوات الحقيقية.</li>
              <li>بتاخد ساعة تقريباً. تقدمك بيتحفظ في متصفحك.</li>
            </ul>
            <button className="ox-cta" onClick={begin}>{g.started && Object.keys(g.done).length ? "كمّل من حيث وقفت" : "ابدأ المحطة 1"}<span>←</span></button>
          </section>
        )}
        {station && <Run key={station.id + ":" + (g.done[station.id] ? "d" : "n")} st={station} g={g} save={save} onNext={() => { const n = STATIONS.find((s) => s.id === station.id + 1); setSel(n ? n.id : "launch"); window.scrollTo(0, 0); }} />}
        {sel === "launch" && <Launch g={g} onBest={(b) => save({ ...g, best: Math.max(g.best, b) })} />}
      </main>
    </div>
  );
}

function Kpi({ l, v }: { l: string; v: number }) {
  return <div className="of-kpi"><span>{l}</span><b>{v}</b><div className="of-gauge"><div style={{ width: `${v}%` }} /></div></div>;
}

/* ---------- file preview ---------- */
function FileCard({ f }: { f: { name: string; href: string; what: string } }) {
  const [open, setOpen] = useState(false);
  const [txt, setTxt] = useState<string | null>(null);
  useEffect(() => {
    if (open && txt === null) fetch(f.href).then((r) => r.text()).then((t) => setTxt(t.replace(/^\uFEFF/, ""))).catch(() => setTxt("تعذّر تحميل المعاينة."));
  }, [open, txt, f.href]);
  const isCsv = f.name.endsWith(".csv");
  const rows = useMemo(() => (txt && isCsv ? txt.trim().split("\n").slice(0, 9).map((l) => l.split(",")) : []), [txt, isCsv]);
  return (
    <div className="of-file">
      <div className="of-fh"><b dir="ltr">{f.name}</b><span>{f.what}</span>
        <div className="of-fa"><button onClick={() => setOpen(!open)}>{open ? "إخفاء" : "معاينة"}</button><a href={f.href} download>تحميل</a></div></div>
      {open && txt !== null && (isCsv ? <div className="of-tbl"><table><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => (i === 0 ? <th key={j}>{c}</th> : <td key={j}>{c}</td>))}</tr>)}</tbody></table><i>أول 8 صفوف من {txt.trim().split("\n").length - 1}</i></div> : <pre className="of-pre">{txt.slice(0, 1400)}</pre>)}
    </div>
  );
}

/* ---------- station runner ---------- */
function Run({ st, g, save, onNext }: { st: Station; g: Game; save: (g: Game) => void; onNext: () => void }) {
  const [clock, setClock] = useState(480);
  const [si, setSi] = useState(0);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [chat, setChat] = useState<Chat[]>([{ role: "ai", text: "أنا مساعد الكتابة بتاع القسم. اكتب لي اللي محتاجه. أنا نموذج مُحاكى للتدريب، مش أداة حية." }]);
  const [draft, setDraft] = useState("");
  const [doc, setDoc] = useState<Doc | null>(null);
  const [flaws, setFlaws] = useState<Record<string, Flaw>>({});
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [reviewed, setReviewed] = useState<null | { caught: string[]; missed: string[]; falseN: number }>(null);
  const [fixed, setFixed] = useState<Set<number>>(new Set());
  const [ans, setAns] = useState<Record<number, string>>({});
  const [classDone, setClassDone] = useState<number | null>(null);
  const [ord, setOrd] = useState<number[]>([]);
  const [ordDone, setOrdDone] = useState<number | null>(null);
  const [out, setOut] = useState<Outcome | null>(null);
  const [outMsgs, setOutMsgs] = useState<{ who: Who; text: string }[]>([]);
  const [promptScore, setPromptScore] = useState(0);
  const [tab, setTab] = useState<"inbox" | "work" | "ai">("work");
  const [kpi, setKpi] = useState({ trust: g.trust, qual: g.qual, budget: g.budget });
  const [carryNow, setCarryNow] = useState<Carry>(g.carry);
  const idRef = useRef(1);
  const chatEnd = useRef<HTMLDivElement>(null);
  const step = st.steps[si];
  const doneAll = !!out;

  const push = (who: Who, text: string) => setMsgs((m) => [{ id: idRef.current++, who, text, time: "", unread: true }, ...m]);
  useEffect(() => {
    const intro = st.intro(g.carry);
    const t = intro.map((m, i) => setTimeout(() => push(m.who, m.text), 300 + i * 1000));
    t.push(setTimeout(() => setTab("work"), 300 + intro.length * 1000 + 600));
    return () => t.forEach(clearTimeout);
  }, []); // eslint-disable-line
  useEffect(() => { chatEnd.current?.scrollIntoView({ block: "end" }); }, [chat]);
  const stamped = useMemo(() => msgs.map((m, i) => ({ ...m, time: fmtT(480 + (msgs.length - 1 - i) * 4) })), [msgs]);
  const unread = msgs.filter((m) => m.unread).length;

  // reset step-local state on step change
  useEffect(() => {
    if (step?.t === "order") setOrd(shuffleSeed(step.items.map((_, i) => i), 7 + st.id * 13 + si));
  }, [si]); // eslint-disable-line

  const addKpi = (d: { trust?: number; qual?: number; budget?: number }) => setKpi((k) => ({ trust: clamp(k.trust + (d.trust ?? 0)), qual: clamp(k.qual + (d.qual ?? 0)), budget: k.budget + (d.budget ?? 0) }));
  const go = (n: number) => { setSi(n); setTab("work"); };

  /* prompt */
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    setChat((c) => [...c, { role: "me", text }, { role: "ai", text: "", typing: true }]);
    setClock((c) => c + 15);
    setTimeout(() => {
      const rub = step.t === "prompt" ? analyzeWith((step as PromptStep).rubric, text).score : 0;
      const it = intentOf(text, rub);
      if (it !== "task" && !(step.t === "review" && /مصدر|مراجع|دراس/.test(text.replace(/\s/g, "")))) {
        setChat((c) => [...c.slice(0, -1), { role: "ai", text: smallTalk(it, step.title) }]);
        return;
      }
      if (step.t === "prompt" && !doc) {
        const ps = step as PromptStep;
        const a = analyzeWith(ps.rubric, text);
        const d = ps.build(a.hit, carryNow);
        setPromptScore(a.score); setDoc(d); setFlaws({ src: F1.src, ...ps.flaws });
        setFlags(new Set()); setReviewed(null); setFixed(new Set());
        addKpi({ qual: (d.quality - 40) / 2 });
        setChat((c) => [...c.slice(0, -1), { role: "ai", text: ps.reply(a.score), chips: ps.rubric.map((r) => ({ l: r.label, ok: a.hit[r.id] })) }]);
        setTimeout(() => go(si + 1), 700);
      } else {
        const t = text.replace(/\s/g, "");
        if (/مصدر|مراجع|دراس/.test(t) && doc && !doc.segs.some((s) => s.flaw === "src") && !reviewed) {
          setDoc({ ...doc, segs: [...doc.segs, ...fakeSources()] });
          setChat((c) => [...c.slice(0, -1), { role: "ai", text: "ضفت قائمة مراجع في آخر الملف." }]);
        } else setChat((c) => [...c.slice(0, -1), { role: "ai", text: step.t === "prompt" ? "اكتب الأمر الأول وأنا أجهز المسودة." : "تمام. راجع الملف وعلّم على اللي مش واثق منه." }]);
      }
    }, 1000);
  };

  /* review */
  const toggle = (i: number) => { if (step.t !== "review" || reviewed) return; const n = new Set(flags); n.has(i) ? n.delete(i) : n.add(i); setFlags(n); };
  const submitReview = () => {
    if (!doc) return;
    const ids = Array.from(new Set(doc.segs.map((s) => s.flaw).filter(Boolean) as string[]));
    const caught = ids.filter((id) => doc.segs.some((s, i) => s.flaw === id && flags.has(i)));
    const missed = ids.filter((id) => !caught.includes(id));
    const falseN = Array.from(flags).filter((i) => !doc.segs[i].flaw).length;
    setReviewed({ caught, missed, falseN });
    const fx = new Set<number>(); doc.segs.forEach((s, i) => { if (s.flaw && caught.includes(s.flaw)) fx.add(i); });
    setFixed(fx); setClock((c) => c + 30);
    addKpi({ trust: caught.length * 4 - falseN * 2, qual: caught.length * 5 });
  };

  /* classify */
  const submitClass = () => {
    if (step.t !== "classify") return;
    const ok = step.items.filter((it, i) => ans[i] === it.b).length;
    setClassDone(ok); setClock((c) => c + 25);
    addKpi({ trust: ok * 2 - 3, qual: ok * 2 });
  };
  /* order */
  const move = (i: number, d: number) => { if (ordDone !== null) return; const j = i + d; if (j < 0 || j >= ord.length) return; const n = [...ord]; [n[i], n[j]] = [n[j], n[i]]; setOrd(n); };
  const submitOrd = () => {
    if (step.t !== "order") return;
    const ok = ord.filter((v, i) => v === i).length;
    setOrdDone(ok); setClock((c) => c + 15); addKpi({ qual: ok * 2, trust: ok === ord.length ? 4 : 0 });
  };
  /* decide */
  const decide = (k: number) => {
    if (step.t !== "decide") return;
    const rem = reviewed ? reviewed.missed : [];
    const worst = rem.some((id) => (flaws[id]?.sev ?? 0) >= 3);
    const classPct = classDone === null ? 1 : classDone / Math.max(1, (st.steps.find((s) => s.t === "classify") as { items: unknown[] } | undefined)?.items.length ?? 1);
    const o = step.options[k].run({ rem, worst, carry: carryNow, classPct, orderPct: ordDone === null ? 1 : ordDone / Math.max(1, ord.length), promptScore, budget: kpi.budget });
    setClock((c) => c + step.options[k].minutes);
    addKpi({ trust: o.trust, qual: o.qual, budget: o.budget });
    (o.msgs ?? []).forEach((m, i) => setTimeout(() => push(m.who, m.text), 400 + i * 800));
    const cr = { ...carryNow, ...(o.carry ?? {}) };
    setCarryNow(cr); setOut(o); setOutMsgs(o.msgs ?? []);
    save({ ...g, done: { ...g.done, [st.id]: true }, trust: clamp(kpi.trust + o.trust), qual: clamp(kpi.qual + o.qual), budget: kpi.budget + (o.budget ?? 0), carry: cr });
  };

  const late = clock > st.deadline;
  const promptDone = !!doc;
  const reviewDocVisible = doc && (step.t === "review" || (step.t === "decide" && !doneAll));
  const brief = BRIEF[st.id];
  const needChat = step.t === "prompt" || step.t === "review";
  const sendDisabled = !draft.trim() || doneAll;
  const stepNames = st.steps.map((x) => ({ prompt: "اكتب", review: "راجع", classify: "صنّف", order: "رتّب", decide: "قرّر" }[x.t]));
  const lastStep = st.steps[st.steps.length - 1];

  return (
    <div className="ox-run">
      <section className="ox-head">
        <div className="ox-num">{st.id}<small>من {STATIONS.length}</small></div>
        <div><p className="ox-where">المحطة {st.id} · {st.place}</p><h1>{st.title}</h1>
          {brief && <p className="ox-brief">{brief[0]}<br />{brief[1]}</p>}</div>
      </section>

      <section className="ox-card ox-story">
        <h2>الموقف</h2>
        <p className="ox-sub">رسائل وصلتك الصبح. اقرأها، هي اللي بتحدد المطلوب.</p>
        {stamped.length === 0 && <div className="of-empty">بتوصلك الرسائل…</div>}
        {[...stamped].reverse().map((m) => (
          <div key={m.id} className="ox-msg"><span className={`of-av w-${m.who}`}>{WHO[m.who].c}</span><div><b>{WHO[m.who].n}</b><p>{m.text}</p></div></div>
        ))}
        <button className="ox-ghost" onClick={() => document.getElementById("ox-task")?.scrollIntoView({ behavior: "smooth", block: "start" })}>فهمت الموقف، روح للمهمة ↓</button>
        <div className="ox-clock">الساعة <b dir="ltr">{fmtT(clock)}</b> · الموعد <b dir="ltr">{fmtT(st.deadline)}</b>{late ? <em> · متأخر</em> : null}</div>
      </section>

      <section className="ox-card ox-task" id="ox-task">
        <ol className="ox-steps" aria-label="خطوات المحطة">
          {st.steps.map((x, i) => <li key={i} className={i === si ? "on" : i < si || doneAll ? "dn" : ""}><b>{i < si || doneAll ? "✓" : i + 1}</b><span>{stepNames[i]}</span></li>)}
        </ol>
        {!doneAll ? (
          <div className="ox-now"><p className="ox-kick">الخطوة {si + 1} من {st.steps.length}</p><h2>{step.title}</h2><p>{step.desc}</p></div>
        ) : (
          <div className="ox-now"><p className="ox-kick">خلصت المحطة</p><h2>شوف النتيجة تحت</h2></div>
        )}

        {step.t === "prompt" && !promptDone && (
          <div className="ox-prompt">
            <div className="ox-check"><b>الأمر الجيد بيحتوي على:</b>{(step as PromptStep).rubric.map((r) => <span key={r.id} title={r.tip}>{r.label}</span>)}</div>
            <div className="ox-chat">
              {chat.map((c, i) => (
                <div key={i} className={`of-bub ${c.role}`}>
                  {c.typing ? <span className="of-typing"><i /><i /><i /></span> : <p>{c.text}</p>}
                  {c.chips && <div className="of-chips">{c.chips.map((x) => <span key={x.l} className={x.ok ? "ok" : "no"}>{x.ok ? "✓" : "✗"} {x.l}</span>)}</div>}
                </div>
              ))}
              <div ref={chatEnd} />
            </div>
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={(step as PromptStep).placeholder} rows={4} aria-label="اكتب أمرك للمساعد" />
            <button className="ox-cta of-send" onClick={send} disabled={sendDisabled}>ابعت للمساعد<span>←</span></button>
          </div>
        )}

        {step.t === "classify" && (
          <div className="of-class">
            {step.items.map((it, i) => (
              <div key={i} className={`of-ci ${classDone !== null ? (ans[i] === it.b ? "ok" : "no") : ""}`}>
                <p>{it.x}</p>
                <div className="of-bk">{step.buckets.map((b) => <button key={b.id} className={ans[i] === b.id ? "on" : ""} disabled={classDone !== null} onClick={() => setAns({ ...ans, [i]: b.id })}>{b.label}</button>)}</div>
                {classDone !== null && <small>{ans[i] === it.b ? "✓ صح. " : "✗ لأ. "}{it.why}</small>}
              </div>
            ))}
            {classDone === null ? <div className="of-act"><button className="ox-cta" disabled={Object.keys(ans).length < step.items.length} onClick={submitClass}>أكّد التصنيف<span>←</span></button>{Object.keys(ans).length < step.items.length && <small className="ox-hint">اختار لكل بند ({Object.keys(ans).length} من {step.items.length})</small>}</div>
              : <div className="of-act"><b>صح {classDone} من {step.items.length}.</b><button className="ox-cta" onClick={() => go(si + 1)}>الخطوة التالية<span>←</span></button></div>}
          </div>
        )}

        {step.t === "order" && (
          <div className="of-ord">
            <p className="ox-sub">استخدم الأسهم ▲ ▼ لتحريك كل بند لمكانه.</p>
            {ord.map((idx, i) => (
              <div key={idx} className={`of-oi ${ordDone !== null ? (idx === i ? "ok" : "no") : ""}`}>
                <b>{i + 1}</b><span>{step.items[idx].x}{ordDone !== null && <small>{step.items[idx].why}</small>}</span>
                {ordDone === null && <div><button aria-label="فوق" onClick={() => move(i, -1)}>▲</button><button aria-label="تحت" onClick={() => move(i, 1)}>▼</button></div>}
              </div>
            ))}
            {ordDone === null ? <div className="of-act"><button className="ox-cta" onClick={submitOrd}>أكّد الترتيب<span>←</span></button></div>
              : <div className="of-act"><b>{ordDone} من {ord.length} في مكانها الصحيح.</b><button className="ox-cta" onClick={() => go(si + 1)}>الخطوة التالية<span>←</span></button></div>}
          </div>
        )}

        {reviewDocVisible && doc && (
          <article className="of-doc">
            <div className="of-docbar"><span>{doc.title}</span>{!reviewed && step.t === "review" && <i>اضغط على الجملة اللي مش واثق منها لتعليمها</i>}</div>
            {doc.segs.map((s, i) => {
              const flagged = flags.has(i); const dn = !!reviewed; const isF = !!s.flaw;
              const cls = `of-seg of-${s.k} ${flagged ? "flag" : ""} ${dn && isF ? (fixed.has(i) ? "caught" : "missed") : ""} ${dn && flagged && !isF ? "false" : ""}`;
              const content = s.cols ? s.cols.map((c, j) => <span key={j}>{c}</span>) : s.s;
              return s.k !== "h" || isF ? <button key={i} className={cls} onClick={() => toggle(i)} disabled={dn || step.t !== "review"}>{content}</button> : <div key={i} className={cls}>{content}</div>;
            })}
            {!reviewed && step.t === "review" && <div className="of-act"><button className="ox-cta" onClick={submitReview}>خلصت المراجعة ({flags.size} علامة)<span>←</span></button><small className="ox-hint">لو شايف المسودة سليمة، ممكن تأكد من غير علامات.</small></div>}
          </article>
        )}

        {reviewed && step.t === "review" && (
          <div className="of-rev">
            <h3>نتيجة مراجعتك</h3>
            <p>لقيت <b>{reviewed.caught.length}</b> من <b>{reviewed.caught.length + reviewed.missed.length}</b> أخطاء حقيقية{reviewed.falseN ? `، وعلّمت ${reviewed.falseN} جملة سليمة` : ""}.</p>
            <ul>{reviewed.caught.concat(reviewed.missed).map((id) => <li key={id} className={reviewed.caught.includes(id) ? "ok" : "no"}><b>{reviewed.caught.includes(id) ? "✓ لقيته" : "✗ فاتك"}</b> {flaws[id]?.why}</li>)}</ul>
            <div className="of-act"><button className="ox-cta" onClick={() => go(si + 1)}>الخطوة التالية<span>←</span></button></div>
          </div>
        )}

        {step.t === "decide" && !doneAll && (
          <div className="of-rev"><div className="of-choices">
            {step.options.map((o, k) => <button key={k} onClick={() => decide(k)}><b>{o.l}</b><span>{o.d}</span></button>)}
          </div></div>
        )}

        {out && (
          <div className={`of-out ${out.out.kind}`}>
            <div className="of-ot">{out.out.kind === "good" ? "قرار موفق" : out.out.kind === "bad" ? "ضربة" : "قرار معقول"}</div>
            <h3>{out.out.title}</h3>
            <ul>{out.out.lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
            <div className="of-learn"><b>اللي تاخده من المحطة:</b>{st.learn(carryNow).map((l, i) => <span key={i}>{l}</span>)}</div>
            {outMsgs.length > 0 && <div className="ox-after"><b>ردود فريقك بعد قرارك</b>{outMsgs.map((m, i) => <p key={i}><strong>{WHO[m.who].n}:</strong> {m.text}</p>)}</div>}
            {st.paid && <details className="of-paid"><summary>كمان اعرف: الأدوات المدفوعة (اختياري)</summary>{st.paid.map((t) => <div key={t.n}><b>{t.n}</b><span>{t.p}</span><i>العربي: {t.ar}</i></div>)}<small>الأسعار من صفحات الموردين أو مقارنات خارجية بتاريخ 30 نوفمبر 2026. «غير مؤكد» يعني ما تحققتش منه من المصدر الرسمي.</small></details>}
            <div className="of-act">
              <button className="ox-cta" onClick={onNext}>{st.id === STATIONS.length ? "ابدأ أسبوع الإطلاق" : `المحطة ${st.id + 1}`}<span>←</span></button>
              <button className="ox-ghost" onClick={() => { try { const x = load(); delete x.done[st.id]; localStorage.setItem(KEY, JSON.stringify(x)); } catch { /* */ } location.reload(); }}>أعد المحطة</button>
            </div>
          </div>
        )}
      </section>

      {st.files.length > 0 && (
        <section className="ox-card ox-files">
          <h2>ملفات تساعدك في المحطة</h2>
          <p className="ox-sub">ملفات تمرين حقيقية. افتحها هنا أو نزّلها واشتغل عليها بأدواتك.</p>
          {st.files.map((f) => <FileCard key={f.name} f={f} />)}
          {st.lab && <div className="of-lab"><b>تمرين إضافي بأدوات مجانية</b><span>{st.lab}</span></div>}
        </section>
      )}
    </div>
  );
}
