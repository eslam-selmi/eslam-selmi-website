import { useEffect, useMemo, useRef, useState } from "react";
import { UNITS_A } from "@/lib/ai-journey/units-a";
import { UNITS_B } from "@/lib/ai-journey/units-b";
import { analyze, buildPlan, fakeSources, FLAWS, replyText, RUBRIC, type Doc, type Seg } from "./sim";

export type Theme = "a" | "b" | "c";
type Who = "sara" | "omar" | "cfo" | "sys";
type Msg = { id: number; who: Who; text: string; time: string; unread?: boolean };
type Chat = { role: "me" | "ai"; text: string; chips?: { l: string; ok: boolean }[]; typing?: boolean };

const WHO: Record<Who, { n: string; r: string; c: string }> = {
  sara: { n: "سارة", r: "مديرة الموارد البشرية", c: "س" },
  omar: { n: "عمر", r: "مدير العمليات", c: "ع" },
  cfo: { n: "أ. خالد", r: "المدير المالي", c: "خ" },
  sys: { n: "النظام", r: "", c: "•" },
};
const UNITS = [...UNITS_A, ...UNITS_B];
const fmtT = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function Office({ theme }: { theme: Theme }) {
  const [clock, setClock] = useState(480);
  const [trust, setTrust] = useState(50);
  const [qual, setQual] = useState(40);
  const [budget] = useState(40000);
  const [step, setStep] = useState(0); // 0 intro, 1 prompt, 2 review, 3 decide, 4 done
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [chat, setChat] = useState<Chat[]>([{ role: "ai", text: "أنا مساعد الكتابة بتاع القسم. اكتب لي اللي محتاجه. أنا نموذج مُحاكى للتدريب، مش أداة حية." }]);
  const [draft, setDraft] = useState("");
  const [doc, setDoc] = useState<Doc | null>(null);
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [reviewed, setReviewed] = useState<null | { caught: string[]; missed: string[]; falseN: number }>(null);
  const [fixed, setFixed] = useState<Set<number>>(new Set());
  const [tab, setTab] = useState<"inbox" | "work" | "ai">("inbox");
  const [openMsg, setOpenMsg] = useState<number | null>(null);
  const [out, setOut] = useState<null | { title: string; lines: string[]; kind: "good" | "mid" | "bad" }>(null);
  const [scorePrompt, setScorePrompt] = useState(0);
  const idRef = useRef(1);
  const chatEnd = useRef<HTMLDivElement>(null);

  const push = (who: Who, text: string, unread = true) =>
    setMsgs((m) => [{ id: idRef.current++, who, text, time: "", unread }, ...m]);

  useEffect(() => {
    const t = [
      setTimeout(() => push("sara", "صباح الخير. أول يوم ليك، أهلاً. عندنا 60 موظف جديد بيستلموا بعد 30 يوم. محتاجين خطة توجيه لأسبوعين."), 400),
      setTimeout(() => push("omar", "أنا جربت ChatGPT امبارح وطلع لي خطة في دقيقة. شكلها حلو أوي. نمشي بيها؟"), 1600),
      setTimeout(() => push("cfo", "أريد الخطة قبل الساعة 12. السقف 40,000 ريال، ولا ريال زيادة. وأريد أن نستخدم AI لنوفر."), 3000),
      setTimeout(() => { setStep(1); setTab("work"); }, 4200),
    ];
    return () => t.forEach(clearTimeout);
  }, []);
  useEffect(() => { chatEnd.current?.scrollIntoView({ block: "end" }); }, [chat]);
  // stamp times lazily
  const stamped = useMemo(() => msgs.map((m, i) => ({ ...m, time: fmtT(480 + (msgs.length - 1 - i) * 3) })), [msgs]);

  const flawIdsAt = (d: Doc) => d.segs.map((s) => s.flaw);
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const first = step === 1 && !doc;
    setChat((c) => [...c, { role: "me", text }, { role: "ai", text: "", typing: true }]);
    setClock((c) => c + 20);
    setTimeout(() => {
      if (first) {
        const a = analyze(text);
        const d = buildPlan(a);
        setScorePrompt(a.score);
        setDoc(d);
        setQual(d.quality);
        setChat((c) => [...c.slice(0, -1), { role: "ai", text: replyText(a), chips: RUBRIC.map((r) => ({ l: r.label, ok: a.hit[r.id] })) }]);
        setStep(2);
        setTimeout(() => setTab("work"), 600);
      } else {
        const t = text.replace(/\s/g, "");
        if (/مصدر|مراجع|دراس/.test(t) && doc && !doc.segs.some((s) => s.flaw === "src")) {
          setDoc({ ...doc, segs: [...doc.segs, ...fakeSources()] });
          setChat((c) => [...c.slice(0, -1), { role: "ai", text: "ضفت قائمة مراجع في آخر الملف." }]);
        } else if (/اختصر|ملخص/.test(t)) {
          setChat((c) => [...c.slice(0, -1), { role: "ai", text: "اختصرت الصياغة. الأرقام والبنود زي ما هي." }]);
        } else {
          setChat((c) => [...c.slice(0, -1), { role: "ai", text: step === 1 ? "اكتب الأمر الأول وأنا أجهز الخطة." : "تمام. راجع الملف وعلّم على اللي مش واثق منه." }]);
        }
      }
    }, 1100);
  };

  const flaggable = (s: Seg) => s.k !== "h" || !!s.flaw;
  const toggle = (i: number) => {
    if (step !== 2 || reviewed) return;
    const n = new Set(flags);
    n.has(i) ? n.delete(i) : n.add(i);
    setFlags(n);
  };
  const submitReview = () => {
    if (!doc) return;
    const ids = Array.from(new Set(doc.segs.map((s) => s.flaw).filter(Boolean) as string[]));
    const caught = ids.filter((id) => doc.segs.some((s, i) => s.flaw === id && flags.has(i)));
    const missed = ids.filter((id) => !caught.includes(id));
    const falseN = Array.from(flags).filter((i) => !doc.segs[i].flaw).length;
    setReviewed({ caught, missed, falseN });
    const fx = new Set<number>();
    doc.segs.forEach((s, i) => { if (s.flaw && caught.includes(s.flaw)) fx.add(i); });
    setFixed(fx);
    setClock((c) => c + 30);
    setTrust((t) => clamp(t + caught.length * 4 - falseN * 2));
    setQual((q) => clamp(q + caught.length * 6));
  };
  const remaining = reviewed ? reviewed.missed : [];

  const decide = (k: "send" | "pilot" | "peer") => {
    const rem = remaining.length;
    const worst = remaining.some((id) => FLAWS[id].sev === 3);
    setStep(4);
    if (k === "send") {
      setClock((c) => c + 10);
      if (rem === 0) {
        push("cfo", "راجعتها. الأرقام داخل السقف والصياغة واضحة. معتمدة.");
        setTrust((t) => clamp(t + 18)); setQual((q) => clamp(q + 8));
        setOut({ kind: "good", title: "اعتُمدت من أول مرة", lines: ["راجعت قبل ما ترسل، فاللي وصل للمدير المالي كان نظيف.", "الأداة بتسوّد، وإنت اللي بتتحمل الاسم على الورقة.", "وقتك الموفَّر هنا جه من المراجعة، مش من تخطيها."] });
      } else {
        push("cfo", worst ? "في الخطة ميزانية أكبر من السقف وكلام قانوني بدون مرجع. من أين جاء ده؟" : "في رقم ودراسة ما لقيتش لها مصدر. راجع قبل ما تبعت لي.");
        setTrust((t) => clamp(t - 20 - rem * 3)); setQual((q) => clamp(q - 8));
        setOut({ kind: "bad", title: "اتكشفت قدام المدير", lines: [`فاتك ${rem} ${rem > 2 ? "أخطاء" : "خطأ"} في المراجعة، والمدير المالي هو اللي لقاها.`, "الثقة بتتبني ببطء وبتنهار في رسالة واحدة.", "المراجعة مش تأخير، هي اللي بتحميك."] });
      }
    } else if (k === "pilot") {
      setClock((c) => c + 60);
      push("omar", rem ? "جربنا على 5 موظفين. في بند ما ينفعش عندنا، وعدّلته معاك. كويس إننا عرفنا قبل ما نعمّم." : "جربنا على 5 موظفين. مشي تمام. نعمّم؟");
      push("sara", "خطوة ذكية. المدير المالي هيشوف نتيجة فعلية مش مجرد ورقة.");
      setTrust((t) => clamp(t + 10)); setQual((q) => clamp(q + 12));
      setOut({ kind: "good", title: "قلّلت المخاطرة بتجربة صغيرة", lines: ["تجربة على 5 موظفين كشفت أخطاء قبل ما تكلّف 60.", "كلّفتك ساعة، لكنها وفرت ثقة.", "الأداة تقترح، والواقع يختبر."] });
    } else {
      setClock((c) => c + 40);
      push("omar", rem ? `قرأتها. لقيت ${rem} ${rem > 2 ? "مشاكل" : "مشكلة"} في الأرقام، وصلحتها. بس كان الأحسن تراجعها إنت الأول.` : "قرأتها. نظيفة. الجدول واقعي.");
      setTrust((t) => clamp(t + (rem ? -2 : 6))); setQual((q) => clamp(q + 6));
      setOut({ kind: "mid", title: "ريّحت نفسك على فريقك", lines: ["مراجعة زميل مفيدة، لكن مش بديل عن مراجعتك.", "اللي بتوقّع عليه هو مسؤوليتك.", rem ? "الفريق لقى حاجات كان لازم تلاقيها إنت." : "الفريق أكد شغلك، وده أحسن حالة."] });
    }
  };

  const reset = () => location.reload();
  const needAct = (step === 1 && !doc) || (step === 2 && !reviewed) || (step === 2 && !!reviewed) || step === 3;
  const unread = msgs.filter((m) => m.unread).length;
  const mission = step === 0 ? { n: 0, t: "استلم رسائل اليوم", d: "الناس بتكتب لك. اقرأ قبل ما تتحرك." }
    : step === 1 ? { n: 1, t: "اطلب الخطة من المساعد", d: "اكتب أمراً كاملاً للمساعد. جودة الأمر هي اللي هتحدد جودة الخطة." }
    : step === 2 && !reviewed ? { n: 2, t: "راجع المسودة قبل ما تسلّمها", d: "المساعد أحياناً يخترع. اضغط على الجمل اللي مش هتأكد منها، وبعدين أكّد المراجعة." }
    : step === 2 ? { n: 3, t: "قرّر: تسلّم إزاي؟", d: "المراجعة خلصت. اختار طريقك لتسليم الخطة." }
    : { n: 4, t: "تم", d: "شوف النتيجة." };
  if (step === 2 && reviewed && !out) { /* decision stage derived */ }

  return (
    <div className="of" data-theme={theme} dir="rtl">
      <div className="of-bg" />
      <div className="of-shell">
        <header className="of-top">
          <div className="of-brand"><span className="of-dot" /><b>مكتبك</b><span className="of-sub">المحطة 1 · اليوم الأول</span></div>
          <div className="of-kpis">
            <Kpi l="الثقة" v={trust} />
            <Kpi l="الجودة" v={qual} />
            <div className="of-kpi of-kpi-t"><span>الساعة</span><b>{fmtT(clock)}</b><i>الموعد 12:00</i></div>
            <div className="of-kpi of-kpi-t"><span>الميزانية</span><b>{budget.toLocaleString("en-US")}</b><i>ريال</i></div>
          </div>
        </header>

        <div className="of-path" aria-label="مسار المحطات">
          {UNITS.map((u, i) => (
            <div key={u.id} className={`of-pn ${i === 0 ? "on" : ""}`} title={u.title.split(":")[0]}><b>{u.id}</b><span>{u.title.split(":")[0]}</span></div>
          ))}
          <div className="of-pn fin"><b>★</b><span>غرفة العمليات</span></div>
        </div>

        <div className="of-grid" data-tab={tab}>
          {/* INBOX */}
          <section className="of-win of-inbox">
            <div className="of-bar"><span>الرسائل</span>{unread > 0 && <em>{unread}</em>}</div>
            <div className="of-scroll">
              {stamped.length === 0 && <div className="of-empty">لا رسائل بعد…</div>}
              {stamped.map((m) => (
                <button key={m.id} className={`of-msg ${m.unread ? "un" : ""} ${openMsg === m.id ? "open" : ""}`} onClick={() => { setOpenMsg(m.id); setMsgs((a) => a.map((x) => (x.id === m.id ? { ...x, unread: false } : x))); }}>
                  <span className={`of-av w-${m.who}`}>{WHO[m.who].c}</span>
                  <span className="of-mb"><span className="of-mh"><b>{WHO[m.who].n}</b><i>{m.time}</i></span><span className="of-mt">{m.text}</span></span>
                </button>
              ))}
            </div>
          </section>

          {/* WORK */}
          <section className="of-win of-work">
            <div className="of-bar"><span>المهمة</span><em className="of-step">{Math.min(mission.n, 3)} / 3</em></div>
            <div className="of-scroll">
              <div className="of-mission">
                <div className="of-mn">{mission.n === 0 ? "…" : mission.n}</div>
                <div><h2>{mission.t}</h2><p>{mission.d}</p></div>
              </div>

              {step === 1 && !doc && (
                <div className="of-hint">
                  <b>قبل ما تكتب:</b> المساعد ما يعرفش أي حاجة عنك. اللي ما تقولوش، هيخترعه.
                  <div className="of-tags">{RUBRIC.map((r) => <span key={r.id}>{r.label}</span>)}</div>
                  <button className="of-link" onClick={() => setTab("ai")}>افتح المساعد واكتب الأمر ←</button>
                </div>
              )}

              {doc && step >= 2 && step < 4 && (
                <article className="of-doc">
                  <div className="of-docbar"><span>خطة_التوجيه.docx</span>{!reviewed && <i>اضغط على أي جملة مش واثق منها</i>}</div>
                  {doc.segs.map((s, i) => {
                    const flagged = flags.has(i);
                    const done = !!reviewed;
                    const isFlaw = !!s.flaw;
                    const cls = `of-seg of-${s.k} ${flagged ? "flag" : ""} ${done && isFlaw ? (fixed.has(i) ? "caught" : "missed") : ""} ${done && flagged && !isFlaw ? "false" : ""}`;
                    const content = s.cols ? s.cols.map((c, j) => <span key={j}>{c}</span>) : s.s;
                    return flaggable(s) ? (
                      <button key={i} className={cls} onClick={() => toggle(i)} disabled={done}>{content}</button>
                    ) : (
                      <div key={i} className={cls}>{content}</div>
                    );
                  })}
                  {!reviewed && <div className="of-act"><button className="of-btn" onClick={submitReview}>أكّد المراجعة ({flags.size} علامة)</button></div>}
                </article>
              )}

              {reviewed && step === 2 && (
                <div className="of-rev">
                  <h3>نتيجة مراجعتك</h3>
                  <p>لقيت <b>{reviewed.caught.length}</b> من <b>{reviewed.caught.length + reviewed.missed.length}</b> أخطاء حقيقية{reviewed.falseN ? `، وعلّمت ${reviewed.falseN} جملة سليمة` : ""}.</p>
                  <ul>
                    {reviewed.caught.concat(reviewed.missed).map((id) => (
                      <li key={id} className={reviewed.caught.includes(id) ? "ok" : "no"}><b>{reviewed.caught.includes(id) ? "✓ لقيته" : "✗ فاتك"}</b> {FLAWS[id].why}</li>
                    ))}
                  </ul>
                  <h3>سلّمها إزاي؟</h3>
                  <div className="of-choices">
                    <button onClick={() => decide("send")}><b>ابعتها للمدير المالي دلوقتي</b><span>أسرع. لو في خطأ فاضل، هيتشاف.</span></button>
                    <button onClick={() => decide("pilot")}><b>جرّبها على 5 موظفين الأول</b><span>ساعة إضافية. بتكشف اللي الورق مش بيكشفه.</span></button>
                    <button onClick={() => decide("peer")}><b>خلي عمر وسارة يراجعوها</b><span>40 دقيقة. عين تانية.</span></button>
                  </div>
                </div>
              )}

              {out && (
                <div className={`of-out ${out.kind}`}>
                  <div className="of-ot">{out.kind === "good" ? "قرار موفق" : out.kind === "bad" ? "ضربة ثقة" : "قرار معقول"}</div>
                  <h3>{out.title}</h3>
                  <ul>{out.lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
                  <div className="of-act">
                    <button className="of-btn" onClick={() => { setTab("inbox"); }}>شوف ردود الفريق</button>
                    <button className="of-btn ghost" onClick={reset}>جرّب بقرار تاني</button>
                  </div>
                  <p className="of-next">المحطة 2 (ورشة اللغة: تكلّم مع الأداة زي ما بتوجّه زميل) قيد البناء في النسخة التجريبية.</p>
                </div>
              )}
            </div>
          </section>

          {/* COPILOT */}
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
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={step === 1 && !doc ? "اكتب الأمر هنا. قول له مين هو، والسياق، والقيود، والشكل المطلوب…" : "اطلب تعديل أو ملخص…"} rows={3} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} disabled={step < 1} />
              <button className="of-send" onClick={send} disabled={step < 1 || !draft.trim()}>إرسال</button>
            </div>
          </section>
        </div>
      <nav className="of-tabs">
        {([["inbox", "الرسائل"], ["work", "المهمة"], ["ai", "المساعد"]] as const).map(([k, l]) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}{k === "inbox" && unread > 0 ? <em>{unread}</em> : null}</button>
        ))}
      </nav>
      </div>
    </div>
  );
}

function Kpi({ l, v }: { l: string; v: number }) {
  return (
    <div className="of-kpi"><span>{l}</span><b>{v}</b><div className="of-gauge"><div style={{ width: `${v}%` }} /></div></div>
  );
}
