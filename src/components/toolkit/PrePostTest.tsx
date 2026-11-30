import { useEffect, useMemo, useState } from "react";
import { Copy, FileSpreadsheet, Plus, Printer, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";
import { CHOICES_PER_Q, EMPTY_QUIZ, MAX_Q, SAMPLE_QUIZ_AR, SAMPLE_QUIZ_EN, emptyTally, newQuestion, normalizeQuiz, tallyIssue, tallyRows, validateQuiz, type Mcq, type Quiz, type Tally } from "@/lib/toolkit/pretest";

const KEY = "toolkit.t23.v1";
const TKEY = "toolkit.t23.tally.v1";
const validQ = (v: unknown): v is Quiz => { const q = v as Quiz; return !!q && typeof q === "object" && typeof q.title === "string" && Array.isArray(q.questions) && q.questions.every((x) => x && typeof x.id === "string" && Array.isArray(x.choices)); };
const validT = (v: unknown): v is Tally => { const t = v as Tally; return !!t && typeof t === "object" && typeof t.nBefore === "string" && typeof t.before === "object"; };

/** Tool 23: pre/post test builder. The trainer prints the before and after forms, runs them through
 * their own channels (no collecting link), then types the tally to compare. Saved on this device only. */
export default function PrePostTest() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [quiz, setQuiz, clearQuiz] = usePersisted<Quiz>(KEY, () => EMPTY_QUIZ, validQ);
  const [tally, setTally] = usePersisted<Tally>(TKEY, () => emptyTally(EMPTY_QUIZ), validT);
  const [brand, setBrand] = useState<{ company: string; logoDataUrl?: string }>({ company: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem("tpl-brand-v1") || "{}"); setBrand({ company: typeof b.company === "string" ? b.company : "", logoDataUrl: typeof b.logo === "string" ? b.logo : undefined }); } catch { /* ignore */ } }, []);
  const [busy, setBusy] = useState(false);
  const issues = useMemo(() => validateQuiz(quiz), [quiz]);
  const blocked = issues.length > 0;
  const norm = useMemo(() => (blocked ? null : normalizeQuiz(quiz)), [quiz, blocked]);
  const isSample = JSON.stringify(quiz) === JSON.stringify(SAMPLE_QUIZ_AR) || JSON.stringify(quiz) === JSON.stringify(SAMPLE_QUIZ_EN);
  const title = t("بنّاء الاختبار القبلي والبعدي", "Pre and post test builder");
  const setQ = (id: string, f: Partial<Mcq>) => setQuiz((q) => ({ ...q, questions: q.questions.map((x) => (x.id === id ? { ...x, ...f } : x)) }));
  const rows = useMemo(() => (norm ? tallyRows(norm, tally) : []), [norm, tally]);
  const tallyErr = useMemo(() => (norm ? tallyIssue(norm, tally, ar) : null), [norm, tally, ar]);
  const nb = Number(tally.nBefore) || 0, na = Number(tally.nAfter) || 0;
  const sumB = rows.reduce((a, r) => a + (Number(tally.before[r.id]) || 0), 0);
  const sumA = rows.reduce((a, r) => a + (Number(tally.after[r.id]) || 0), 0);
  const totB = nb > 0 && rows.length ? Math.round((sumB / (nb * rows.length)) * 1000) / 10 : NaN;
  const totA = na > 0 && rows.length ? Math.round((sumA / (na * rows.length)) * 1000) / 10 : NaN;
  const formRows = (n: Quiz) => n.questions.flatMap((x, i) => [[String(i + 1), x.text, x.choices.map((c, k) => `${"ABCD"[k]}. ${c}`).join("   ")], ["", "", ""]]).slice(0, -1);
  const keyRows = (n: Quiz) => n.questions.map((x, i) => [String(i + 1), "ABCD"[x.correct], x.why || "—"]);
  async function xlsx() {
    if (!norm) return toast.error(t("أكمل الاختبار أولًا", "Complete the test first"));
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const sheets = [
        { name: t("النموذج (قبل وبعد)", "Form (pre and post)"), rtl: ar, title: norm.title + (isSample ? t(" (مثال تجريبي)", " (sample data)") : ""), header: ["#", t("السؤال", "Question"), t("الخيارات", "Choices")], rows: formRows(norm), widths: [6, 44, 70] },
        { name: t("مفتاح الإجابات", "Answer key"), rtl: ar, title: t("للمدرب فقط", "Facilitator only"), header: ["#", t("الصحيحة", "Correct"), t("لماذا", "Why")], rows: keyRows(norm), widths: [6, 10, 70] },
        ...(tallyErr ? [] : [{ name: t("المقارنة", "Comparison"), rtl: ar, title: t("مقارنة قبل وبعد", "Before and after comparison"), header: ["#", t("السؤال", "Question"), t("قبل %", "Before %"), t("بعد %", "After %"), t("الفرق", "Delta")], rows: rows.map((r, i) => [String(i + 1), r.text, r.beforePct, r.afterPct, r.delta]), widths: [6, 50, 12, 12, 12] }]),
      ];
      const buf = await buildWorkbook(brand, sheets);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "pre-post-test.xlsx"; a.click();
    } finally { setBusy(false); }
  }
  async function copy() {
    if (!norm) return toast.error(t("أكمل الاختبار أولًا", "Complete the test first"));
    const txt = `${norm.title}\n${norm.questions.map((x, i) => `${i + 1}. ${x.text}\n${x.choices.map((c, k) => `   ${"ABCD"[k]}. ${c}`).join("\n")}`).join("\n")}`;
    try { await navigator.clipboard.writeText(txt); toast.success(t("تم النسخ", "Copied")); } catch { toast.error(t("تعذر النسخ، حدد النص يدويًا", "Copy failed, select the text manually")); }
  }
  return (
    <div className="space-y-6" dir={ar ? "rtl" : "ltr"}>
      <p className="max-w-3xl text-sm text-foreground/80 print:hidden">{t("ابنِ مجموعة أسئلة واحدة واطبعها نموذجين: قبلي قبل البرنامج وبعدي بعده، ومفتاح إجابات لك وحدك. مقارنة قبل ببعد تقيس التعلم (المستوى الثاني في نموذج كيركباتريك؛ تعريف المستوى من صفحة Kirkpatrick Partners التي قرأناها). لا يوجد رابط يجمع الإجابات داخل الأداة: نفّذ النموذجين بقنواتك ثم أدخل التجميع في الأسفل.", "Build one question set and print it twice: a before form before the program and an after form after it, plus an answer key for you alone. Comparing before with after measures learning (level 2 of the Kirkpatrick model; the level definition is from the Kirkpatrick Partners page we read). There is no answer-collecting link inside the tool: run both forms through your own channels, then enter the tally below.")}</p>
      <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm print:hidden">{t("أسئلتك والتجميع تُحفظ في هذا المتصفح وهذا الجهاز فقط ولا تُرسل لأحد.", "Your questions and the tally are saved in this browser on this device only and are sent to no one.")}</p>
      <section className="space-y-3 print:hidden">
        <label className="block max-w-xl text-sm font-semibold">{t("عنوان الاختبار", "Test title")}<Input value={quiz.title} onChange={(e) => setQuiz((q) => ({ ...q, title: e.target.value }))} /></label>
        {quiz.questions.map((x, i) => (
          <fieldset key={x.id} className="space-y-2 rounded-xl border border-foreground/15 p-3">
            <legend className="px-1 text-sm font-bold">{t("سؤال", "Question")} {i + 1}</legend>
            <Textarea rows={2} value={x.text} onChange={(e) => setQ(x.id, { text: e.target.value })} aria-label={t("نص السؤال", "Question text")} />
            {x.choices.map((c, k) => (
              <div key={k} className="flex items-center gap-2">
                <label className="flex items-center gap-1 text-xs font-bold"><input type="radio" name={`c-${x.id}`} checked={x.correct === k} onChange={() => setQ(x.id, { correct: k })} />{t("صحيحة", "Correct")}</label>
                <Input value={c} onChange={(e) => setQ(x.id, { choices: x.choices.map((y, m) => (m === k ? e.target.value : y)) })} placeholder={`${"ABCD"[k]}.`} aria-label={`${t("خيار", "Choice")} ${"ABCD"[k]}`} />
              </div>
            ))}
            <Input value={x.why} onChange={(e) => setQ(x.id, { why: e.target.value })} placeholder={t("لماذا هذه هي الصحيحة (يظهر في المفتاح فقط)", "Why this is correct (answer key only)")} aria-label={t("لماذا", "Why")} />
            {quiz.questions.length > 1 && <Button type="button" variant="ghost" size="sm" onClick={() => setQuiz((q) => ({ ...q, questions: q.questions.filter((y) => y.id !== x.id) }))}><Trash2 className="size-4" />{t("احذف السؤال", "Remove question")}</Button>}
          </fieldset>
        ))}
        {issues.map((x, k) => <p key={k} role="alert" className="text-sm text-destructive">{ar ? x.ar : x.en}</p>)}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={quiz.questions.length >= MAX_Q} onClick={() => setQuiz((q) => ({ ...q, questions: [...q.questions, newQuestion()] }))}><Plus className="size-4" />{t("أضف سؤالًا", "Add question")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setQuiz(ar ? SAMPLE_QUIZ_AR : SAMPLE_QUIZ_EN)}>{t("املأ بمثال تجريبي", "Fill with a sample")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={clearQuiz}><RotateCcw className="size-4" />{t("مسح", "Clear")}</Button>
          <Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" variant="outline" onClick={copy}><Copy className="size-4" />{t("نسخ الأسئلة", "Copy questions")}</Button>
          <Button type="button" size="sm" onClick={() => (blocked ? toast.error(t("أكمل الاختبار أولًا", "Complete the test first")) : window.print())}><Printer className="size-4" />{t("طباعة النموذجين والمفتاح", "Print both forms and key")}</Button>
        </div>
      </section>
      {norm && (
        <section className="space-y-3 rounded-2xl border border-foreground/15 p-4 print:hidden">
          <div className="font-extrabold">{t("المقارنة بعد التنفيذ", "Comparison after running both rounds")}</div>
          <p className="text-xs text-foreground/70">{t("بعد تنفيذ النموذجين بقنواتك، اكتب عدد المتدربين في كل جولة، ثم تحت كل سؤال عدد من أجابوا صحيحًا قبل وعدد من أجابوا صحيحًا بعد.", "After running both forms through your channels, enter the trainee counts per round, then under each question how many answered correctly before and how many after.")}</p>
          <div className="grid max-w-md grid-cols-2 gap-2">
            <label className="text-xs font-semibold">{t("عدد المتدربين (قبل)", "Trainees (before)")}<Input dir="ltr" inputMode="numeric" value={tally.nBefore} onChange={(e) => setTally((x) => ({ ...x, nBefore: e.target.value }))} /></label>
            <label className="text-xs font-semibold">{t("عدد المتدربين (بعد)", "Trainees (after)")}<Input dir="ltr" inputMode="numeric" value={tally.nAfter} onChange={(e) => setTally((x) => ({ ...x, nAfter: e.target.value }))} /></label>
          </div>
          {norm.questions.map((x, i) => (
            <div key={x.id} className="grid items-center gap-2 sm:grid-cols-[1fr_90px_90px]">
              <div className="text-sm">{i + 1}. {x.text}</div>
              <label className="text-xs font-semibold">{t("صحيحة قبل", "Correct before")}<Input dir="ltr" inputMode="numeric" value={tally.before[x.id] ?? ""} onChange={(e) => setTally((y) => ({ ...y, before: { ...y.before, [x.id]: e.target.value } }))} /></label>
              <label className="text-xs font-semibold">{t("صحيحة بعد", "Correct after")}<Input dir="ltr" inputMode="numeric" value={tally.after[x.id] ?? ""} onChange={(e) => setTally((y) => ({ ...y, after: { ...y.after, [x.id]: e.target.value } }))} /></label>
            </div>
          ))}
          {tallyErr ? <p role="alert" className="text-sm text-destructive">{tallyErr}</p> : (
            <div className="overflow-x-auto rounded-xl border border-foreground/15">
              <table className="w-full text-sm">
                <thead><tr className="bg-foreground/5">{["#", t("السؤال", "Question"), t("قبل %", "Before %"), t("بعد %", "After %"), t("الفرق", "Delta")].map((h, k) => <th key={k} className="px-2 py-1 text-start">{h}</th>)}</tr></thead>
                <tbody>
                  {rows.map((r, i) => <tr key={r.id} className="border-t border-foreground/10"><td className="px-2 py-1">{i + 1}</td><td className="px-2 py-1">{r.text}</td><td className="px-2 py-1" dir="ltr">{r.beforePct}</td><td className="px-2 py-1" dir="ltr">{r.afterPct}</td><td className="px-2 py-1 font-bold" dir="ltr">{r.delta > 0 ? `+${r.delta}` : r.delta}</td></tr>)}
                  <tr className="border-t-2 border-foreground/20 font-extrabold"><td className="px-2 py-1" colSpan={2}>{t("المجموع", "Overall")}</td><td className="px-2 py-1" dir="ltr">{totB}</td><td className="px-2 py-1" dir="ltr">{totA}</td><td className="px-2 py-1" dir="ltr">{Math.round((totA - totB) * 10) / 10 > 0 ? `+${Math.round((totA - totB) * 10) / 10}` : Math.round((totA - totB) * 10) / 10}</td></tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      {norm && (
        <div className="hidden print:block">
          <PrintSheet title={`${norm.title} — ${t("النموذج القبلي", "Before form")}`} head={["#", t("السؤال", "Question"), t("الخيارات", "Choices")]} rows={formRows(norm).map((r) => r.map(String))} sample={isSample} brand={brand} note={t("يُعبأ قبل بدء البرنامج.", "Filled before the program starts.")} />
          <div className="break-before-page"><PrintSheet title={`${norm.title} — ${t("النموذج البعدي", "After form")}`} head={["#", t("السؤال", "Question"), t("الخيارات", "Choices")]} rows={formRows(norm).map((r) => r.map(String))} sample={isSample} brand={brand} note={t("يُعبأ بعد انتهاء البرنامج.", "Filled after the program ends.")} /></div>
          <div className="break-before-page"><PrintSheet title={`${norm.title} — ${t("مفتاح الإجابات (للمدرب فقط)", "Answer key (facilitator only)")}`} head={["#", t("الصحيحة", "Correct"), t("لماذا", "Why")]} rows={keyRows(norm).map((r) => r.map(String))} sample={isSample} brand={brand} note={t("لا يُوزع على المتدربين.", "Not for trainees.")} /></div>
        </div>
      )}
    </div>
  );
}
