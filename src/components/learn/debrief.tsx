import { useState, type ReactNode } from "react";
import { Check, Printer, Download, AlertTriangle, Ruler } from "lucide-react";

export type Station = { key: string; title: string; sub: string; prompts: string[]; evidence?: string[] };
export type Mistake = { id: string; title: string; hit: boolean; evidence: string; fix: string; ref: string };
export type MOpt = { t: string; good: boolean; note: string };
export type MLevel = { name: string; ask: string; opts: MOpt[] };
export type TemplateCfg = { title: string; ref: string; intro: string; rows: { k: string; v: string }[] };

const LEVELS = ["رد الفعل", "التعلم", "السلوك في العمل", "النتيجة"];

/** Kirkpatrick measurement step (guide p.34): one indicator per level, plus honest feedback */
function Measure({ levels, picks, setPicks, work }: { levels: MLevel[]; picks: (number | null)[]; setPicks: (p: (number | null)[]) => void; work: string }) {
  const done = picks.every((p) => p !== null);
  const score = picks.filter((p, i) => p !== null && levels[i].opts[p].good).length;
  return (
    <div className="mt-6 glass rounded-3xl p-5 sm:p-7 rise" id="measure">
      <div className="flex items-center gap-2 font-bold text-accent"><Ruler className="size-5" />كيف أقيس؟ أربعة مستويات</div>
      <p className="mt-1 text-sm text-white/65">الدليل يقول: لا تكتفِ بالمستوى الأول. اختر مؤشرا واحدا لكل مستوى، بما يناسب ما لعبته للتو. {work}</p>
      <div className="mt-4 space-y-5">
        {levels.map((lv, i) => (
          <div key={i}>
            <div className="text-sm font-bold"><span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-xs tabular-nums">{i + 1}</span>{LEVELS[i]} <span className="font-normal text-white/55">· {lv.ask}</span></div>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {lv.opts.map((o, k) => {
                const sel = picks[i] === k; const shown = picks[i] !== null;
                return (
                  <button key={k} disabled={shown} onClick={() => { const n = [...picks]; n[i] = k; setPicks(n); }}
                    className={`rounded-2xl p-3 text-right text-sm transition ${sel ? (o.good ? "bg-accent text-[var(--navy-deep)]" : "bg-bad/25") : "hover:bg-white/15"} ${shown && !sel ? "opacity-45" : ""}`}
                    style={sel ? undefined : { background: "color-mix(in oklab, white 8%, transparent)" }}>
                    {o.t}
                    {sel && <div className={`mt-2 text-xs ${o.good ? "opacity-80" : "text-white/80"}`}>{o.good ? "مؤشر جيد: " : "ضعيف: "}{o.note}</div>}
                  </button>
                );
              })}
            </div>
            {picks[i] !== null && !levels[i].opts[picks[i]!].good && (
              <div className="mt-2 rounded-xl bg-white/5 p-3 text-xs text-white/75">الأقوى هنا: {levels[i].opts.find((o) => o.good)!.t}. {levels[i].opts.find((o) => o.good)!.note}</div>
            )}
          </div>
        ))}
      </div>
      {done && <div className="mt-5 rounded-2xl bg-accent/15 p-4 text-sm pop"><b className="text-accent">نتيجة خطة قياسك: {score} من 4 مؤشرات جيدة.</b> {score === 4 ? "قست من الشعور إلى الأثر في العمل." : score >= 2 ? "خطتك تبدأ جيدا، لكن المؤشرات الضعيفة تقيس النشاط لا الأثر." : "خطتك تقيس ما حدث داخل القاعة فقط. ارجع إلى المستويين الثالث والرابع."}</div>}
    </div>
  );
}

