import { useState } from "react";
import { FileSpreadsheet, Printer } from "lucide-react";
import { usePersisted } from "./usePersisted";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { ITEMS, PHASES, TRANSFER_SAMPLE, summarize, type Ans } from "@/lib/toolkit/transfer";
import ProvBanner from "./ProvBanner";

type St = { program: string; ans: Record<string, Ans> };
const ok = (v: unknown): v is St => !!v && typeof v === "object" && typeof (v as St).program === "string" && !!(v as St).ans && typeof (v as St).ans === "object" && Object.values((v as St).ans).every((x) => ["", "yes", "partly", "no"].includes(x as string));
/** Tool 19. Twelve yes / partly / no checks across before, during and after one training program. No pass mark. Kept on this device only. */
export default function TransferClimate() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [st, setSt, , restored] = usePersisted<St>("toolkit.t19.v1", () => ({ program: "", ans: {} }), ok, prov !== null); const [busy, setBusy] = useState(false);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const s = summarize(st.ans); const title = t("مقيّم بيئة تطبيق التعلم", "Learning transfer climate check") + (sample ? t(" (مثال تجريبي)", " (sample)") : adaptedMark);
  const set = (id: string, v: Ans) => { if (prov) setProv("adapted"); setSt((x) => ({ ...x, ans: { ...x.ans, [id]: x.ans[id] === v ? "" : v } })); };
  const L: Record<Ans, string> = { "": "", yes: t("نعم", "Yes"), partly: t("جزئيًا", "Partly"), no: t("لا", "No") };
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const rows = ITEMS.map((i) => [ar ? PHASES.find((p) => p.id === i.phase)!.ar : PHASES.find((p) => p.id === i.phase)!.en, ar ? i.ar : i.en, ar ? i.tagAr : i.tagEn, L[st.ans[i.id] || ""] || t("لم يُجب", "Not answered")]); const buf = await buildWorkbook({ company: "" }, [{ name: "Transfer", rtl: ar, title: `${title}${st.program ? ": " + st.program : ""}`, header: [t("المرحلة", "Phase"), t("البند", "Item"), t("العامل المرتبط", "Related factor"), t("الإجابة", "Answer")], rows, widths: [16, 70, 26, 12] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "transfer-climate.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <p className="text-sm text-foreground/80 print:hidden">{t("أجب عن اثني عشر بندًا عن برنامج تدريبي واحد: نعم أو جزئيًا أو لا. ترى البنود التي أجبت عنها بـ«لا» أو «جزئيًا» لتعالجها قبل أن يضيع أثر التدريب.", "Answer twelve checks about one training program: yes, partly or no. You see the items you answered no or partly, so you can fix them before the training effect fades.")}</p>
      <label className="block text-sm font-bold print:hidden">{t("اسم البرنامج", "Program name")}<Input className="mt-1 max-w-md" value={st.program} onChange={(e) => { if (prov) setProv("adapted"); setSt((x) => ({ ...x, program: e.target.value })); }} /></label>
      <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" variant="outline" size="sm" onClick={() => { setProv("sample"); setSt({ program: t("برنامج مهارات البيع (مثال)", "Sales skills program (sample)"), ans: TRANSFER_SAMPLE }); }}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => { setProv(null); setSt({ program: "", ans: {} }); }}>{t("مسح", "Clear")}</Button>{restored && !sample && <span className="self-center text-xs text-foreground/70">{t("استُعيدت بياناتك المحفوظة على هذا الجهاز.", "Restored from this device.")}</span>}</div>
      <h2 className="text-xl font-extrabold">{title}{st.program && <span className="text-base font-normal"> - {st.program}</span>}</h2>
      <div className="grid gap-4 lg:grid-cols-3">{PHASES.map((p) => (
        <section key={p.id} className="rounded-2xl border border-foreground/15 p-4" style={{ breakInside: "avoid" }}>
          <h3 className="mb-2 text-base font-extrabold">{ar ? p.ar : p.en}</h3>
          <ul className="space-y-3">{ITEMS.filter((i) => i.phase === p.id).map((i) => (
            <li key={i.id}><p className="text-sm">{ar ? i.ar : i.en}</p><p className="text-xs text-foreground/60">{t("مرتبط بـ", "Related to")}: {ar ? i.tagAr : i.tagEn}</p>
              <div className="mt-1 flex gap-1" role="radiogroup" aria-label={ar ? i.ar : i.en}>{(["yes", "partly", "no"] as Ans[]).map((v) => <button key={v} type="button" role="radio" aria-checked={st.ans[i.id] === v} onClick={() => set(i.id, v)} className={`rounded-lg border px-3 py-1 text-sm font-bold ${st.ans[i.id] === v ? "border-accent bg-accent text-accent-foreground" : "border-foreground/20"}`}>{L[v]}</button>)}</div></li>))}</ul>
        </section>))}</div>
      <section className="rounded-2xl border border-foreground/15 p-4" aria-live="polite">
        <h3 className="text-base font-extrabold">{t("النتيجة", "Result")}</h3>
        <p className="mt-1 text-sm">{t("أجبت عن", "Answered")} <bdi dir="ltr">{s.answered}</bdi> {t("من", "of")} <bdi dir="ltr">{s.total}</bdi>: {t("نعم", "yes")} <bdi dir="ltr">{s.yes}</bdi>، {t("جزئيًا", "partly")} <bdi dir="ltr">{s.partly}</bdi>، {t("لا", "no")} <bdi dir="ltr">{s.no}</bdi>.</p>
        {s.answered === 0 && <p className="mt-1 text-sm">{t("ابدأ بالإجابة لترى البنود التي تحتاج معالجة.", "Start answering to see the items that need work.")}</p>}
        {s.gaps.length > 0 && <><p className="mt-2 text-sm font-bold">{t("أجبت عنها بـ«لا»:", "Answered no:")}</p><ul className="mt-1 list-disc space-y-1 ps-6 text-sm">{s.gaps.map((i) => <li key={i.id}>{ar ? i.ar : i.en} <span className="text-xs text-foreground/60">({ar ? PHASES.find((p) => p.id === i.phase)!.ar : PHASES.find((p) => p.id === i.phase)!.en})</span></li>)}</ul></>}
        {s.partlyItems.length > 0 && <><p className="mt-2 text-sm font-bold">{t("أجبت عنها بـ«جزئيًا»:", "Answered partly:")}</p><ul className="mt-1 list-disc space-y-1 ps-6 text-sm">{s.partlyItems.map((i) => <li key={i.id}>{ar ? i.ar : i.en}</li>)}</ul></>}
        {s.answered > 0 && s.gaps.length === 0 && s.partlyItems.length === 0 && <p className="mt-2 text-sm">{t("لا بنود ناقصة بين ما أجبت عنه.", "No gaps among the items you answered.")}</p>}
      </section>
      <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
      <p className="text-xs text-foreground/70">{t("العوامل المرتبطة مأخوذة من قائمة بنود نظام نقل التعلم (LTSI) الستة عشر لهولتون وبيتس ورُونا (2000)، كما يعرضها جدول في ورقة كورين بريون (2020)، ولم نقرأ الورقة الأصلية ولا بنود المقياس. البنود الاثنا عشر وتصنيفها قبل وأثناء وبعد وإجابات نعم/جزئيًا/لا من وضعنا، وهي ليست المقياس نفسه ولا تعطي درجة نجاح. تُحفظ مدخلاتك على هذا الجهاز وفي هذا المتصفح فقط وليست في حساب.", "The related factors come from the 16 constructs of the Learning Transfer System Inventory (Holton, Bates and Ruona, 2000), as shown in a table in Corinne Brion's 2020 paper. We did not read the original paper or the inventory items. The twelve checks, their before, during and after grouping and the yes, partly, no answers are ours. This is not the inventory itself and gives no pass mark. Your entries are kept on this device in this browser only, not in an account.")}</p>
    </div>
  );
}
