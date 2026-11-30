import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, RotateCcw, FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { check, blankComp, vagueIndicator, MAX_COMPS, type Profile } from "@/lib/toolkit/roleProfile";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";
import ProvBanner from "./ProvBanner";
import TwoStepGrid from "./TwoStepGrid";

const KEY = "toolkit.t4.v1";
const blank = (): Profile => ({ role: "", levels: 5, comps: [blankComp(), blankComp()] });
const SAMPLE: { ar: Profile; en: Profile } = {
  ar: { role: "منسق تدريب (مثال)", levels: 4, comps: [
    { name: "التخطيط والتنظيم", def: "ترتيب العمل والموارد والوقت لتحقيق هدف محدد.", req: "3", ind: ["ينجز مهامه وفق خطة مكتوبة ويحدد أولوياتها.", "يعدّل خطته عند تغير الظروف ويضع بدائل للمخاطر المتوقعة.", "يخطط لعمل فريق ويوزع المهام ويتابع تقدمه.", "يضع خطة سنوية لبرامج التدريب ويربطها بالموارد والأهداف العامة.", ""] },
    { name: "التواصل", def: "نقل المعلومات والاستماع بوضوح واحترام.", req: "2", ind: ["يرسل رسائل واضحة ويطلب المساعدة عند الحاجة.", "يعرض فكرته بوضوح أمام مجموعة صغيرة ويستمع للملاحظات.", "يدير اجتماعًا مع جهات متعددة ويصل إلى اتفاق.", "يمثل الإدارة أمام الجهات الخارجية ويدرّب غيره على التواصل.", ""] }] },
  en: { role: "Training coordinator (sample)", levels: 4, comps: [
    { name: "Planning and organizing", def: "Arranging work, resources and time to reach a set goal.", req: "3", ind: ["Completes own tasks against a written plan and sets their priorities.", "Adjusts the plan when conditions change and prepares for expected risks.", "Plans work for a team, assigns tasks and follows progress.", "Sets the yearly plan for training programs and ties it to resources and wider goals.", ""] },
    { name: "Communication", def: "Passing on information and listening clearly and respectfully.", req: "2", ind: ["Sends clear messages and asks for help when needed.", "Presents an idea clearly to a small group and takes feedback.", "Runs a meeting with several parties and reaches agreement.", "Represents the department to outside bodies and coaches others in communication.", ""] }] },
};
const valid = (v: unknown): v is Profile => !!v && typeof v === "object" && typeof (v as Profile).role === "string" && ((v as Profile).levels === 4 || (v as Profile).levels === 5) && Array.isArray((v as Profile).comps) && (v as Profile).comps.every((c) => c && typeof c.name === "string" && typeof c.def === "string" && typeof c.req === "string" && Array.isArray(c.ind) && c.ind.length === 5 && c.ind.every((x) => typeof x === "string"));