function esc(s: string) { return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!)); }
export function templateHtml(t: TemplateCfg, extra: { k: string; v: string }[]) {
  const rows = [...t.rows, ...extra].map((r) => `<div class="r"><div class="k">${esc(r.k)}</div><div class="v">${esc(r.v || "—").replace(/\n/g, "<br>")}</div></div>`).join("");
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(t.title)}</title><style>
body{font-family:'IBM Plex Sans Arabic','Noto Sans Arabic',Tahoma,sans-serif;margin:0;padding:36px;color:#0c1a33;background:#fff}
.h{border-bottom:3px solid #1fb5b8;padding-bottom:12px;margin-bottom:18px}.h small{color:#1a8f92;font-weight:700}h1{margin:4px 0 6px;font-size:26px}p{margin:0;color:#44546f;font-size:13px}
.r{border:1px solid #d5dde8;border-radius:10px;padding:10px 14px;margin:8px 0;break-inside:avoid}.k{font-size:12px;font-weight:700;color:#1a8f92;margin-bottom:3px}.v{font-size:14px;line-height:1.8}
.f{margin-top:18px;font-size:11px;color:#7a879b}</style></head><body><div class="h"><small>إسلام سلمي · ${esc(t.ref)}</small><h1>${esc(t.title)}</h1><p>${esc(t.intro)}</p></div>${rows}<div class="f">أُنشئ من قراراتك داخل اللعبة. القالب من «دليل الألعاب في التدريب».</div></body></html>`;
}
function printHtml(html: string) {
  const f = document.createElement("iframe"); f.style.cssText = "position:fixed;width:0;height:0;border:0;right:0;bottom:0"; document.body.appendChild(f);
  const d = f.contentWindow!.document; d.open(); d.write(html); d.close();
  setTimeout(() => { f.contentWindow!.focus(); f.contentWindow!.print(); setTimeout(() => f.remove(), 2000); }, 400);
}
function Template({ t, extra }: { t: TemplateCfg; extra: { k: string; v: string }[] }) {
  const html = templateHtml(t, extra);
  const dl = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" })); a.download = "قالب-" + t.title.replace(/\s+/g, "-") + ".html"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
  return (
    <div className="mt-6 glass rounded-3xl p-5 sm:p-7 rise" id="template">
      <div className="text-sm font-bold text-accent">{t.ref}</div>
      <h3 className="display mt-1 text-3xl">{t.title}</h3>
      <p className="mt-1 text-sm text-white/65">{t.intro}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">{[...t.rows, ...extra].map((r, i) => (
        <div key={i} className="rounded-2xl bg-white/5 p-3 text-sm"><div className="text-xs font-bold text-accent">{r.k}</div><div className="mt-1 whitespace-pre-line text-white/85">{r.v || "—"}</div></div>))}</div>
      <div className="mt-4 flex flex-wrap gap-3"><button className="btn btn-accent" onClick={() => printHtml(html)}><Printer className="size-4" />اطبع القالب</button><button className="btn btn-ghost" onClick={dl}><Download className="size-4" />نزّل الملف</button></div>
    </div>
  );
}

