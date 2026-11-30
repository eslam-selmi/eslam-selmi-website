import { useState } from "react";
import { FileSpreadsheet, Printer, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { LEVELS, KNOW, EMPTY, levelOf, processOf, sentence, checks, cellLabel, verbText, type Draft, type Check } from "@/lib/toolkit/objective";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";

const KEY = "toolkit.t20.v1";
const strs = ["lvl", "custom", "obj", "aud", "cond", "deg", "know"] as const;
const valid = (v: unknown): v is Draft[] => Array.isArray(v) && v.every((x) => x && typeof x === "object" && strs.every((k) => typeof (x as Record<string, unknown>)[k] === "string") && typeof (x as Draft).proc === "number" && typeof (x as Draft).vi === "number" && [undefined, "sample", "adapted"].includes((x as Draft).sample));

/** Tool 20. Taxonomy categories and the ABCD parts come from two documents we read; Arabic verbs, sentence order and checks are ours. The list is saved on this device only. */
export default function ObjectiveWriter() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [d, setD] = useState<Draft>(EMPTY);
  const [list, setList, clear] = usePersisted<Draft[]>(KEY, () => [], valid);
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p, sample: x.sample ? "adapted" : undefined }));
  const lv = levelOf(d.lvl); const pr = processOf(d); const cs = checks(d);
  const msg: Record<Check, [string, string]> = {
    aud: ["لم تحدد الفئة (من المتعلم؟).", "No audience yet: who is the learner?"],
    obj: ["لم تكتب ماذا سيفعل (المحتوى المستهدف).", "No object yet: what will they work on?"],
    cond: ["لم تحدد الظرف (متى وبأي مادة يُنجَز؟). المصدر يعدّه جزءًا من الهدف الجيد.", "No condition yet: when or with what is it done? The source counts it as a part of a well-written outcome."],
    deg: ["لم تحدد درجة الإتقان. يقبل المصدر وضعها في طريقة التقييم بدل الجملة، لكن اكتبها في مكان ما.", "No degree of mastery yet. The source accepts putting it in the assessment method instead of the sentence, but write it somewhere."],
    vague: ["الفعل الذي كتبته غامض ولا يُلاحَظ. أشار المصدر إلى أن «يفهم» قد تعني أي شيء من التذكّر إلى الإبداع. اختر فعلًا من القائمة أو اكتب فعلًا يُرى أثره.", "The verb you typed is vague and cannot be observed. The source notes that \"understand\" can mean anything from Remember to Create. Pick a verb from the list or type one whose result can be seen."],
  };
  const mark = (x: Draft) => (x.sample === "sample" ? t("(مثال تجريبي) ", "(sample) ") : x.sample === "adapted" ? t("(معدَّل من مثال تجريبي) ", "(adapted from sample) ") : "");
  const anySample = list.some((x) => x.sample === "sample"); const anyAdapted = list.some((x) => x.sample === "adapted");
  const prov = anySample || anyAdapted;
  const cells = (x: Draft) => [mark(x) + sentence(x, ar), levelOf(x.lvl)[ar ? "ar" : "en"], ar ? processOf(x).verbs[0] : processOf(x).en, cellLabel(x, ar) || "-"];
  const head = [t("الهدف", "Objective"), t("المستوى المعرفي", "Cognitive level"), t("العملية المعرفية", "Cognitive process"), t("خانة جدول التصنيف", "Taxonomy table cell")];
  const rows = () => list.map(cells);
  const add = () => { if (list.length < 12 && d.obj.trim() && d.aud.trim()) setList((x) => [...x, d]); };
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook({ company: "" }, [{ name: t("أهدافي", "My objectives"), rtl: ar, title: t("قائمة أهداف التعلم", "Learning objectives list") + (prov ? t(" (تتضمن عناصر من مثال تجريبي)", " (includes sample-derived items)") : ""), header: head, rows: rows(), widths: [70, 18, 20, 30] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "learning-objectives.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  const example = () => setD({ lvl: "apply", proc: 1, vi: 0, custom: "", aud: t("المتدرب", "the trainee"), cond: t("في نهاية ورشة المقابلات", "at the end of the interview workshop"), obj: t("قائمة فحص إجابات المرشحين على إجابات مسجلة", "the candidate-answer checklist to recorded answers"), deg: t("مع تغطية جميع بنود القائمة", "covering every item on the checklist"), know: "C", sample: "sample" });
  const sel = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";
  const lab = "block space-y-1 text-xs font-semibold";
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("اختر المستوى المعرفي والعملية، ثم اكتب الفئة والمحتوى والظرف والدرجة. تتكوّن جملة الهدف أمامك، وتُفحص أجزاؤها الأربعة.", "Pick the cognitive level and process, then write the audience, object, condition and degree. The objective sentence forms as you type and its four parts are checked.")}</p>
        <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("قائمة أهدافك تُحفظ في هذا المتصفح وهذا الجهاز فقط، ولا تُرسل. المسودة الحالية لا تُحفظ إلا بإضافتها إلى القائمة.", "Your list is saved in this browser on this device only and is not sent anywhere. The current draft is not saved until you add it to the list.")}</p>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-foreground/15 p-4">
            <div className="grid grid-cols-2 gap-3">
              <label className={lab}>{t("المستوى المعرفي", "Cognitive level")}<select className={sel} value={d.lvl} onChange={(e) => set({ lvl: e.target.value, proc: 0, vi: 0, custom: "" })}>{LEVELS.map((l) => <option key={l.id} value={l.id}>{ar ? l.ar : l.en}</option>)}</select></label>
              <label className={lab}>{t("العملية", "Process")}<select className={sel} value={d.proc} onChange={(e) => set({ proc: Number(e.target.value), vi: 0 })}>{lv.procs.map((x, i) => <option key={x.en} value={i}>{ar ? x.verbs[0] : x.en}</option>)}</select></label>
            </div>
            <p className="text-xs text-foreground/70">{ar ? lv.defAr : lv.defEn}</p>
            {pr.verbs.length > 1 && <label className={lab}>{t("الفعل", "Verb")}<select className={sel} value={d.vi} onChange={(e) => set({ vi: Number(e.target.value) })}>{pr.verbs.map((v, i) => <option key={v} value={i}>{ar ? v : pr.verbEn}</option>)}</select></label>}
            <label className={lab}>{t("أو اكتب فعلًا آخر (اختياري)", "Or type another verb (optional)")}<Input value={d.custom} onChange={(e) => set({ custom: e.target.value })} /></label>
            <label className={lab}>{t("الفئة بصيغة المفرد (مثل: المتدرب)", "Audience (for example: the trainee)")}<Input value={d.aud} onChange={(e) => set({ aud: e.target.value })} /></label>
            <label className={lab}>{t("المحتوى: ماذا سيفعل بالفعل؟", "Object: what will they work on?")}<Input value={d.obj} onChange={(e) => set({ obj: e.target.value })} /></label>
            <label className={lab}>{t("الظرف: متى وبأي مادة؟", "Condition: when or with what?")}<Input value={d.cond} onChange={(e) => set({ cond: e.target.value })} /></label>
            <label className={lab}>{t("درجة الإتقان", "Degree of mastery")}<Input value={d.deg} onChange={(e) => set({ deg: e.target.value })} /></label>
            <label className={lab}>{t("نوع المعرفة (اختياري، لتحديد خانة الجدول)", "Knowledge type (optional, to place the table cell)")}<select className={sel} value={d.know} onChange={(e) => set({ know: e.target.value })}><option value="">-</option>{KNOW.map((k) => <option key={k.id} value={k.id}>{ar ? k.ar : k.en}</option>)}</select></label>
            <Button type="button" variant="outline" size="sm" onClick={example}>{t("مثال توضيحي (ليس من بياناتك)", "Illustrative example (not your data)")}</Button>
          </div>
          <div className="space-y-3 rounded-2xl border border-foreground/15 p-4">
            <h3 className="text-sm font-bold">{t("الهدف", "Objective")}</h3>
            <p className="rounded-lg bg-foreground/5 p-3 text-base font-semibold" aria-live="polite">{sentence(d, ar)}</p>
            <p className="text-xs">{t("الفعل المستخدم: ", "Verb used: ")}<bdi>{verbText(d, ar)}</bdi>{cellLabel(d, ar) && <>{t("، الخانة: ", ", cell: ")}<bdi>{cellLabel(d, ar)}</bdi></>}</p>
            <ul className="space-y-1 text-sm" aria-live="polite">{cs.length === 0 ? <li className="font-bold">{t("الأجزاء الأربعة مكتوبة.", "All four parts are written.")}</li> : cs.map((c) => <li key={c} className="text-amber-700 dark:text-amber-300">{msg[c][ar ? 0 : 1]}</li>)}</ul>
            <Button type="button" size="sm" disabled={list.length >= 12 || !d.obj.trim() || !d.aud.trim()} onClick={add}><Plus className="size-4" />{t("أضف إلى قائمتي", "Add to my list")}</Button>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold">{t(`قائمتي: ${list.length} (الحد 12)`, `My list: ${list.length} (max 12)`)}</span>
            <Button type="button" size="sm" disabled={busy || list.length === 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
            <Button type="button" size="sm" disabled={list.length === 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => clear()}><RotateCcw className="size-4" />{t("مسح قائمتي", "Clear my list")}</Button>
          </div>
          <ol className="space-y-2">{list.map((x, i) => (
            <li key={i} className="flex items-start justify-between gap-2 rounded-lg border border-foreground/15 p-3 text-sm"><span>{mark(x)}{sentence(x, ar)}</span>
              <Button type="button" variant="ghost" size="sm" aria-label={t("حذف", "Delete")} onClick={() => setList((y) => y.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button></li>))}</ol>
        </div>
        <p className="text-xs text-foreground/70">{t("المستويات الستة والعمليات التسع عشرة وأنواع المعرفة الأربعة من مقالة Krathwohl (2002) «A Revision of Bloom's Taxonomy: An Overview»، قرأنا نصها. الأجزاء الأربعة (الفئة والسلوك والظرف والدرجة) من ورقة «ABCD Outcome Writing Model» لجامعة تكساس في أرلنغتون التي تنسبها إلى Heinich وزملائه (1996). الأفعال العربية وترتيب الجملة وقائمة الأفعال الغامضة وفحوصها من وضعنا، والمقالة لا تقدّم قوائم أفعال.", "The six levels, 19 processes and four knowledge types come from Krathwohl (2002), A Revision of Bloom's Taxonomy: An Overview, whose text we read. The four parts (audience, behavior, condition, degree) come from the University of Texas at Arlington sheet ABCD Outcome Writing Model, which credits Heinich and colleagues (1996). The Arabic verbs, sentence order, vague-verb list and checks are ours, and the article gives no verb lists.")}</p>
      </div>
      <PrintSheet title={t("قائمة أهداف التعلم", "Learning objectives list")} head={head} rows={rows()} sample={anySample && !anyAdapted} extra={anyAdapted ? [t("بعض العناصر معدَّلة من مثال تجريبي وقد يبقى فيها نص منه.", "Some items were adapted from a sample and may still contain sample text.")] : undefined} note={t("المصدر: \u2066Krathwohl 2002, A Revision of Bloom's Taxonomy\u2069؛ \u2066UT Arlington, ABCD Outcome Writing Model\u2069.", "Sources: Krathwohl 2002, A Revision of Bloom's Taxonomy; UT Arlington, ABCD Outcome Writing Model.")} />
    </div>
  );
}
