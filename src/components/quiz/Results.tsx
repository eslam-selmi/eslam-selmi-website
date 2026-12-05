import type { PlayerRecord, QuizQuestion } from "@/lib/quiz/types";
import { csvSafeCell } from "@/lib/csv-safe";
import { Avatar } from "./Shared";

/** End-of-game dashboard for the host: per-player table, per-question accuracy, CSV export. */
export function Results({ players, questions, title }: { players: PlayerRecord[]; questions: QuizQuestion[]; title: string }) {
  const graded = questions.filter((q) => q.type !== "poll");
  const rows = [...players]
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .map((p, i) => {
      const ans = graded.map((q) => p.answers[q.id]);
      const given = ans.filter(Boolean) as NonNullable<(typeof ans)[number]>[];
      const right = given.filter((a) => a.correct).length;
      const avg = given.length ? given.reduce((s, a) => s + a.ms, 0) / given.length / 1000 : 0;
      return { rank: i + 1, p, right, answered: given.length, avg };
    });
  const perQ = questions.map((q, i) => {
    const got = players.map((p) => p.answers[q.id]).filter(Boolean);
    const right = got.filter((a) => a!.correct).length;
    return { q, i, answered: got.length, right, pct: q.type === "poll" ? null : got.length ? Math.round((right / got.length) * 100) : 0 };
  });

  const exportCsv = () => {
    const head = ["الترتيب", "الاسم", "النقاط", "الإجابات الصحيحة", "عدد الإجابات", "متوسط الزمن (ث)", ...questions.map((q, i) => `س${i + 1}`)];
    const lines = [head.map(csvSafeCell).join(",")];
    rows.forEach((r) => {
      const cells = questions.map((q) => { const a = r.p.answers[q.id]; return !a ? "" : q.type === "poll" ? "مشاركة" : a.correct ? "صح" : "خطأ"; });
      lines.push([r.rank, r.p.name, r.p.score ?? 0, r.right, r.answered, r.avg.toFixed(1), ...cells].map(csvSafeCell).join(","));
    });
    lines.push("");
    lines.push(["السؤال", "نسبة الصحيح %", "أجابوا"].map(csvSafeCell).join(","));
    perQ.forEach((x) => lines.push([`س${x.i + 1}: ${x.q.text}`, x.pct ?? "", x.answered].map(csvSafeCell).join(",")));
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(title || "quiz").replace(/[^\p{L}\p{N}]+/gu, "-")}-results.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  return (
    <section className="w-full max-w-4xl text-start" aria-label="النتائج">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-extrabold">لوحة النتائج</h3>
        <button onClick={exportCsv} style={{ width: "auto" }} className="qz-cta w-auto shrink-0 rounded-full px-6 py-2.5 text-sm font-extrabold">تصدير النتائج (Excel)</button>
      </div>
      <div className="mb-4 grid grid-cols-3 gap-3">
        {[["المشاركون", String(players.length)], ["متوسط الصحيح", (rows.length && graded.length ? Math.round((rows.reduce((a, x) => a + x.right, 0) / (rows.length * graded.length)) * 100) : 0) + "%"], ["الأسرع", rows.filter((x) => x.avg).sort((a, b) => a.avg - b.avg)[0]?.p.name ?? "-"]].map(([k, v]) => (
          <div key={k} className="qz-stat"><p className="text-xs font-bold text-white/55">{k}</p><b className="mt-1 block truncate text-2xl font-extrabold">{v}</b></div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="qz-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-xs text-white/55"><tr><th className="p-3 text-start">#</th><th className="p-3 text-start">المتدرب</th><th className="p-3">النقاط</th><th className="p-3">صحيح</th><th className="p-3">الزمن</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.p.id} className="border-t border-white/10">
                  <td className="p-3 font-extrabold tabular-nums text-[oklch(0.82_0.1_195)]">{r.rank}</td>
                  <td className="p-3"><span className="inline-flex items-center gap-2 font-bold"><Avatar name={r.p.name} size={26} />{r.p.name}</span></td>
                  <td className="p-3 text-center font-extrabold tabular-nums">{r.p.score ?? 0}</td>
                  <td className="p-3 text-center tabular-nums">{r.right}/{graded.length}</td>
                  <td className="p-3 text-center tabular-nums text-white/60">{r.avg ? r.avg.toFixed(1) + " ث" : "-"}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={5} className="p-6 text-center text-white/50">لا يوجد مشاركون</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="qz-card p-4">
          <p className="mb-3 text-sm font-bold text-white/70">نسبة الإجابة الصحيحة لكل سؤال</p>
          <ul className="space-y-3">
            {perQ.map((x) => (
              <li key={x.q.id}>
                <div className="mb-1 flex items-center justify-between gap-3 text-xs"><span className="truncate text-white/80">س{x.i + 1}: {x.q.text}</span><b className="tabular-nums">{x.pct === null ? "استطلاع" : x.pct + "%"}</b></div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full" style={{ width: (x.pct ?? 100) + "%", background: x.pct === null ? "oklch(0.6 0.04 255)" : x.pct < 40 ? "oklch(0.72 0.12 40)" : "oklch(0.8 0.13 192)" }} /></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
