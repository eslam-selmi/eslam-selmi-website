import { useState } from "react";
import { FileSpreadsheet, Printer } from "lucide-react";
import { usePersisted } from "./usePersisted";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { GROUPS, ITEMS, QUALITY_SAMPLE, summarize, type Ans } from "@/lib/toolkit/quality";
import ProvBanner from "./ProvBanner";

type St = { material: string; ans: Record<string, Ans> };
const ok = (v: unknown): v is St => !!v && typeof v === "object" && typeof (v as St).material === "string" && !!(v as St).ans && typeof (v as St).ans === "object" && Object.values((v as St).ans).every((x) => ["", "yes", "partly", "no", "na"].includes(x as string));
/** Tool 19. Twelve yes / partly / no checks across before, during and after one training material. No pass mark. Kept on this device only. */
export default function QualityChecklist() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [st, setSt, , restored] = usePersisted<St>("toolkit.t24.v1", () => ({ material: "", ans: {} }), ok, prov !== null); const [busy, setBusy] = useState(false);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const s = summarize(st.ans); const title = t("قائمة فحص جودة المادة التدريبية", "Training material quality checklist") + (sample ? t(" (مثال تجريبي)", " (sample)") : adaptedMark);
  const set = (id: string, v: Ans) => { if (prov) setProv("adapted"); setSt((x) => ({ ...x, ans: { ...x.ans, [id]: x.ans[id] === v ? "" : v } })); };
  const L: Record<Ans, string> = { "": "", yes: t("نعم", "Yes"), partly: t("جزئيًا", "Partly"), no: t("لا", "No"), na: t("لا ينطبق", "N/A") };
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const rows = ITEMS.map((i) => [ar ? GROUPS.find((p) => p.id === i.group)!.ar : GROUPS.find((p) => p.id === i.group)!.en, ar ? i.ar : i.en, ar ? i.srcAr : i.srcEn, L[st.ans[i.id] || ""] || t("لم يُجب", "Not answered")]); const buf = await buildWorkbook({ company: "" }, [{ name: "Quality", rtl: ar, title: `${title}${st.material ? ": " + st.material : ""}`, header: [t("الجزء", "Part"), t("البند", "Item"), t("المصدر", "Source"), t("الإجابة", "Answer")], rows, widths: [16, 70, 26, 12] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "material-quality.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <p className="text-sm text-foreground/80 print:hidden">{t("افحص ثلاثة عشر بندًا عن مادة تدريبية واحدة (شرائح ودليل مدرب وتمارين): نعم أو جزئيًا أو لا أو لا ينطبق. ترى نسبة الجاهزية والبنود الناقصة.", "Check thirteen items about one piece of training material (slides, trainer guide, exercises): yes, partly, no or not applicable. You see a readiness percent and the items still missing.")}</p>
      <label className="block text-sm font-bold print:hidden">{t("اسم المادة", "Material name")}<Input className="mt-1 max-w-md" value={st.material} onChange={(e) => { if (prov) setProv("adapted"); setSt((x) => ({ ...x, material: e.target.value })); }} /></label>
      <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" variant="outline" size="sm" onClick={() => { setProv("sample"); setSt({ material: t("برنامج مهارات البيع (مثال)", "Sales skills material (sample)"), ans: QUALITY_SAMPLE }); }}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => { setProv(null); setSt({ material: "", ans: {} }); }}>{t("مسح", "Clear")}</Button>{restored && !sample && <span className="self-center text-xs text-foreground/70">{t("استُعيدت بياناتك المحفوظة على هذا الجهاز.", "Restored from this device.")}</span>}</div>
      <h2 className="text-xl font-extrabold">{title}{st.material && <span className="text-base font-normal"> - {st.material}</span>}</h2>
      <div className="grid gap-4 lg:grid-cols-3">{GROUPS.map((p) => (
        <section key={p.id} className="rounded-2xl border border-foreground/15 p-4" style={{ breakInside: "avoid" }}>
          <h3 className="mb-2 text-base font-extrabold">{ar ? p.ar : p.en}</h3>
          <ul className="space-y-3">{ITEMS.filter((i) => i.group === p.id).map((i) => (
            <li key={i.id}><p className="text-sm">{ar ? i.ar : i.en}</p><p className="text-xs text-foreground/60">{t("المصدر", "Source")}: {ar ? i.srcAr : i.srcEn}</p>
              <div className="mt-1 flex gap-1" role="radiogroup" aria-label={ar ? i.ar : i.en}>{(["yes", "partly", "no", "na"] as Ans[]).map((v) => <button key={v} type="button" role="radio" aria-checked={st.ans[i.id] === v} onClick={() => set(i.id, v)} className={`rounded-lg border px-3 py-1 text-sm font-bold ${st.ans[i.id] === v ? "border-accent bg-accent text-accent-foreground" : "border-foreground/20"}`}>{L[v]}</button>)}</div></li>))}</ul>
        </section>))}</div>
      <section className="rounded-2xl border border-foreground/15 p-4" aria-live="polite">
        <h3 className="text-base font-extrabold">{t("النتيجة", "Result")}</h3>
        <p className="mt-1 text-sm">{t("أجبت عن", "Answered")} <bdi dir="ltr">{s.answered}</bdi> {t("من", "of")} <bdi dir="ltr">{ITEMS.length}</bdi>: {t("نعم", "yes")} <bdi dir="ltr">{s.yes}</bdi>، {t("جزئيًا", "partly")} <bdi dir="ltr">{s.partly}</bdi>، {t("لا", "no")} <bdi dir="ltr">{s.no}</bdi>، {t("لا ينطبق", "not applicable")} <bdi dir="ltr">{s.na}</bdi>.</p>
        {s.pct !== null && <p className="mt-1 text-sm font-bold">{t("نسبة الجاهزية", "Readiness")}: <bdi dir="ltr">{s.pct}%</bdi> <span className="font-normal text-foreground/70">{t("(نعم + نصف «جزئيًا») ÷ البنود المنطبقة. عدّ بسيط منا، وليس معيارًا ولا درجة نجاح.", "(yes + half of partly) / applicable items. A simple count of ours, not a standard or a pass mark.")}</span></p>}
        {s.answered === 0 && <p className="mt-1 text-sm">{t("ابدأ بالإجابة لترى البنود التي تحتاج معالجة.", "Start answering to see the items that need work.")}</p>}
        {s.gaps.length > 0 && <><p className="mt-2 text-sm font-bold">{t("أجبت عنها بـ«لا»:", "Answered no:")}</p><ul className="mt-1 list-disc space-y-1 ps-6 text-sm">{s.gaps.map((i) => <li key={i.id}>{ar ? i.ar : i.en} <span className="text-xs text-foreground/60">({ar ? GROUPS.find((p) => p.id === i.group)!.ar : GROUPS.find((p) => p.id === i.group)!.en})</span></li>)}</ul></>}
        {s.partlyItems.length > 0 && <><p className="mt-2 text-sm font-bold">{t("أجبت عنها بـ«جزئيًا»:", "Answered partly:")}</p><ul className="mt-1 list-disc space-y-1 ps-6 text-sm">{s.partlyItems.map((i) => <li key={i.id}>{ar ? i.ar : i.en}</li>)}</ul></>}
        {s.answered > 0 && s.gaps.length === 0 && s.partlyItems.length === 0 && <p className="mt-2 text-sm">{t("لا بنود ناقصة بين ما أجبت عنه.", "No gaps among the items you answered.")}</p>}
      </section>
      <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
      <p className="text-xs text-foreground/70">{t("بنود الشرائح السبعة تترجم مبادئ ريتشارد ماير في التعلم بالوسائط المتعددة (2001) كما يلخصها ملف «\u206612 Principles of Multimedia\u2069» من جامعة نيويورك، وقد قرأنا هذا الملخص كاملًا، ولم نقرأ كتاب ماير. بنود الدليل والتمارين من وضعنا وليست من ماير ولا من معيار. العربية من وضعنا ولم يراجعها مختص. تُحفظ مدخلاتك على هذا الجهاز وفي هذا المتصفح فقط وليست في حساب.", "The seven slide items turn Richard Mayer's multimedia learning principles (2001) into checks, as summarized in the NYU file \"12 Principles of Multimedia\", which we read in full; we did not read Mayer's book. The guide and exercise items are ours, not from Mayer or any standard. The Arabic is ours and not reviewed by a specialist. Your entries are kept on this device in this browser only, not in an account.")}</p>
    </div>
  );
}