/** Tool 4. Device-only persistence. Four levels and their generic meaning follow the GIZ manual; the indicators are the user's own text. */
export default function RoleProfile() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample";
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const [p, setP, clear] = usePersisted<Profile>(KEY, blank, valid, prov !== null);
  const [busy, setBusy] = useState(false);
  const [brand, setBrand] = useState<{ company: string; logoDataUrl?: string }>({ company: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem("tpl-brand-v1") || "{}"); setBrand({ company: typeof b.company === "string" ? b.company : "", logoDataUrl: typeof b.logo === "string" ? b.logo : undefined }); } catch { /* ignore */ } }, []);
  const res = useMemo(() => check(p), [p]);
  const LVALL = [t("أساسي", "Basic"), t("متوسط", "Intermediate"), t("متقدم", "Advanced"), t("خبير", "Expert"), t("ريادي (من وضعنا)", "Leading (ours)")]; const LV = LVALL.slice(0, p.levels); const NL = p.levels;
  const HINT = [t("يحتاج مساعدة غالبًا ويفهم المصطلحات الأساسية", "Usually needs help; knows the basic terms"), t("ينجز باستقلال ويحتاج خبيرًا أحيانًا", "Works on their own; occasionally needs an expert"), t("ينجز دون مساعدة ويدرّب غيره", "Works without help and coaches others"), t("مرجع في المجال ويرشد غيره", "A recognised expert who guides others"), t("يضع المعايير للمنشأة ويقود تطوير غيره من الخبراء", "Sets the standard for the organization and develops other experts")];
  const edit = (f: (x: Profile) => Profile) => { if (prov) setProv("adapted"); setP(f); };
  const setC = (i: number, patch: Partial<Profile["comps"][0]>) => edit((x) => ({ ...x, comps: x.comps.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));
  const setInd = (i: number, k: number, v: string) => edit((x) => ({ ...x, comps: x.comps.map((c, j) => (j === i ? { ...c, ind: c.ind.map((y, m) => (m === k ? v : y)) as typeof c.ind } : c)) }));
  const used = p.comps.filter((c) => c.name.trim());
  const touched = used.length > 0;
  const title = (p.role.trim() ? p.role.trim() + ": " : "") + t("ملف الكفاءات", "Competency profile");
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const buf = await buildWorkbook(brand, [{ name: t("الملف", "Profile"), rtl: ar, title: title + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark), header: [t("الكفاءة", "Competency"), t("التعريف", "Definition"), t("المستوى المطلوب", "Required level"), ...LV], rows: used.map((c) => [c.name, c.def, /^[1-4]$/.test(c.req.trim()) ? Number(c.req) : "", ...c.ind]), widths: [24, 36, 12, 38, 38, 38, 38] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "role-competency-profile.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  const done = res.used > 0 && res.complete === res.used;
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <TwoStepGrid className="print:block" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("اكتب اسم الوظيفة، ثم كل كفاءة بتعريفها، واكتب سلوكًا يمكن ملاحظته لكل مستوى، واختر المستوى المطلوب للوظيفة.", "Enter the role, then each competency with its definition. Write an observable behavior for each level and pick the level the role needs.")}</p>
        <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("بياناتك تُحفظ في هذا المتصفح وهذا الجهاز فقط، ولا تُرسل ولا تظهر على جهاز آخر. إن مسحت بيانات المتصفح تضيع.", "Your data is saved in this browser on this device only. It is not sent anywhere and does not appear on another device. Clearing browser data removes it.")}</p>
        <div className="flex flex-wrap items-end gap-4"><label className="block max-w-md flex-1 text-sm font-semibold">{t("الوظيفة", "Role")}<Input value={p.role} onChange={(e) => edit((x) => ({ ...x, role: e.target.value }))} /></label>
          <label className="text-sm font-semibold">{t("عدد المستويات", "Number of levels")}<select className="mt-1 block h-10 rounded-md border border-input bg-background px-3 text-sm" value={p.levels} onChange={(e) => edit((x) => ({ ...x, levels: e.target.value === "4" ? 4 : 5 }))}><option value="5">5</option><option value="4">4</option></select></label></div>
        {p.comps.map((c, i) => (
          <section key={i} className="space-y-3 rounded-2xl border border-foreground/15 p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_120px_auto]">
              <label className="text-xs font-semibold">{t("الكفاءة", "Competency")}<Input value={c.name} onChange={(e) => setC(i, { name: e.target.value })} /></label>
              <label className="text-xs font-semibold">{t("تعريفها", "Definition")}<Input value={c.def} onChange={(e) => setC(i, { def: e.target.value })} /></label>
              <label className="text-xs font-semibold">{t(`المطلوب (1 إلى ${NL})`, `Required (1 to ${NL})`)}<Input dir="ltr" inputMode="numeric" maxLength={1} value={c.req} onChange={(e) => setC(i, { req: e.target.value })} /></label>
              <Button type="button" variant="ghost" size="icon" className="self-end" aria-label={t("حذف الكفاءة", "Remove competency")} onClick={() => edit((x) => ({ ...x, comps: x.comps.length > 1 ? x.comps.filter((_, j) => j !== i) : x.comps }))}><Trash2 className="size-4" /></Button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {LV.map((l, k) => (<label key={k} className="text-xs font-semibold">{k + 1}. {l}<span className="block font-normal text-foreground/60">{HINT[k]}</span><Textarea rows={3} value={c.ind[k]} onChange={(e) => setInd(i, k, e.target.value)} />{vagueIndicator(c.ind[k]) && <span className="block font-normal text-amber-600">{t("يبدأ بفعل لا يُرى (يعرف أو يفهم). اكتب ما يفعله الشخص فيُلاحظ: يشرح، يطبّق، يعدّ، يعرض.", "Starts with an inner-state verb (knows, understands). Write what the person does so it can be seen: explains, applies, prepares, presents.")}</span>}</label>))}
            </div>
          </section>))}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={p.comps.length >= MAX_COMPS} onClick={() => edit((x) => ({ ...x, comps: [...x.comps, blankComp()] }))}><Plus className="size-4" />{t("كفاءة", "Competency")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => { setP(ar ? SAMPLE.ar : SAMPLE.en); setProv("sample"); }}>{t("جرّب مثالًا (لا يحفظ)", "Try an example (not saved)")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => { clear(); setProv(null); }}><RotateCcw className="size-4" />{t("مسح كل بياناتي", "Clear all my data")}</Button>
        </div>
      </div>
      <div className="space-y-4 print:hidden" data-testid="t4-result">
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" disabled={busy || !touched} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" disabled={!touched} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>
        <div className="space-y-2 rounded-2xl border border-foreground/15 p-5" aria-live="polite">
          <div className="text-xs font-bold text-foreground/70">{t("فحص الاكتمال", "Completeness check")}</div>
          {!touched ? <p className="text-sm">{t("اكتب كفاءة لتبدأ.", "Enter a competency to start.")}</p> : (<>
            <p className="text-sm font-bold">{done ? t("كل الكفاءات مكتملة.", "Every competency is complete.") : t(`مكتملة: ${res.complete} من ${res.used}`, `Complete: ${res.complete} of ${res.used}`)}</p>
            <ul className="space-y-1 text-sm">{res.rows.map((r) => (<li key={r.name}>{r.name}: {r.missingLevels.length === 0 && r.duplicateLevels.length === 0 && r.reqOk ? t("مكتملة", "complete") : [r.missingLevels.length ? t(`ينقصها سلوك للمستوى ${r.missingLevels.join("، ")}`, `missing behavior for level ${r.missingLevels.join(", ")}`) : "", r.duplicateLevels.length ? t(`النص نفسه مكرر في المستويات ${r.duplicateLevels.join("، ")}`, `same text repeated in levels ${r.duplicateLevels.join(", ")}`) : "", r.reqOk ? "" : t("لم يُحدد المستوى المطلوب", "required level not set")].filter(Boolean).join(t("؛ ", "; "))}</li>))}</ul>
          </>)}
          <p className="text-xs text-foreground/70">{t("المستويات الأربعة الأولى (أساسي، متوسط، متقدم، خبير) ومعناها العام من دليل GIZ لمصفوفة الكفاءات. المستوى الخامس «ريادي» إضافة منّا لا يرد في الدليل، ويمكنك اختيار أربعة مستويات فقط. صياغة التلميحات إعادة صياغة منّا. فحص الاكتمال وعدم التكرار وتنبيه الأفعال غير القابلة للملاحظة طريقتنا. السلوكيات من كتابتك.", "The first four levels (basic, intermediate, advanced, expert) and their general meaning come from the GIZ competency matrix manual. The fifth level, Leading, is our addition and is not in the manual; you can choose four levels only. The hint wording is our own paraphrase. The completeness and repetition check and the inner-state verb hint are our method. The behaviors are what you write.")}</p>
        </div>
        {brand.company ? <p className="text-xs text-foreground/60">{t("يحمل التصدير اسم منشأتك وشعارها المحفوظين في صفحة القوالب.", "Exports carry the company name and logo saved on the templates page.")}</p> : null}
      </div>
      </TwoStepGrid>
      <PrintSheet title={title} head={[t("الكفاءة", "Competency"), t("المطلوب", "Required"), ...LV]} rows={used.map((c) => [c.name, c.req || "-", ...c.ind])} sample={sample} adapted={prov === "adapted"} brand={brand} extra={used.filter((c) => c.def.trim()).map((c) => `${c.name}: ${c.def}`)} />
    </div>
  );
}
