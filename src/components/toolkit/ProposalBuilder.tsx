import { useState } from "react";
import { FileSpreadsheet, Printer, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { FIELDS, missing, rows as build, type Values } from "@/lib/toolkit/proposal";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";

const KEY = "toolkit.t36.v1";
const valid = (v: unknown): v is Values => !!v && typeof v === "object" && !Array.isArray(v) && Object.values(v as object).every((x) => typeof x === "string");

/** Tool 36. Structures the user's own text into a proposal. It writes no content and supplies no prices or terms. Saved on this device only; sample content is not saved. */
export default function ProposalBuilder() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null);
  const [v, setV, clear] = usePersisted<Values>(KEY, () => ({}), valid, prov !== null);
  const [busy, setBusy] = useState(false);
  const set = (id: string, x: string) => { setV((p) => ({ ...p, [id]: x })); if (prov) setProv("adapted"); };
  const miss = missing(v); const rs = build(v, ar);
  const mark = prov === "sample" ? t(" (مثال تجريبي)", " (sample)") : prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const title = (v.title?.trim() || t("مقترح تدريبي", "Training proposal")) + mark;
  const head = [t("القسم", "Section"), t("المحتوى", "Content")];
  const nameOf = (id: string) => { const f = FIELDS.find((x) => x.id === id)!; return ar ? f.ar : f.en; };
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook({ company: "" }, [{ name: t("المقترح", "Proposal"), rtl: ar, title, header: head, rows: rs, widths: [28, 90] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "training-proposal.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  const example = () => { setProv("sample"); setV({
    client: t("شركة المثال للخدمات", "Example Services Co."), title: t("مهارات المقابلة الوظيفية للمديرين", "Job interview skills for managers"),
    why: t("يجري المديرون مقابلات بلا معايير موحدة، فتتباين قرارات التوظيف.", "Managers interview without shared criteria, so hiring decisions vary."),
    who: t("نحو 15 مديرًا من إدارات مختلفة يجرون مقابلات بصفة دورية.", "About 15 managers from different departments who interview regularly."),
    obj: t("أن يحدد المتدرب معايير الاختيار قبل المقابلة\nأن يطبق المتدرب قائمة فحص الأسئلة على مقابلة مسجلة\nأن يقيّم المتدرب مرشحًا بحسب المعايير", "The trainee sets the selection criteria before the interview\nThe trainee applies the question checklist to a recorded interview\nThe trainee rates a candidate against the criteria"),
    content: t("التحضير للمقابلة\nإجراء المقابلة\nتقييم المرشح", "Preparing the interview\nRunning the interview\nRating the candidate"),
    dur: t("ثلاث ساعات في جلسة واحدة (تاريخ يحدد لاحقًا)", "Three hours in one session (date to be set)"),
    how: t("عرض قصير ثم تمارين على مقابلات مسجلة ومناقشة.", "Short presentation, then exercises on recorded interviews and discussion."),
    measure: t("تقييم مقابلة مسجلة بقائمة المعايير قبل البرنامج وبعده.", "Rating a recorded interview against the criteria before and after the program."),
  }); };
  const lab = "block space-y-1 text-xs font-semibold";
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("اكتب بيانات الاحتياج في الخانات، فيُرتَّب كلامك في مقترح بأقسام ثابتة تُصدَّر أو تُطبع. لا تكتب الأداة المحتوى ولا تضع أسعارًا أو شروطًا. الأقسام غير المكتوبة لا تظهر في المقترح.", "Type the need into the fields and your text is arranged into a proposal with fixed sections you can export or print. The tool writes no content and sets no prices or terms. Sections you leave empty do not appear in the proposal.")}</p>
        <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("ما تكتبه يُحفظ في هذا المتصفح وهذا الجهاز فقط ولا يُرسل. المثال التوضيحي لا يُحفظ.", "What you type is saved in this browser on this device only and is not sent anywhere. The illustrative example is not saved.")}</p>
        {prov && <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">{prov === "sample" ? t("هذا مثال تجريبي وليس بياناتك.", "This is sample data, not yours.") : t("هذه بيانات معدَّلة من مثال تجريبي وقد يبقى فيها نص منه. لا تُحفظ حتى تبدأ من جديد.", "This content was adapted from a sample and may still contain sample text. It is not saved until you start fresh.")}</p>}
        <div className="grid gap-3 md:grid-cols-2">{FIELDS.map((f) => (
          <label key={f.id} className={`${lab} ${f.multi ? "md:col-span-2" : ""}`}>{ar ? f.ar : f.en}{f.need ? "" : t(" (اختياري)", " (optional)")} <span className="font-normal text-foreground/60">{ar ? f.hAr : f.hEn}</span>
            {f.multi ? <textarea className="min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-normal" value={v[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)} /> : <Input value={v[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)} />}
          </label>))}</div>
        <div className="space-y-2 rounded-2xl border border-foreground/15 p-4" aria-live="polite">
          <h3 className="text-sm font-bold">{t("الفحص", "Check")}</h3>
          {miss.length === 0 ? <p className="text-sm font-bold">{t("كل الأقسام الأساسية مكتوبة.", "All core sections are written.")}</p> : <p className="text-sm text-amber-700 dark:text-amber-300">{t("أقسام أساسية لم تُكتب بعد: ", "Core sections not written yet: ")}{miss.map(nameOf).join(t("، ", ", "))}</p>}
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" disabled={busy || rs.length === 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
            <Button type="button" size="sm" disabled={rs.length === 0} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
            <Button type="button" variant="outline" size="sm" onClick={example}>{t("مثال توضيحي (ليس من بياناتك)", "Illustrative example (not your data)")}</Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => { setProv(null); clear(); }}><RotateCcw className="size-4" />{t("ابدأ من جديد", "Start fresh")}</Button>
          </div>
        </div>
        <p className="text-xs text-foreground/70">{t("الأسئلة التسعة (من؟ لماذا؟ متى؟ أين؟ ماذا؟ الأهداف، المستلزمات، التكاليف، كيف؟) من ورقة INGENAES «9 Questions for Planning a Training Session» (ترخيص CC BY 3.0)، وأقسام المقترح التجاري (نظرة عامة، تقدير الاحتياج، النطاق، خطة الخدمة، التسعير، الشروط) من قالب Smartsheet «Training Services Proposal Template»، قرأنا الوثيقتين. اختيار الأقسام وصياغة التلميحات وفحص النقص من وضعنا. لا يضع القالب أسعارًا أو شروطًا، ولا يعدّ هذا المقترح عقدًا.", "The nine questions (who, why, when, where, what, objectives, supplies, costs, how) come from the INGENAES tip sheet 9 Questions for Planning a Training Session (CC BY 3.0), and the commercial proposal sections (overview, needs, scope, service plan, pricing, terms) from the Smartsheet Training Services Proposal Template; we read both. The choice of sections, the wording of the hints and the missing-section check are ours. The tool sets no prices or terms, and the result is not a contract.")}</p>
      </div>
      <PrintSheet title={title} head={head} rows={rs} sample={prov === "sample"} extra={prov === "adapted" ? [t("معدَّل من مثال تجريبي وقد يبقى فيه نص منه.", "Adapted from a sample and may still contain sample text.")] : undefined} note={t("المصادر: \u2066INGENAES 9 Questions for Planning a Training Session\u2069؛ \u2066Smartsheet Training Services Proposal Template\u2069. اختيار الأقسام من وضعنا.", "Sources: INGENAES 9 Questions for Planning a Training Session; Smartsheet Training Services Proposal Template. The choice of sections is ours.")} />
    </div>
  );
}
