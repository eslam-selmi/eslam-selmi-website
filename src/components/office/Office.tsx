import { useEffect, useMemo, useRef, useState } from "react";
import { analyzeWith, clamp, intentOf, shuffleSeed, smallTalk, type Carry, type Doc, type Flaw, type Outcome, type PromptStep, type Station, type Who } from "./engine";
import { STATIONS } from "./stations";
import { FLAWS as F1, fakeSources } from "./sim";
import { Launch } from "./Launch";

export type Theme = "a" | "b" | "c";
type Msg = { id: number; who: Who; text: string; time: string; unread?: boolean };
type Chat = { role: "me" | "ai"; text: string; chips?: { l: string; ok: boolean }[]; typing?: boolean };
type Game = { done: Record<number, boolean>; trust: number; qual: number; budget: number; carry: Carry; best: number };

const WHO: Record<Who, { n: string; c: string }> = { sara: { n: "سارة", c: "س" }, omar: { n: "عمر", c: "ع" }, cfo: { n: "أ. خالد", c: "خ" }, sys: { n: "النظام", c: "•" } };
const fmtT = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const KEY = "aio.v2";
const fresh = (): Game => ({ done: {}, trust: 50, qual: 40, budget: 40000, carry: {}, best: 0 });
const load = (): Game => { try { return { ...fresh(), ...(JSON.parse(localStorage.getItem(KEY) || "{}") as Game) }; } catch { return fresh(); } };

