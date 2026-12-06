import { bemNext } from "@/lib/toolkit/bem";
import { toolPath } from "@/lib/toolkit/slugs";
import { TOOL_DEFS } from "@/lib/toolkit/registry";
import { useEffect, useState } from "react";
import { FileSpreadsheet, Printer } from "lucide-react";
import { usePersisted } from "./usePersisted";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { BEM_SAMPLE, FACTORS, WEAK_MAX, analyze, anchorFor, emptyBem, type BemForm, type FactorId, type Rating } from "@/lib/toolkit/bem";
import ProvBanner from "./ProvBanner";
import TwoStepGrid from "./TwoStepGrid";

const valid = (v: unknown): v is BemForm => !!v && typeof v === "object" && typeof (v as BemForm).gap === "string" && typeof (v as BemForm).who === "string" && !!(v as BemForm).ratings && !!(v as BemForm).notes && FACTORS.every((f) => typeof (v as BemForm).ratings[f.id] === "number" && typeof (v as BemForm).notes[f.id] === "string");
/** Tool 2. Rate six Gilbert factors from 1 to 5, see the weak ones in Gilbert's suggested order with a starter action each. Kept on this device only. */
export default function BemFinder() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [f, setF, , restored] = usePersisted<BemForm>("toolkit.t2.v1", emptyBem, valid, prov !== null); const [busy, setBusy] = useState(false);
  const [brand, setBrand] = useState<{ company: string; logoDataUrl?: string }>({ company: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem("tpl-brand-v1") || "{}"); setBrand({ company: typeof b.company === "string" ? b.company : "", logoDataUrl: typeof b.logo === "string" ? b.logo : undefined }); } catch { /* ignore */ } }, []);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const r = analyze(f); const title = t("مشخّص أسباب فجوة الأداء", "Performance gap cause finder") + (sample ? t(" (مثال تجريبي)", " (sample)") : adaptedMark);
  const edit = (p: Partial<BemForm>) => { if (prov) setProv("adapted"); setF((x) => ({ ...x, ...p })); };
  const rate = (id: FactorId, v: Rating) => edit({ ratings: { ...f.ratings, [id]: v } });
  const note = (id: FactorId, v: string) => edit({ notes: { ...f.notes, [id]: v } });
  const fname = (x: (typeof FACTORS)[number]) => (ar ? x.ar : x.en);
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const rows = FACTORS.map((x) => [fname(x), f.ratings[x.id] || t("لم يُقيَّم", "Not rated"), f.ratings[x.id] >= 1 && f.ratings[x.id] <= WEAK_MAX ? t("ضعيف", "Weak") : "", f.notes[x.id], f.ratings[x.id] >= 1 && f.ratings[x.id] <= WEAK_MAX ? (ar ? x.actAr : x.actEn) : ""]); const buf = await buildWorkbook(brand, [{ name: "BEM", rtl: ar, title: `${title}: ${f.gap}`, header: [t("العامل", "Factor"), t("التقييم من 5", "Rating of 5"), t("الحالة", "Status"), t("ملاحظتك", "Your note"), t("إجراء مقترح", "Suggested action")], rows, widths: [30, 14, 10, 36, 50] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "gap-cause-finder.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      {(brand.company || brand.logoDataUrl) && (
        <div className="hidden print:flex items-center justify-between border-b border-foreground/40 pb-3" data-testid="bem-print-brand">
          <div><div className="text-xl font-extrabold">{brand.company}</div><div className="text-sm text-foreground/70">{t("تشخيص أسباب فجوة أداء", "Performance gap cause diagnosis")}</div></div>
          {brand.logoDataUrl && <img src={brand.logoDataUrl} alt="" className="h-12 max-w-[140px] object-contain" />}
        </div>
      )}
      <TwoStepGrid className="print:block" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5">
      <p className="text-sm text-foreground/80 print:hidden">{t("اكتب فجوة الأداء ثم قيّم ستة عوامل من 1 (ضعيف) إلى 5 (قوي). ترى العوامل الضعيفة مرتبة بالترتيب الذي يقترحه جيلبرت، وإجراءً مبدئيًا لكل واحد.", "Describe the performance gap, then rate six factors from 1 (weak) to 5 (strong). You see the weak ones in the order Gilbert suggests, with a starter action for each.")}</p>
      <div className="grid gap-3 sm:grid-cols-2 print:hidden">
        <label className="block text-sm font-bold">{t("ما فجوة الأداء؟", "What is the performance gap?")}<Input className="mt-1" value={f.gap} onChange={(e) => edit({ gap: e.target.value })} /></label>
        <label className="block text-sm font-bold">{t("من أو أي فريق؟", "Who or which team?")}<Input className="mt-1" value={f.who} onChange={(e) => edit({ who: e.target.value })} /></label>
      </div>
      <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" variant="outline" size="sm" onClick={() => { setProv("sample"); setF(BEM_SAMPLE(ar ? "ar" : "en")); }}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => { setProv(null); setF(emptyBem()); }}>{t("مسح", "Clear")}</Button>{restored && !sample && <span className="self-center text-xs text-foreground/70">{t("استُعيدت بياناتك المحفوظة على هذا الجهاز.", "Restored from this device.")}</span>}</div>
      <h2 className="text-xl font-extrabold">{title}</h2>
      {(f.gap || f.who) && <p className="text-sm">{f.gap}{f.gap && f.who ? " - " : ""}{f.who}</p>}
      <div className="grid gap-3 lg:grid-cols-2">{FACTORS.map((x) => (
        <section key={x.id} className="rounded-2xl border border-foreground/15 p-4" style={{ breakInside: "avoid" }}>
          <h3 className="text-base font-extrabold">{fname(x)} <span className="text-xs font-normal text-foreground/70">{x.group === "env" ? t("(بيئة العمل)", "(work environment)") : t("(الشخص)", "(the person)")}</span></h3>
          <p className="mt-1 text-sm text-foreground/80">{ar ? x.qAr : x.qEn}</p>
          <div className="mt-2 flex flex-wrap gap-1" role="radiogroup" aria-label={fname(x)}>{([1, 2, 3, 4, 5] as Rating[]).map((n) => (
            <button key={n} type="button" role="radio" aria-checked={f.ratings[x.id] === n} onClick={() => rate(x.id, f.ratings[x.id] === n ? 0 : n)} className={`size-9 rounded-lg border text-sm font-bold ${f.ratings[x.id] === n ? "border-accent bg-accent text-accent-foreground" : "border-foreground/20"}`}><bdi dir="ltr">{n}</bdi></button>))}</div>
          {anchorFor(x.id, f.ratings[x.id], ar ? "ar" : "en") && <p className="mt-1.5 text-xs text-foreground/70">{anchorFor(x.id, f.ratings[x.id], ar ? "ar" : "en")}</p>}
          <Input className="mt-2 print:border-0" aria-label={t("ملاحظتك", "Your note")} placeholder={t("ما الدليل؟ (اختياري)", "What is the evidence? (optional)")} value={f.notes[x.id]} onChange={(e) => note(x.id, e.target.value)} />
        </section>))}</div>
      </div>
      <div className="space-y-4" data-testid="t2-result">
      <section className="rounded-2xl border border-foreground/15 p-4" aria-live="polite">
        <h3 className="text-base font-extrabold">{t("النتيجة", "Result")}</h3>
        {r.state === "none" && <p className="mt-1 text-sm">{t("قيّم عاملًا واحدًا على الأقل لترى النتيجة.", "Rate at least one factor to see a result.")}</p>}
        {r.state !== "none" && <p className="mt-1 text-sm">{t("قيّمت", "Rated")} <bdi dir="ltr">{r.rated}</bdi> {t("من", "of")} <bdi dir="ltr">{FACTORS.length}</bdi>{r.average !== null && <>{t("، والمتوسط", ", average")} <bdi dir="ltr">{r.average}</bdi></>}.{r.state === "partial" && t(" العوامل غير المقيّمة لا تُحسب ضعيفة.", " Unrated factors are not counted as weak.")}</p>}
        {r.state !== "none" && r.envAverage !== null && r.personAverage !== null && <p className="mt-1 text-sm">{t("بيئة العمل", "Environment")} <bdi dir="ltr">{r.envAverage}</bdi> {t("مقابل الشخص", "vs the person")} <bdi dir="ltr">{r.personAverage}</bdi>{r.envAverage < r.personAverage ? t(". عند جيلبرت إصلاح البيئة أرخص وأسرع عادة، فيبدأ بها.", ". Gilbert's point: environment fixes are usually cheaper and faster, so start there.") : ""}</p>}
        {r.state !== "none" && r.weak.length === 0 && <p className="mt-2 text-sm">{t("لا عامل مقيَّم بدرجة 1 أو 2. لا يعني هذا أن السبب غير موجود: راجع الأدلة في ملاحظاتك، أو قيّم العوامل المتبقية.", "No rated factor is 1 or 2. That does not mean there is no cause: check the evidence in your notes, or rate the remaining factors.")}</p>}
        {r.weak.length > 0 && <><p className="mt-2 text-sm font-bold">{t("العوامل الضعيفة (1 أو 2) بترتيب جيلبرت:", "Weak factors (1 or 2) in Gilbert's order:")}</p><ol className="mt-1 list-decimal space-y-2 ps-6 text-sm">{r.weak.map((x) => <li key={x.id}><span className="font-bold">{fname(x)}</span> (<bdi dir="ltr">{f.ratings[x.id]}</bdi>): {ar ? x.actAr : x.actEn}</li>)}</ol></>}
      </section>
      {bemNext(r.weak).length > 0 && (<section className="rounded-2xl border border-foreground/15 p-4 print:hidden" data-testid="bem-next"><h3 className="text-base font-extrabold">{t("الخطوة التالية", "Next step")}</h3>
        <ul className="mt-2 space-y-2 text-sm">{bemNext(r.weak).map((n) => (<li key={n.tool} className="flex flex-wrap items-center justify-between gap-2"><span className="max-w-xl text-foreground/75">{ar ? n.ar : n.en}</span><a target="_blank" rel="noopener" className="rounded-full border border-foreground/20 px-3 py-1 text-xs font-bold hover:bg-foreground/5" href={toolPath(n.tool)}>{(() => { const d = TOOL_DEFS.find((x) => x.id === n.tool); return d ? (ar ? d.ar : d.en) : n.tool; })()}</a></li>))}</ul>
        <p className="mt-2 text-xs text-foreground/60">{t("اقتراحات منا. تُفتح الأداة في تبويب جديد فتبقى تقييماتك هنا، ولا تُنقل إليها تلقائيًا.", "These are our suggestions. The tool opens in a new tab so your ratings stay here; they are not passed to it.")}</p></section>)}
      <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
      {brand.company ? <p className="text-xs text-foreground/60 print:hidden">{t("يحمل التصدير اسم منشأتك وشعارها المحفوظين في صفحة القوالب.", "Exports carry the company name and logo saved on the templates page.")}</p> : null}
      <p className="text-xs text-foreground/70">{t("العوامل الستة وترتيبها من نموذج هندسة السلوك لتوماس جيلبرت (1978)، كما تلخّصه صفحة جامعة بويزي ستيت «Evidence for Behavior Engineering Model»؛ لم نقرأ الكتاب نفسه. الأسئلة ومقياس 1 إلى 5 وأوصاف الدرجات وحدّ «ضعيف» والإجراءات المبدئية من وضعنا. التقييم حكمك أنت، وليس تشخيصًا نهائيًا. تُحفظ مدخلاتك على هذا الجهاز وفي هذا المتصفح فقط وليست في حساب.", "The six factors and their order come from Thomas Gilbert's Behavior Engineering Model (1978), as summarized on the Boise State page \"Evidence for Behavior Engineering Model\"; we did not read the book itself. The questions, the 1 to 5 scale, the rating anchors, the weak line and the starter actions are ours. The ratings are your judgment, not a final diagnosis. Your entries are kept on this device in this browser only, not in an account.")}</p>
      </div>
      </TwoStepGrid>
    </div>
  );
}