/** Debrief (guide p.12): mistakes review, 4 stations (70% player's own words), pledge, measurement, template */
export function Debrief({ id, stations, pledgeLabel, summary, bridge, mistakes, measure, template }: { id: string; stations: Station[]; pledgeLabel: string; summary: ReactNode; bridge: string; mistakes?: Mistake[]; measure?: { levels: MLevel[]; work: string }; template?: TemplateCfg }) {
  const key = "debrief:" + id;
  const hasM = !!mistakes && mistakes.length > 0;
  const [i, setI] = useState(hasM ? -1 : 0);
  const [ans, setAns] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } });
  const [pledge, setPledge] = useState<string[]>(["", "", ""]);
  const [done, setDone] = useState(false);
  const [mk, setMk] = useState<string | null>(null);
  const [picks, setPicks] = useState<(number | null)[]>([null, null, null, null]);
  const st = stations[i];
  const o = hasM ? 1 : 0;
  const setA = (v: string) => { const a = [...ans]; a[i] = v; setAns(a); try { localStorage.setItem(key, JSON.stringify(a)); } catch {} };
  const stage = i < 0 ? "mistakes" : i < stations.length ? "station" : done ? "done" : "pledge";
  const hits = (mistakes || []).filter((m) => m.hit);
  const chosen = (mistakes || []).find((m) => m.id === mk);
  const pickable = hits.length > 0 ? hits : mistakes || [];
  const levels = measure?.levels;
  const mpick = (levels || []).map((l, k) => (picks[k] !== null ? l.opts[picks[k]!].t : "")).filter(Boolean);
  const extra = [
    { k: "الخطأ الذي سأعالجه أولا", v: chosen ? `${chosen.title}\nالعلاج في الدليل: ${chosen.fix}` : "" },
    ...stations.map((s, k) => ({ k: s.title, v: ans[k] || "" })),
    { k: "تعهدي", v: pledge.map((p, k) => `${k + 1}. ${p}`).join("\n") },
    { k: "كيف سأقيس (أربعة مستويات)", v: mpick.map((t, k) => `${LEVELS[k]}: ${t}`).join("\n") },
  ];
  return (
    <div>
      <div className="glass rounded-3xl p-5 sm:p-8 rise">
        <div className="mb-5 flex items-center gap-2">
          {[...(hasM ? [{ key: "m", title: "أخطاؤك" } as Station] : []), ...stations, { key: "p", title: "التعهد" } as Station].map((s, k) => (
            <div key={s.key} className={`h-1.5 flex-1 rounded-full ${k <= i + o ? "bg-accent" : "bg-white/15"}`} title={s.title} />
          ))}
        </div>
        {stage === "mistakes" && (
          <div className="rise">
            <div className="text-sm font-bold text-accent">قبل المراجعة · قائمة الأخطاء الشائعة في الدليل</div>
            <h3 className="display mt-1 text-3xl">{hits.length > 0 ? "هذه أخطاء ارتكبتها فعلا في هذه الجولة" : "لم ترتكب خطأ ظاهرا، فاختر الأقرب لموقفك"}</h3>
            <p className="mt-1 text-white/60">{hits.length > 0 ? "الألعاب سجلت قراراتك. اختر الخطأ الذي ستعالجه أولا." : "اختر الخطأ الذي تراه أقرب أن يقع في عملك."}</p>
            <div className="mt-4 grid gap-2">{(mistakes || []).map((m) => {
              const can = pickable.includes(m); const sel = mk === m.id;
              return (
                <button key={m.id} disabled={!can} onClick={() => setMk(m.id)} className={`rounded-2xl p-4 text-right transition ${sel ? "bg-accent text-[var(--navy-deep)]" : can ? "hover:bg-white/15" : "opacity-40"}`} style={sel ? undefined : { background: "color-mix(in oklab, white 8%, transparent)" }}>
                  <div className="flex flex-wrap items-center justify-between gap-2"><b>{m.title}</b><span className={`rounded-full px-2 py-0.5 text-xs ${m.hit ? "bg-bad/30" : "bg-black/25"}`}>{m.hit ? "ارتكبتها" : "تجنبتها"} · {m.ref}</span></div>
                  <div className={`mt-1 text-sm ${sel ? "opacity-80" : "text-white/65"}`}>{m.evidence}</div>
                  {sel && <div className="mt-2 text-sm font-semibold">العلاج: {m.fix}</div>}
                </button>);
            })}</div>
            <div className="mt-4 flex justify-end"><button className="btn btn-accent" disabled={!mk} onClick={() => setI(0)}>إلى المراجعة</button></div>
          </div>
        )}
        {stage === "station" && st && (
          <div key={st.key} className="rise">
            <div className="text-sm text-accent font-bold">المراجعة بعد اللعب · المحطة {i + 1} من {stations.length}</div>
            <h3 className="display mt-1 text-3xl">{st.title}</h3>
            <p className="mt-1 text-white/60">{st.sub}</p>
            {((st.evidence && st.evidence.length > 0) || (i === 1 && chosen)) && (
              <div className="mt-4 rounded-2xl bg-white/5 p-4 text-sm"><b>ما سجلته اللعبة عنك</b><ul className="mt-1 list-disc pr-5 text-white/80">{(i === 1 && chosen ? [`الخطأ الذي اخترت معالجته: ${chosen.title}.`] : []).concat(st.evidence || []).map((e, k) => <li key={k}>{e}</li>)}</ul></div>
            )}
            <ul className="mt-4 space-y-1.5 text-white/85">{st.prompts.map((p, k) => <li key={k} className="flex gap-2"><span className="text-accent">؟</span>{p}</li>)}</ul>
            <textarea value={ans[i] || ""} onChange={(e) => setA(e.target.value)} rows={3} placeholder="اكتب بكلماتك أنت، جملة أو اثنتين" className="mt-4 w-full rounded-2xl border border-white/15 bg-white/5 p-3 text-white outline-none focus:border-[var(--accent)]" />
            <div className="mt-4 flex justify-between">
              <button className="btn btn-ghost" disabled={i === 0 && !hasM} onClick={() => setI(i - 1)}>السابق</button>
              <button className="btn btn-accent" disabled={(ans[i] || "").trim().length < 6} onClick={() => setI(i + 1)}>{i === stations.length - 1 ? "إلى التعهد" : "التالي"}</button>
            </div>
          </div>
        )}
        {stage === "pledge" && (
          <div className="rise">
            <div className="text-sm text-accent font-bold">الخطوة الأخيرة</div>
            <h3 className="display mt-1 text-3xl">التعهد التطبيقي</h3>
            <p className="mt-1 text-white/60">{bridge}</p>
            <p className="mt-3 text-white/85">{pledgeLabel}</p>
            <div className="mt-3 space-y-2">{pledge.map((p, k) => <input key={k} value={p} onChange={(e) => { const n = [...pledge]; n[k] = e.target.value; setPledge(n); }} placeholder={`${k + 1}`} className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-white outline-none focus:border-[var(--accent)]" />)}</div>
            <div className="mt-4 flex justify-between"><button className="btn btn-ghost" onClick={() => setI(stations.length - 1)}>السابق</button><button className="btn btn-accent" disabled={pledge.some((p) => p.trim().length < 5)} onClick={() => setDone(true)}>أنهِ المراجعة</button></div>
          </div>
        )}
        {stage === "done" && (
          <div className="rise" id="learncard">
            <div className="flex items-center gap-2 text-accent font-bold"><Check className="size-5" />بطاقة التعلم الخاصة بك</div>
            <div className="mt-3 text-white/85">{summary}</div>
            {chosen && <div className="mt-3 flex gap-2 rounded-2xl bg-warn/10 p-3 text-sm"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" /><div><b>الخطأ الذي سأعالجه أولا:</b> {chosen.title}. {chosen.fix}</div></div>}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">{stations.map((s, k) => (<div key={s.key} className="rounded-2xl bg-white/5 p-4 text-sm"><b className="text-accent">{s.title}</b><p className="mt-1 text-white/80">{ans[k]}</p></div>))}</div>
            <div className="mt-3 rounded-2xl bg-accent/15 p-4 text-sm"><b className="text-accent">تعهدي</b><ol className="mt-1 list-decimal pr-5">{pledge.map((p, k) => <li key={k}>{p}</li>)}</ol></div>
          </div>
        )}
      </div>
      {stage === "done" && measure && <Measure levels={measure.levels} picks={picks} setPicks={setPicks} work={measure.work} />}
      {stage === "done" && template && (!measure || picks.every((p) => p !== null)) && <Template t={template} extra={extra} />}
      {stage === "done" && template && measure && !picks.every((p) => p !== null) && <p className="mt-4 text-center text-sm text-white/55">اختر مؤشرا لكل مستوى لتظهر قالبك الجاهز للطباعة.</p>}
    </div>
  );
}