export function Office({ theme, unlock }: { theme: Theme; unlock: boolean }) {
  const [g, setG] = useState<Game>(fresh);
  const [sel, setSel] = useState<number | "launch">(1);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const l = load();
    setG(l);
    const next = STATIONS.find((s) => !l.done[s.id]);
    setSel(next ? next.id : 1);
    setReady(true);
  }, []);
  const save = (n: Game) => { setG(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* ignore */ } };
  const station = typeof sel === "number" ? STATIONS.find((s) => s.id === sel) : null;
  const unlocked = (id: number) => unlock || id === 1 || !!g.done[id - 1];
  const allDone = STATIONS.every((s) => g.done[s.id]);
  if (!ready) return <div className="of" data-theme={theme} />;
  return (
    <div className="of" data-theme={theme} dir="rtl">
      <div className="of-bg" />
      <div className="of-shell">
        <header className="of-top">
          <div className="of-brand"><span className="of-dot" /><b>مكتبك</b><span className="of-sub">{station ? `اليوم ${station.id} · ${station.place}` : "أسبوع الإطلاق"}</span></div>
          <div className="of-kpis">
            <Kpi l="الثقة" v={g.trust} /><Kpi l="الجودة" v={g.qual} />
            <div className="of-kpi of-kpi-t"><span>الميزانية</span><b dir="ltr">{g.budget.toLocaleString("en-US")}</b><i>ريال</i></div>
          </div>
        </header>
        <div className="of-path" aria-label="مسار المحطات">
          {STATIONS.map((s) => (
            <button key={s.id} disabled={!unlocked(s.id)} onClick={() => setSel(s.id)} className={`of-pn ${sel === s.id ? "on" : ""} ${g.done[s.id] ? "dn" : ""}`}><b>{g.done[s.id] ? "✓" : s.id}</b><span>{s.title}</span></button>
          ))}
          <button disabled={!(allDone || unlock)} onClick={() => setSel("launch")} className={`of-pn fin ${sel === "launch" ? "on" : ""}`}><b>★</b><span>أسبوع الإطلاق</span></button>
        </div>
        {station && <Run key={station.id + ":" + (g.done[station.id] ? "d" : "n")} st={station} g={g} save={save} onNext={() => { const n = STATIONS.find((s) => s.id === station.id + 1); setSel(n ? n.id : "launch"); }} />}
        {sel === "launch" && <Launch g={g} onBest={(b) => save({ ...g, best: Math.max(g.best, b) })} />}
      </div>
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
  const [promptScore, setPromptScore] = useState(0);
  const [tab, setTab] = useState<"inbox" | "work" | "ai">("inbox");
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
    setCarryNow(cr); setOut(o);
    save({ ...g, done: { ...g.done, [st.id]: true }, trust: clamp(kpi.trust + o.trust), qual: clamp(kpi.qual + o.qual), budget: kpi.budget + (o.budget ?? 0), carry: cr });
  };

  const late = clock > st.deadline;
  const mission = doneAll ? { t: "تمت المحطة", d: "شوف النتيجة وكارت الدرس." } : { t: step.title, d: step.desc };
  const promptDone = !!doc;
  const reviewDocVisible = doc && (step.t === "review" || (step.t === "decide" && !doneAll));

  return (
    <div>
      <div className="of-clock"><span>الساعة <b>{fmtT(clock)}</b></span><span className={late ? "late" : ""}>الموعد {fmtT(st.deadline)}{late ? " · متأخر" : ""}</span></div>
      <div className="of-grid" data-tab={tab}>
        <section className="of-win of-inbox">
          <div className="of-bar"><span>الرسائل</span>{unread > 0 && <em>{unread}</em>}</div>
          <div className="of-scroll">
            {stamped.length === 0 && <div className="of-empty">لا رسائل بعد…</div>}
            {stamped.map((m) => (
              <button key={m.id} className={`of-msg ${m.unread ? "un" : ""}`} onClick={() => setMsgs((a) => a.map((x) => (x.id === m.id ? { ...x, unread: false } : x)))}>
                <span className={`of-av w-${m.who}`}>{WHO[m.who].c}</span>
                <span className="of-mb"><span className="of-mh"><b>{WHO[m.who].n}</b><i>{m.time}</i></span><span className="of-mt">{m.text}</span></span>
              </button>
            ))}
          </div>
        </section>

        <section className="of-win of-work">
          <div className="of-bar"><span>المهمة</span><em className="of-step">{Math.min(si + 1, st.steps.length)} / {st.steps.length}</em></div>
          <div className="of-scroll">
            <div className="of-mission"><div className="of-mn">{doneAll ? "✓" : si + 1}</div><div><h2>{mission.t}</h2><p>{mission.d}</p></div></div>

            {st.files.length > 0 && <div className="of-files"><h4>ملفات المهمة</h4>{st.files.map((f) => <FileCard key={f.name} f={f} />)}{st.lab && <div className="of-lab"><b>مختبر بأدوات مجانية</b><span>{st.lab}</span></div>}</div>}

            {step.t === "prompt" && !promptDone && (
              <div className="of-hint"><b>قبل ما تكتب:</b> المساعد ما يعرفش حاجة عنك. اللي ما تقولوش، هيخترعه.
                <div className="of-tags">{(step as PromptStep).rubric.map((r) => <span key={r.id}>{r.label}</span>)}</div>
                <button className="of-link" onClick={() => setTab("ai")}>افتح المساعد واكتب الأمر ←</button></div>
            )}

            {step.t === "classify" && (
              <div className="of-class">
                {step.items.map((it, i) => (
                  <div key={i} className={`of-ci ${classDone !== null ? (ans[i] === it.b ? "ok" : "no") : ""}`}>
                    <p>{it.x}</p>
                    <div className="of-bk">{step.buckets.map((b) => <button key={b.id} className={ans[i] === b.id ? "on" : ""} disabled={classDone !== null} onClick={() => setAns({ ...ans, [i]: b.id })}>{b.label}</button>)}</div>
                    {classDone !== null && <small>{ans[i] === it.b ? "✓ " : "✗ "}{it.why}</small>}
                  </div>
                ))}
                {classDone === null ? <div className="of-act"><button className="of-btn" disabled={Object.keys(ans).length < step.items.length} onClick={submitClass}>أكّد التصنيف</button></div>
                  : <div className="of-act"><b>صح {classDone} من {step.items.length}.</b><button className="of-btn" onClick={() => go(si + 1)}>كمّل</button></div>}
              </div>
            )}

            {step.t === "order" && (
              <div className="of-ord">
                {ord.map((idx, i) => (
                  <div key={idx} className={`of-oi ${ordDone !== null ? (idx === i ? "ok" : "no") : ""}`}>
                    <b>{i + 1}</b><span>{step.items[idx].x}{ordDone !== null && <small>{step.items[idx].why}</small>}</span>
                    {ordDone === null && <div><button aria-label="فوق" onClick={() => move(i, -1)}>▲</button><button aria-label="تحت" onClick={() => move(i, 1)}>▼</button></div>}
                  </div>
                ))}
                {ordDone === null ? <div className="of-act"><button className="of-btn" onClick={submitOrd}>أكّد الترتيب</button></div>
                  : <div className="of-act"><b>{ordDone} من {ord.length} في مكانها الصحيح.</b><button className="of-btn" onClick={() => go(si + 1)}>كمّل</button></div>}
              </div>
            )}

            {reviewDocVisible && doc && (
              <article className="of-doc">
                <div className="of-docbar"><span>{doc.title}.docx</span>{!reviewed && step.t === "review" && <i>اضغط على أي جملة مش واثق منها</i>}</div>
                {doc.segs.map((s, i) => {
                  const flagged = flags.has(i); const dn = !!reviewed; const isF = !!s.flaw;
                  const cls = `of-seg of-${s.k} ${flagged ? "flag" : ""} ${dn && isF ? (fixed.has(i) ? "caught" : "missed") : ""} ${dn && flagged && !isF ? "false" : ""}`;
                  const content = s.cols ? s.cols.map((c, j) => <span key={j}>{c}</span>) : s.s;
                  return s.k !== "h" || isF ? <button key={i} className={cls} onClick={() => toggle(i)} disabled={dn || step.t !== "review"}>{content}</button> : <div key={i} className={cls}>{content}</div>;
                })}
                {!reviewed && step.t === "review" && <div className="of-act"><button className="of-btn" onClick={submitReview}>أكّد المراجعة ({flags.size} علامة)</button></div>}
              </article>
            )}

            {reviewed && step.t === "review" && (
              <div className="of-rev">
                <h3>نتيجة مراجعتك</h3>
                <p>لقيت <b>{reviewed.caught.length}</b> من <b>{reviewed.caught.length + reviewed.missed.length}</b> أخطاء حقيقية{reviewed.falseN ? `، وعلّمت ${reviewed.falseN} جملة سليمة` : ""}.</p>
                <ul>{reviewed.caught.concat(reviewed.missed).map((id) => <li key={id} className={reviewed.caught.includes(id) ? "ok" : "no"}><b>{reviewed.caught.includes(id) ? "✓ لقيته" : "✗ فاتك"}</b> {flaws[id]?.why}</li>)}</ul>
                <div className="of-act"><button className="of-btn" onClick={() => go(si + 1)}>كمّل</button></div>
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
                <div className="of-learn"><b>الخلاصة:</b> {st.learn(carryNow).map((l, i) => <span key={i}>{l}</span>)}</div>
                {st.paid && <details className="of-paid"><summary>كمان اعرف: الأدوات المدفوعة (اختياري)</summary>{st.paid.map((t) => <div key={t.n}><b>{t.n}</b><span>{t.p}</span><i>العربي: {t.ar}</i></div>)}<small>الأسعار من صفحات الموردين أو مقارنات خارجية بتاريخ 30 نوفمبر 2026. كل ما هو «غير مؤكد» لم أتحقق منه من المصدر الرسمي.</small></details>}
                <div className="of-act">
                  <button className="of-btn" onClick={() => setTab("inbox")}>شوف ردود الفريق</button>
                  <button className="of-btn" onClick={onNext}>المحطة التالية</button>
                  <button className="of-btn ghost" onClick={() => { try { const x = load(); delete x.done[st.id]; localStorage.setItem(KEY, JSON.stringify(x)); } catch { /* */ } location.reload(); }}>أعد المحطة</button>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="of-win of-ai">
          <div className="of-bar"><span>المساعد</span><em className="of-sim">محاكاة</em></div>
          <div className="of-scroll of-chat">
            {chat.map((c, i) => (
              <div key={i} className={`of-bub ${c.role}`}>
                {c.typing ? <span className="of-typing"><i /><i /><i /></span> : <p>{c.text}</p>}
                {c.chips && <div className="of-chips">{c.chips.map((x) => <span key={x.l} className={x.ok ? "ok" : "no"}>{x.ok ? "✓" : "✗"} {x.l}</span>)}</div>}
              </div>
            ))}
            <div ref={chatEnd} />
          </div>
          <div className="of-in">
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={step.t === "prompt" && !promptDone ? (step as PromptStep).placeholder : step.t === "review" ? "اطلب تعديل أو مراجع…" : "المساعد متاح في خطوات الكتابة والمراجعة"} rows={3} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} disabled={!(step.t === "prompt" || step.t === "review") || doneAll} />
            <button className="of-send" onClick={send} disabled={!(step.t === "prompt" || step.t === "review") || !draft.trim() || doneAll}>إرسال</button>
          </div>
        </section>

        <nav className="of-tabs">
          {([["inbox", "الرسائل"], ["work", "المهمة"], ["ai", "المساعد"]] as const).map(([k, l]) => (
            <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}{k === "inbox" && unread > 0 ? <em>{unread}</em> : null}</button>
          ))}
        </nav>
      </div>
    </div>
  );
}
