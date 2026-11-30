import { useState } from "react";
import { FileSpreadsheet, Printer, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { ACTS, EMPTY_MOD, evaluate, hm, lessonSum, spreadEven, topicsOf, type Act, type Flag, type Mod, type Plan } from "@/lib/toolkit/outline";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";

const KEY = "toolkit.t22.v1";
const FRESH = (): Plan => ({ title: "", total: 0, seq: "tasks", mods: [{ ...EMPTY_MOD }] });
const valid = (v: unknown): v is Plan => { const p = v as Plan; return !!p && typeof p.title === "string" && typeof p.total === "number" && (p.seq === "tasks" || p.seq === "topic") && Array.isArray(p.mods) && p.mods.every((m) => m && typeof m.title === "string" && typeof m.obj === "string" && typeof m.min === "number" && typeof m.supplies === "string" && Array.isArray(m.acts) && (m.lessons === undefined || (Array.isArray(m.lessons) && m.lessons.every((l) => l && typeof l.title === "string" && typeof l.min === "number" && (l.topics === undefined || typeof l.topics === "string")))) && (m.purpose === undefined || typeof m.purpose === "string") && (m.points === undefined || typeof m.points === "string")); };

/** Tool 22. Structure follows the ATD participant/facilitator guide document we read; the arithmetic and checks are ours. Saved on this device only; sample content is not saved. */
export default function PackageOutline() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null);
  const [p, setP, clear] = usePersisted<Plan>(KEY, FRESH, valid, prov !== null);
  const [busy, setBusy] = useState(false);
  const edit = (f: (x: Plan) => Plan) => { setP(f); if (prov) setProv("adapted"); };
  const setMod = (i: number, q: Partial<Mod>) => edit((x) => ({ ...x, mods: x.mods.map((m, j) => (j === i ? { ...m, ...q } : m)) }));
  const toggle = (i: number, a: Act) => { const m = p.mods[i]; setMod(i, { acts: m.acts.includes(a) ? m.acts.filter((y) => y !== a) : [...m.acts, a] }); };
  const ev = evaluate(p);
  const cnt = (v?: string) => (v ?? "").split(/\n/).filter((x) => x.trim()).length;
  const over = p.mods.flatMap((m, i) => (m.lessons ?? []).map((l, k) => ({ id: `${i + 1}.${k + 1}`, n: cnt(l.topics) })).filter((x) => x.n > 10));
  const msg: Record<Flag, [string, string]> = {
    title: ["بلا عنوان.", "No title."], obj: ["بلا هدف.", "No objective."], min: ["بلا مدة.", "No duration."],
    acts: ["لم تختر أي إجراء للمدرب.", "No facilitator actions chosen."],
    lessons: ["مجموع دقائق الدروس لا يساوي دقائق الوحدة.", "The lesson minutes do not add up to the module minutes."],
    check: ["لا يتضمن سؤالًا ولا تنفيذًا، فلا وسيلة لتقييم الفهم. المصدر يذكر تقييم الفهم ضمن النقاط الرئيسية.", "It has no Ask or Do action, so nothing checks understanding. The source lists assessing comprehension among key points."],
  };
  const actTxt = (m: Mod) => ACTS.filter((a) => m.acts.includes(a.id)).map((a) => (ar ? a.ar : a.en)).join("، ").replace(/، /g, ar ? "، " : ", ") || "-";
  const mark = prov === "sample" ? t(" (مثال تجريبي)", " (sample)") : prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const head = [t("#", "#"), t("الوحدة", "Module"), t("الهدف", "Objective"), t("من (زمن منقضٍ س:د)", "From (elapsed h:mm)"), t("إلى (زمن منقضٍ س:د)", "To (elapsed h:mm)"), t("الدقائق", "Minutes"), t("إجراءات المدرب", "Facilitator actions")];
  const rows = () => ev.rows.flatMap((r, i) => [[String(i + 1), r.m.title || "-", [r.m.obj, r.m.purpose && t("الغاية: ", "Purpose: ") + r.m.purpose, r.m.points && t("النقاط الرئيسية: ", "Key points: ") + r.m.points].filter(Boolean).join(" / ") || "-", hm(r.start), hm(r.end), String(r.m.min || 0), actTxt(r.m)], ...r.lessons.flatMap((x, k) => [[`${i + 1}.${k + 1}`, x.l.title || "-", "", hm(x.start), hm(x.end), String(x.l.min || 0), ""], ...topicsOf(x.l).map((tp, j) => [`${i + 1}.${k + 1}.${j + 1}`, tp, "", "", "", "", ""])])]);
  const timing = ev.diff === null ? "" : ev.diff === 0 ? t("المجموع يساوي الوقت المتاح.", "The total equals the available time.") : ev.diff > 0 ? t(`المجموع يزيد على الوقت المتاح بمقدار ${ev.diff} دقيقة.`, `The total is ${ev.diff} minutes over the available time.`) : t(`المجموع أقل من الوقت المتاح بمقدار ${-ev.diff} دقيقة.`, `The total is ${-ev.diff} minutes under the available time.`);
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook({ company: "" }, [
        { name: t("الهيكل", "Outline"), rtl: ar, title: (p.title || t("هيكل الحقيبة التدريبية", "Training package outline")) + mark, header: head, rows: rows(), widths: [6, 28, 50, 24, 24, 10, 28] },
        { name: t("المستلزمات", "Supplies"), rtl: ar, title: t("قائمة المستلزمات", "Supplies list"), header: [t("المستلزم", "Item")], rows: ev.supplies.map((s) => [s]), widths: [50] },
      ]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "training-package-outline.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  const example = () => { setProv("sample"); setP(spreadEven({ title: t("أساسيات المقابلة الوظيفية", "Job interview basics"), total: 180, seq: "tasks", mods: [
    { title: t("التحضير للمقابلة", "Preparing the interview"), obj: t("أن يحدد المتدرب معايير الاختيار قبل المقابلة", "The trainee sets the selection criteria before the interview"), min: 0, acts: ["SAY", "DO"], supplies: t("بطاقات معايير، جهاز عرض", "criteria cards, projector") },
    { title: t("إجراء المقابلة", "Running the interview"), obj: t("أن يطبق المتدرب قائمة فحص الأسئلة على مقابلة مسجلة", "The trainee applies the question checklist to a recorded interview"), min: 0, acts: ["DISCUSS", "ASK", "DO"], supplies: t("مقابلة مسجلة، قائمة فحص", "recorded interview, checklist"), purpose: t("يطبق المتدرب القائمة على مقابلة حقيقية", "The trainee can use the checklist in a real interview"), points: t("التسلسل، الإنصات، التوثيق", "Sequence, listening, recording"), lessons: [{ title: t("عرض القائمة", "Present the checklist"), min: 20, topics: t("بنود القائمة\nمتى تُستخدم", "Checklist items\nWhen to use it") }, { title: t("تمرين على مقابلة مسجلة", "Practice on a recorded interview"), min: 40 }] },
    { title: t("تقييم المرشح", "Rating the candidate"), obj: t("أن يقيّم المتدرب مرشحًا بحسب المعايير", "The trainee rates a candidate against the criteria"), min: 0, acts: ["SAY", "ASK"], supplies: t("نموذج تقييم", "rating form") },
  ] })); };
  const lab = "block space-y-1 text-xs font-semibold";
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("اكتب وحدات الحقيبة بعناوينها وأهدافها ومددها، واختر إجراءات المدرب في كل وحدة. تحصل على جدول زمني متتابع وقائمة مستلزمات وملاحظات على النواقص. لا يكتب الأداة المحتوى عنك.", "Write the package modules with their titles, objectives and durations, and choose the facilitator actions in each. You get a sequential timetable, a supplies list and notes on what is missing. The tool does not write the content for you.")}</p>
        <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("ما تكتبه يُحفظ في هذا المتصفح وهذا الجهاز فقط ولا يُرسل. المثال التوضيحي لا يُحفظ.", "What you type is saved in this browser on this device only and is not sent anywhere. The illustrative example is not saved.")}</p>
        {prov && <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">{prov === "sample" ? t("هذا مثال تجريبي وليس بياناتك.", "This is sample data, not yours.") : t("هذه بيانات معدَّلة من مثال تجريبي وقد يبقى فيها نص منه. لا تُحفظ حتى تبدأ من جديد.", "This content was adapted from a sample and may still contain sample text. It is not saved until you start fresh.")}</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          <label className={lab}>{t("عنوان الحقيبة", "Package title")}<Input value={p.title} onChange={(e) => edit((x) => ({ ...x, title: e.target.value }))} /></label>
          <label className={lab}>{t("الوقت المتاح بالدقائق (اختياري)", "Available minutes (optional)")}<Input type="number" min={0} value={p.total || ""} onChange={(e) => edit((x) => ({ ...x, total: Math.max(0, Number(e.target.value) || 0) }))} /></label>
          <label className={lab}>{t("ترتيب الوحدات", "Module order")}<select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={p.seq} onChange={(e) => edit((x) => ({ ...x, seq: e.target.value as Plan["seq"] }))}><option value="tasks">{t("حسب المهام (للأداء الوظيفي)", "By tasks (focus on the job)")}</option><option value="topic">{t("حسب الموضوع", "By topic")}</option></select></label>
        </div>
        <p className="text-xs text-foreground/70">{p.seq === "tasks" ? t("يقترح المصدر هذا الترتيب لترتيب المحتوى بحسب الأداء وإظهار النهج المثالي.", "The source suggests this order to arrange content by performance and illustrate the ideal approach.") : t("يقترح المصدر هذا الترتيب لتنظيم المحتوى بحسب الخبرات الوظيفية دون ترتيب معين، بما يدعم أهداف التعلم.", "The source suggests this order to organize by on-the-job experiences, in no particular order, supporting the learning objectives.")}</p>
        <ol className="space-y-3">{p.mods.map((m, i) => (
          <li key={i} className="space-y-2 rounded-2xl border border-foreground/15 p-4">
            <div className="flex items-center justify-between"><span className="text-sm font-bold">{t(`الوحدة ${i + 1}`, `Module ${i + 1}`)}</span>
              <Button type="button" variant="ghost" size="sm" aria-label={t("حذف", "Delete")} disabled={p.mods.length < 2} onClick={() => edit((x) => ({ ...x, mods: x.mods.filter((_, j) => j !== i) }))}><Trash2 className="size-4" /></Button></div>
            <div className="grid gap-3 sm:grid-cols-[1fr_2fr_7rem]">
              <label className={lab}>{t("العنوان", "Title")}<Input value={m.title} onChange={(e) => setMod(i, { title: e.target.value })} /></label>
              <label className={lab}>{t("الهدف", "Objective")}<Input value={m.obj} onChange={(e) => setMod(i, { obj: e.target.value })} /></label>
              <label className={lab}>{t("الدقائق", "Minutes")}<Input type="number" min={0} value={m.min || ""} onChange={(e) => setMod(i, { min: Math.max(0, Number(e.target.value) || 0) })} /></label>
            </div>
            <div className="flex flex-wrap gap-3 text-xs">{ACTS.map((a) => (<label key={a.id} className="flex items-center gap-1" title={ar ? a.dAr : a.dEn}><input type="checkbox" checked={m.acts.includes(a.id)} onChange={() => toggle(i, a.id)} />{ar ? a.ar : a.en}<span className="text-foreground/60">({ar ? a.dAr : a.dEn})</span></label>))}</div>
            <label className={lab}>{t("المستلزمات (افصل بفاصلة)", "Supplies (comma separated)")}<Input value={m.supplies} onChange={(e) => setMod(i, { supplies: e.target.value })} /></label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={lab}>{t("الغاية من الوحدة (فائدتها للمتعلم والمنشأة)", "Purpose (benefit for the learner and the organization)")}<Input value={m.purpose ?? ""} onChange={(e) => setMod(i, { purpose: e.target.value })} /></label>
              <label className={lab}>{t("النقاط الرئيسية", "Key points")}<Input value={m.points ?? ""} onChange={(e) => setMod(i, { points: e.target.value })} /></label>
            </div>
            <div className="space-y-2 rounded-lg bg-foreground/5 p-3">
              <p className="text-xs font-bold">{t("الدروس داخل الوحدة (اختياري)", "Lessons inside the module (optional)")}{(m.lessons ?? []).length > 0 && <> {t("، مجموعها ", ", total ")}<bdi dir="ltr">{lessonSum(m)}</bdi> {t("دقيقة", "min")}</>}</p>
              {(m.lessons ?? []).map((l, k) => (
                <div key={k} className="grid grid-cols-[1fr_6rem_auto] items-end gap-2">
                  <label className={lab}>{t(`الدرس ${i + 1}.${k + 1}`, `Lesson ${i + 1}.${k + 1}`)}<Input value={l.title} onChange={(e) => setMod(i, { lessons: (m.lessons ?? []).map((y, j) => (j === k ? { ...y, title: e.target.value } : y)) })} /></label>
                  <label className={lab}>{t("الدقائق", "Minutes")}<Input type="number" min={0} value={l.min || ""} onChange={(e) => setMod(i, { lessons: (m.lessons ?? []).map((y, j) => (j === k ? { ...y, min: Math.max(0, Number(e.target.value) || 0) } : y)) })} /></label>
                  <Button type="button" variant="ghost" size="sm" aria-label={t("حذف الدرس", "Delete lesson")} onClick={() => setMod(i, { lessons: (m.lessons ?? []).filter((_, j) => j !== k) })}><Trash2 className="size-4" /></Button>
                  <label className={lab + " col-span-3"}>{t(`مواضيع الدرس ${i + 1}.${k + 1} (موضوع في كل سطر، حتى 10، بلا دقائق)`, `Topics of lesson ${i + 1}.${k + 1} (one per line, up to 10, no minutes)`)}<textarea className="min-h-16 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={l.topics ?? ""} onChange={(e) => setMod(i, { lessons: (m.lessons ?? []).map((y, j) => (j === k ? { ...y, topics: e.target.value } : y)) })} />{cnt(l.topics) > 10 && <span className="text-xs font-bold text-destructive">{t(`عدد المواضيع ${cnt(l.topics)} ويزيد على الحد 10. لن يُصدَّر الجدول ولن يُطبع حتى تختصر المواضيع إلى 10 أو أقل أو تنقل الزائد إلى درس آخر. لم يُحذف شيء مما كتبته.`, `You entered ${cnt(l.topics)} topics, over the limit of 10. Export and print are blocked until you reduce them to 10 or fewer or move the extra to another lesson. Nothing you typed was deleted.`)}</span>}</label>
                </div>))}
              <Button type="button" variant="outline" size="sm" disabled={(m.lessons ?? []).length >= 8} onClick={() => setMod(i, { lessons: [...(m.lessons ?? []), { title: "", min: 0 }] })}><Plus className="size-4" />{t("أضف درسًا (الحد 8)", "Add lesson (max 8)")}</Button>
            </div>
            {ev.rows[i].flags.length > 0 && <ul className="text-xs text-amber-700 dark:text-amber-300">{ev.rows[i].flags.map((f) => <li key={f}>{msg[f][ar ? 0 : 1]}</li>)}</ul>}
          </li>))}</ol>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant="outline" disabled={p.mods.length >= 10} onClick={() => edit((x) => ({ ...x, mods: [...x.mods, { ...EMPTY_MOD }] }))}><Plus className="size-4" />{t("أضف وحدة (الحد 10)", "Add module (max 10)")}</Button>
          <Button type="button" size="sm" variant="outline" disabled={!(p.total > 0)} onClick={() => edit((x) => spreadEven(x))}>{t("وزّع الوقت المتاح بالتساوي", "Spread available time evenly")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={example}>{t("مثال توضيحي (ليس من بياناتك)", "Illustrative example (not your data)")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => { setProv(null); clear(); }}><RotateCcw className="size-4" />{t("ابدأ من جديد", "Start fresh")}</Button>
        </div>
        <div className="space-y-2 rounded-2xl border border-foreground/15 p-4" aria-live="polite">
          <h3 className="text-sm font-bold">{t("الجدول الزمني", "Timetable")}</h3>
          <p className="text-sm">{t("المجموع: ", "Total: ")}<bdi dir="ltr">{hm(ev.sum)}</bdi> ({ev.sum} {t("دقيقة", "min")}). {timing}</p>
          <ul className="space-y-1 text-sm">{ev.rows.map((r, i) => <li key={i}><bdi dir="ltr">{hm(r.start)} - {hm(r.end)}</bdi> {r.m.title || t("(بلا عنوان)", "(no title)")}{r.lessons.length > 0 && <ul className="ms-6 list-disc">{r.lessons.map((x, k) => <li key={k}><bdi dir="ltr">{hm(x.start)} - {hm(x.end)}</bdi> {x.l.title || t("(بلا عنوان)", "(no title)")}{topicsOf(x.l).length > 0 && <ul className="ms-6 list-[circle]">{topicsOf(x.l).map((tp, j) => <li key={j}>{tp}</li>)}</ul>}</li>)}</ul>}</li>)}</ul>
          {ev.supplies.length > 0 && <p className="text-sm">{t("المستلزمات: ", "Supplies: ")}{ev.supplies.join(t("، ", ", "))}</p>}
          {over.length > 0 && <p className="text-sm font-bold text-destructive">{t(`التصدير والطباعة موقوفان: الدروس ${over.map((x) => x.id).join("، ")} فيها أكثر من 10 مواضيع.`, `Export and print are blocked: lessons ${over.map((x) => x.id).join(", ")} have more than 10 topics.`)}</p>}
          <div className="flex gap-2"><Button type="button" size="sm" disabled={busy || !ev.sum || over.length > 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
            <Button type="button" size="sm" disabled={!ev.sum || over.length > 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
        </div>
        <p className="text-xs text-foreground/70">{t("بنية الهيكل (وحدات بعناوين وأهداف، جدول الدورة وتوقيتها، قائمة المستلزمات، وسوم قل وناقش واسأل ونفّذ، والترتيب حسب المهام أو الموضوع) من وثيقة ATD «Creating a Participant/Facilitator Guide»، قرأنا نصها. الحساب الزمني وفحص النواقص وتقسيم الوقت بالتساوي من وضعنا. الأداة لا تقترح محتوى ولا مددًا.", "The outline structure (modules with titles and objectives, course agenda and timing, supplies list, Say, Discuss, Ask and Do tags, order by tasks or topic) comes from the ATD document Creating a Participant/Facilitator Guide, whose text we read. The time arithmetic, the missing-part checks and the even time split are ours. The tool does not suggest content or durations.")}</p>
      </div>
      {over.length > 0 ? (
        <div className="hidden print:block" dir={ar ? "rtl" : "ltr"}>
          <h1 className="text-2xl font-bold">{t("لا يمكن طباعة هذا الهيكل الآن", "This outline cannot be printed yet")}</h1>
          <p className="mt-3 text-base">{t(`البيانات غير مكتملة في الطباعة: الدروس ${over.map((x) => `${x.id} (${x.n} موضوعًا)`).join("، ")} فيها أكثر من 10 مواضيع، والحد 10. اختصر المواضيع أو انقل الزائد إلى درس آخر ثم اطبع من جديد. لم يُحذف شيء مما كتبته.`, `The data is incomplete for print: lessons ${over.map((x) => `${x.id} (${x.n} topics)`).join(", ")} have more than 10 topics, and the limit is 10. Reduce the topics or move the extra to another lesson, then print again. Nothing you typed was deleted.`)}</p>
        </div>
      ) : (
      <PrintSheet title={(p.title || t("هيكل الحقيبة التدريبية", "Training package outline")) + mark} head={head} rows={rows()} sample={prov === "sample"} extra={[timing, prov === "adapted" ? t("معدَّل من مثال تجريبي وقد يبقى فيه نص منه.", "Adapted from a sample and may still contain sample text.") : "", ev.supplies.length ? t("المستلزمات: ", "Supplies: ") + ev.supplies.join(t("، ", ", ")) : ""].filter(Boolean)} note={t("المصدر: \u2066ATD, Creating a Participant/Facilitator Guide\u2069.", "Source: ATD, Creating a Participant/Facilitator Guide.")} />
      )}
    </div>
  );
}
