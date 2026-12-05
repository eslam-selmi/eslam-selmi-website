import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Search, Download, List, X } from "lucide-react";

// Content file: /guide/guide.json (served from public/guide/guide.json).
// { title, updated?, pdf_url?, sections: [{ id, title, summary?, blocks: Block[] }] }
// Block = { type: "p", text } | { type: "h", text } | { type: "ul" | "ol", items: string[] }
//       | { type: "callout", title?, text } | { type: "table", head?: string[], rows: string[][] }
type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "callout"; kind?: string; title?: string; text: string }
  | { type: "steps"; steps: { title: string; note?: string }[] }
  | { type: "cards"; cards: { title: string; text: string }[] }
  | { type: "table"; head?: string[]; rows: string[][] };
type Section = { id: string; title: string; summary?: string; blocks: Block[] };
type Guide = { title: string; updated?: string; pdf_url?: string; sections: Section[] };

const CONTENT_URL = "/guide/guide.json";
const DEFAULT_PDF = "/guide/guide.pdf";
const KEY = "guide-reader-progress";

function textOf(s: Section) {
  return [s.title, s.summary || "", ...s.blocks.map((b) => ("text" in b ? b.text : "items" in b ? b.items.join(" ") : "rows" in b ? b.rows.flat().join(" ") : "steps" in b ? b.steps.map((x) => x.title + " " + (x.note || "")).join(" ") : b.cards.map((x) => x.title + " " + x.text).join(" ")))].join(" ").toLowerCase();
}

