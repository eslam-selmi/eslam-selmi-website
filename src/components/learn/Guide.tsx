import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Download, Play, ZoomIn, ZoomOut } from "lucide-react";
import { Nav, Footer, A } from "./ui";

const TOC: [string, number][] = [["الغلاف", 1], ["التمهيد", 3], ["التعلم القائم على الألعاب", 8], ["التلعيب", 15], ["ألعاب التعلم", 22], ["الدمج والاختيار", 30], ["القياس والقوالب", 33], ["المراجع", 39]];
const N = 39;
const pg = (n: number) => `/learn/pages/p${String(n).padStart(2, "0")}.webp`;

function Reader() {
  const [p, setP] = useState(1); const [z, setZ] = useState(1);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (!box.current?.contains(document.activeElement) && document.activeElement !== document.body) return; if (e.key === "ArrowLeft") setP((x) => Math.min(N, x + 1)); if (e.key === "ArrowRight") setP((x) => Math.max(1, x - 1)); };
    addEventListener("keydown", f); return () => removeEventListener("keydown", f);
  }, []);
  return (
    <div ref={box} className="grid gap-4 lg:grid-cols-[220px_1fr]">
      <aside className="glass rounded-3xl p-4 lg:sticky lg:top-24 lg:h-fit">
        <div className="mb-2 text-sm font-bold">فهرس الدليل</div>
        <div className="flex flex-wrap gap-1.5 lg:flex-col">{TOC.map(([t, n]) => <button key={t} onClick={() => setP(n)} className={`rounded-xl px-3 py-1.5 text-right text-sm transition ${p >= n && p < (TOC.find((x) => x[1] > n)?.[1] ?? 99) ? "bg-accent font-bold text-[var(--navy-deep)]" : "bg-white/8 hover:bg-white/15"}`} style={{ background: p >= n && p < (TOC.find((x) => x[1] > n)?.[1] ?? 99) ? undefined : "color-mix(in oklab, white 8%, transparent)" }}>{t}</button>)}</div>
      </aside>
      <div>
        <div className="glass mb-3 flex items-center justify-between rounded-2xl px-3 py-2 text-sm">
          <button className="btn btn-ghost !p-2" onClick={() => setP(Math.max(1, p - 1))} aria-label="السابقة"><ChevronRight className="size-4" /></button>
          <span className="tabular-nums">صفحة {p} من {N}</span>
          <span className="flex items-center gap-1"><button className="btn btn-ghost !p-2" onClick={() => setZ(Math.max(0.8, z - 0.2))}><ZoomOut className="size-4" /></button><button className="btn btn-ghost !p-2" onClick={() => setZ(Math.min(1.8, z + 0.2))}><ZoomIn className="size-4" /></button><button className="btn btn-ghost !p-2" onClick={() => setP(Math.min(N, p + 1))} aria-label="التالية"><ChevronLeft className="size-4" /></button></span>
        </div>
        <div className="overflow-auto rounded-2xl bg-white/5 p-3" style={{ maxHeight: "80vh" }}>
          <img key={p} src={pg(p)} alt={`صفحة ${p}`} className="mx-auto rise rounded-lg shadow-2xl" style={{ width: `${z * 100}%`, maxWidth: z * 760 }} draggable={false} />
        </div>
        <input type="range" min={1} max={N} value={p} onChange={(e) => setP(+e.target.value)} className="mt-3 w-full accent-[var(--accent)]" aria-label="الصفحة" />
      </div>
    </div>
  );
}

function Watch() {
  const [err, setErr] = useState(false);
  return (
    <div className="glass overflow-hidden rounded-3xl">
      {err ? <div className="grid aspect-video place-items-center p-8 text-center text-white/60">الفيديو قيد الإنتاج في هذه المعاينة.</div> :
        <video controls playsInline preload="metadata" poster="/learn/video/poster.jpg" className="aspect-video w-full bg-black" onError={() => setErr(true)} crossOrigin="anonymous">
          <source src="/learn/video/guide.mp4" type="video/mp4" onError={() => setErr(true)} />
          <track kind="captions" srcLang="ar" label="العربية" src="/learn/video/guide.vtt" />
        </video>}
      <div className="p-5 text-sm text-white/70">فيديو يشرح الدليل في دقائق: الأنواع الثلاثة، تشريح اللعبة، حلقة اللعب، المراجعة بعد اللعب، اقتصاد النقاط، وقياس الأثر. يعمل داخل الصفحة نفسها وبترجمة مكتوبة.</div>
    </div>
  );
}

export default function Guide({ tab }: { tab: string }) {
  const t = (["watch", "read", "download"].includes(tab) ? tab : "read") as "watch" | "read" | "download";
  const tabs = [["read", "اقرأ في الموقع", BookOpen], ["watch", "شاهد الفيديو", Play], ["download", "حمّل الملف", Download]] as const;
  return (
    <div className="dark-sec min-h-screen">
      <Nav />
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-32">
        <A to="" className="text-sm font-semibold text-white/60 hover:text-white">← الألعاب</A>
        <h1 className="display mt-3 text-4xl sm:text-6xl">دليل الألعاب في التدريب</h1>
        <p className="mt-3 max-w-2xl text-white/70">39 صفحة: الفرق بين التعلم القائم على الألعاب والتلعيب وألعاب التعلم، وكيف تصمم كل نوع وتبنيه وتقيس أثره. اقرأه هنا، أو شاهد شرحه، أو حمّله.</p>
        <div className="mt-8 flex flex-wrap gap-2">{tabs.map(([k, l, I]) => <A key={k} to={`guide/${k}`} className={`btn ${t === k ? "btn-accent" : "btn-ghost"}`}><I className="size-4" />{l}</A>)}</div>
        <div className="mt-6">
          {t === "read" && <Reader />}
          {t === "watch" && <Watch />}
          {t === "download" && (
            <div className="glass grid gap-6 rounded-3xl p-6 sm:grid-cols-[220px_1fr]">
              <img src={pg(1)} alt="غلاف الدليل" className="w-full rounded-xl shadow-2xl" />
              <div><h2 className="display text-3xl">ملف PDF كامل</h2><p className="mt-2 text-white/70">النسخة الموسعة، ديسمبر 2026. تتضمن القوالب الجاهزة وخطة الثلاثين يوما ومسرد المصطلحات والمراجع. حجم الملف نحو 1.2 ميجابايت.</p>
                <a className="btn btn-accent mt-6" href="/learn/guide.pdf" download="دليل-الألعاب-في-التدريب.pdf"><Download className="size-4" />حمّل الدليل</a></div>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}