function Blocks({ blocks, q }: { blocks: Block[]; q: string }) {
  const hl = (x: string) => {
    if (!q) return x;
    const i = x.toLowerCase().indexOf(q);
    if (i < 0) return x;
    return <>{x.slice(0, i)}<mark className="rounded bg-[var(--gold)]/40 px-0.5 text-inherit">{x.slice(i, i + q.length)}</mark>{x.slice(i + q.length)}</>;
  };
  return (
    <div className="space-y-3 text-[15px] leading-8">
      {blocks.map((b, n) => {
        if (b.type === "p") return <p key={n}>{hl(b.text)}</p>;
        if (b.type === "h") return <h4 key={n} className="pt-2 text-base font-bold">{hl(b.text)}</h4>;
        if (b.type === "ul") return <ul key={n} className="space-y-1.5">{b.items.map((it, j) => <li key={j} className="flex gap-2"><span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />{hl(it)}</li>)}</ul>;
        if (b.type === "ol") return <ol key={n} className="list-decimal space-y-1.5 ps-6">{b.items.map((it, j) => <li key={j}>{hl(it)}</li>)}</ol>;
        if (b.type === "callout") {
          const tone = b.kind === "trap" ? "border-amber-400/30 bg-amber-400/10" : b.kind === "answer" ? "border-emerald-400/30 bg-emerald-400/10" : "border-[var(--accent)]/30 bg-[var(--accent)]/10";
          return <div key={n} className={`rounded-xl border p-3 text-sm leading-7 ${tone}`}>{b.title && <b>{b.title}: </b>}{hl(b.text)}</div>;
        }
        if (b.type === "steps") return <div key={n} className="grid gap-2 sm:grid-cols-2">{b.steps.map((st, j) => <div key={j} className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm"><div className="flex items-center gap-2 font-bold"><span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--gold)]/20 text-xs tabular-nums text-[var(--gold)]">{j + 1}</span>{hl(st.title)}</div>{st.note && <p className="mt-1 opacity-75">{hl(st.note)}</p>}</div>)}</div>;
        if (b.type === "cards") return <div key={n} className="grid gap-2 sm:grid-cols-2">{b.cards.map((c, j) => <div key={j} className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm"><b>{hl(c.title)}</b><p className="mt-1 opacity-75">{hl(c.text)}</p></div>)}</div>;
        if (b.type !== "table") return null;
        return (
          <div key={n} className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-sm">
              {b.head && <thead><tr>{b.head.map((h, j) => <th key={j} className="border-b border-white/10 bg-white/5 p-2 text-start font-bold">{h}</th>)}</tr></thead>}
              <tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k} className="border-b border-white/5 p-2 align-top">{hl(c)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

export function GuideReader({ ar }: { ar: boolean }) {
  const t = (a: string, b: string) => (ar ? a : b);
  const [guide, setGuide] = useState<Guide | null | undefined>(undefined);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [read, setRead] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { return new Set(); }
  });
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let dead = false;
    fetch(CONTENT_URL, { cache: "no-cache" })
      .then(async (r) => {
        if (!r.ok || !(r.headers.get("content-type") || "").includes("json")) throw new Error("none");
        return (await r.json()) as Guide;
      })
      .then((g) => { if (!dead && Array.isArray(g.sections)) { setGuide(g); setActive(g.sections[0]?.id ?? null); } else if (!dead) setGuide(null); })
      .catch(() => { if (!dead) setGuide(null); });
    return () => { dead = true; };
  }, []);

  const needle = q.trim().toLowerCase();
  const shown = useMemo(() => (guide ? guide.sections.filter((s) => !needle || textOf(s).includes(needle)) : []), [guide, needle]);

  // Reading progress follows the section that crosses the top of the viewport.
  useEffect(() => {
    if (!guide) return;
    const onScroll = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-guide-sec]"));
      let cur: string | null = null;
      els.forEach((el) => { if (el.getBoundingClientRect().top < 140) cur = el.dataset.guideSec || cur; });
      if (cur) setActive(cur);
      const root = box.current;
      if (root) {
        const r = root.getBoundingClientRect();
        const total = r.height - window.innerHeight * 0.5;
        setProgress(total <= 0 ? 100 : Math.max(0, Math.min(100, Math.round((-r.top / total) * 100))));
      }
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < window.innerHeight * 0.6 && r.bottom > 0 && el.dataset.guideSec) {
          setRead((p) => { if (p.has(el.dataset.guideSec!)) return p; const n = new Set(p); n.add(el.dataset.guideSec!); try { localStorage.setItem(KEY, JSON.stringify([...n])); } catch { /* ignore */ } return n; });
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [guide, shown.length]);

  function go(id: string) {
    setOpen(false);
    document.getElementById(`guide-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (guide === undefined) return <div className="dash-card p-6"><Loader2 className="h-5 w-5 animate-spin" /></div>;
  if (guide === null) {
    return (
      <section className="dash-card p-5">
        <h3 className="font-bold">{t("دليل رخصة المدرب الكامل", "The full trainer license guide")}</h3>
        <p className="mt-1 text-sm opacity-70">{t("قيد الإعداد. سيظهر هنا للقراءة داخل الموقع مع تحميل PDF.", "In preparation. It will appear here to read on the site, with a PDF download.")}</p>
      </section>
    );
  }
  const pdf = guide.pdf_url || DEFAULT_PDF;
  const toc = (
    <nav aria-label={t("فهرس الدليل", "Guide contents")} className="space-y-1">
      {guide.sections.map((s, n) => (
        <button key={s.id} type="button" onClick={() => go(s.id)}
          className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-start text-sm ${active === s.id ? "bg-[var(--gold)]/20 font-bold" : "hover:bg-white/5"}`}>
          <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${read.has(s.id) ? "bg-[var(--accent)]" : "border border-white/30"}`} />
          <span className="min-w-0"><span className="tabular-nums opacity-60">{n + 1}. </span>{s.title}</span>
        </button>
      ))}
    </nav>
  );
  return (
    <section ref={box} className="space-y-3">
      <div className="dash-card p-4 md:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold">{guide.title}</h3>
            {guide.updated && <p className="text-xs opacity-60">{t("آخر تحديث", "Updated")} {guide.updated}</p>}
          </div>
          <a href={pdf} download target="_blank" rel="noopener noreferrer" className="h-11 px-4 rounded-xl border border-[var(--gold)]/50 text-sm font-bold inline-flex items-center gap-2"><Download className="h-4 w-4" />{t("تحميل PDF", "Download PDF")}</a>
        </div>
        <div className="flex gap-2">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("ابحث في الدليل", "Search the guide")} className="h-11 w-full rounded-xl border border-white/15 bg-white/5 ps-10 pe-3 text-sm" aria-label={t("ابحث في الدليل", "Search the guide")} />
          </label>
          <button type="button" onClick={() => setOpen(true)} className="h-11 px-3 rounded-xl border border-white/15 inline-flex items-center gap-2 text-sm lg:hidden"><List className="h-4 w-4" />{t("الفهرس", "Contents")}</button>
        </div>
        <div className="flex items-center gap-3 text-xs opacity-80">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${progress}%` }} /></div>
          <span className="tabular-nums">{t(`قرأت ${read.size} من ${guide.sections.length} أقسام`, `Read ${read.size} of ${guide.sections.length} sections`)}</span>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="dash-card sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto p-3">{toc}</div>
        </aside>
        <div className="space-y-3 min-w-0">
          {shown.length === 0 && <div className="dash-card p-5 text-sm">{t("لا نتائج لبحثك.", "No results for your search.")}</div>}
          {shown.map((s) => (
            <article key={s.id} id={`guide-${s.id}`} data-guide-sec={s.id} className="dash-card scroll-mt-24 p-5 md:p-6">
              <h4 className="text-lg font-bold">{s.title}</h4>
              {s.summary && <p className="mt-1 mb-3 text-sm opacity-70">{s.summary}</p>}
              <Blocks blocks={s.blocks} q={needle} />
            </article>
          ))}
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/60 lg:hidden" onClick={() => setOpen(false)}>
          <div className="max-h-[75vh] w-full overflow-y-auto rounded-t-3xl bg-[#0b1736] p-4 text-white" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between"><b>{t("فهرس الدليل", "Guide contents")}</b><button type="button" onClick={() => setOpen(false)} aria-label={t("إغلاق", "Close")}><X className="h-5 w-5" /></button></div>
            {toc}
          </div>
        </div>
      )}
    </section>
  );
}
