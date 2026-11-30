import { useState } from "react";
import { FileSpreadsheet, Printer } from "lucide-react";
import { usePersisted } from "./usePersisted";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { AUTHORITY, DELEGATE_SAMPLE, ITEMS, STEPS, summarize, type Ans, type Authority } from "@/lib/toolkit/delegate";
import ProvBanner from "./ProvBanner";

type St = { task: string; person: string; authority: Authority; ans: Record<string, Ans> };
const empty = (): St => ({ task: "", person: "", authority: "", ans: {} });
const ok = (v: unknown): v is St => !!v && typeof v === "object" && typeof (v as St).task === "string" && typeof (v as St).person === "string" && ["", "decide", "notify", "recommend"].includes((v as St).authority) && !!(v as St).ans && typeof (v as St).ans === "object" && Object.values((v as St).ans).every((x) => ["", "yes", "no", "unsure"].includes(x as string));
/** Tool 35. Sixteen checks across the five delegation steps, for one task and one person. Lists what is still open with a short line each. No score or verdict. Kept on this device only. */
export default function DelegationCheck() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [st, setSt, , restored] = usePersisted<St>("toolkit.t35.v1", empty, ok, prov !== null); const [busy, setBusy] = useState(false);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const s = summarize(st.ans); const title = t("جاهزية المدير للتفويض", "Delegation readiness") + (sample ? t(" (مثال تجريبي)", " (sample)") : adaptedMark);
  const L: Record<Ans, string> = { "": "", yes: t("نعم", "Yes"), no: t("لا", "No"), unsure: t("غير متأكد", "Not sure") };
  const stepName = (id: string) => { const x = STEPS.find((y) => y.id === id)!; return ar ? x.ar : x.en; };
  const set = (id: string, v: Ans) => { if (prov) setProv("adapted"); setSt((x) => ({ ...x, ans: { ...x.ans, [id]: x.ans[id] === v ? "" : v } })); };
  const authName = AUTHORITY.find((a) => a.id === st.authority);
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const rows = ITEMS.map((i) => [stepName(i.step), ar ? i.ar : i.en, L[st.ans[i.id] || ""] || t("لم يُجب", "Not answered"), st.ans[i.id] === "no" || st.ans[i.id] === "unsure" ? (ar ? i.advAr : i.advEn) : ""]); rows.push([stepName("talk"), t("مستوى الصلاحية المتفق عليه", "Agreed level of authority"), authName ? (ar ? authName.ar : authName.en) : t("لم يُحدد", "Not chosen"), ""]); const buf = await buildWorkbook({ company: "" }, [{ name: "Delegation", rtl: ar, title: `${title}: ${st.task}${st.person ? " - " + st.person : ""}`, header: [t("الخطوة", "Step"), t("البند", "Check"), t("الإجابة", "Answer"), t("ما يُفعل", "What to do")], rows, widths: [16, 64, 16, 56] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "delegation-check.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <p className="text-sm text-foreground/80 print:hidden">{t("قبل أن تفوّض مهمة لشخص، أجب عن ستة عشر بندًا في خمس خطوات. ترى ما يزال مفتوحًا مع سطر عمل لكل بند. لا توجد درجة ولا حكم نهائي.", "Before you hand a task to someone, answer sixteen checks in five steps. You see what is still open, with one line of action each. There is no score and no final verdict.")}</p>
      <div className="grid gap-3 sm:grid-cols-2 print:hidden">
        <label className="block text-sm font-bold">{t("ما المهمة؟", "What is the task?")}<Input className="mt-1" value={st.task} onChange={(e) => { if (prov) setProv("adapted"); setSt((x) => ({ ...x, task: e.target.value })); }} /></label>
        <label className="block text-sm font-bold">{t("لمن؟", "To whom?")}<Input className="mt-1" value={st.person} onChange={(e) => { if (prov) setProv("adapted"); setSt((x) => ({ ...x, person: e.target.value })); }} /></label>
      </div>
      <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" variant="outline" size="sm" onClick={() => { setProv("sample"); setSt({ task: t("إعداد تقرير المبيعات الشهري (مثال)", "Prepare the monthly sales report (sample)"), person: t("موظف المبيعات (مثال)", "Sales officer (sample)"), authority: "notify", ans: DELEGATE_SAMPLE }); }}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => { setProv(null); setSt(empty()); }}>{t("مسح", "Clear")}</Button>{restored && !sample && <span className="self-center text-xs text-foreground/70">{t("استُعيدت بياناتك المحفوظة على هذا الجهاز.", "Restored from this device.")}</span>}</div>
      <h2 className="text-xl font-extrabold">{title}{(st.task || st.person) && <span className="text-base font-normal"> - {st.task}{st.person ? ` - ${st.person}` : ""}</span>}</h2>
      <div className="grid gap-4 lg:grid-cols-2">{STEPS.map((p) => (
        <section key={p.id} className="rounded-2xl border border-foreground/15 p-4" style={{ breakInside: "avoid" }}>
          <h3 className="mb-2 text-base font-extrabold">{ar ? p.ar : p.en}</h3>
          <ul className="space-y-3">{ITEMS.filter((i) => i.step === p.id).map((i) => (
            <li key={i.id}><p className="text-sm">{ar ? i.ar : i.en}</p>
              <div className="mt-1 flex flex-wrap gap-1" role="radiogroup" aria-label={ar ? i.ar : i.en}>{(["yes", "no", "unsure"] as Ans[]).map((v) => <button key={v} type="button" role="radio" aria-checked={st.ans[i.id] === v} onClick={() => set(i.id, v)} className={`rounded-lg border px-3 py-1 text-sm font-bold ${st.ans[i.id] === v ? "border-accent bg-accent text-accent-foreground" : "border-foreground/20"}`}>{L[v]}</button>)}</div></li>))}</ul>
          {p.id === "talk" && <div className="mt-3 border-t border-foreground/10 pt-3"><p className="text-sm font-bold">{t("مستوى الصلاحية المتفق عليه", "Agreed level of authority")}</p><div className="mt-1 space-y-1" role="radiogroup" aria-label={t("مستوى الصلاحية", "Level of authority")}>{AUTHORITY.map((a) => <label key={a.id} className="flex items-start gap-2 text-sm"><input type="radio" name="auth" checked={st.authority === a.id} onChange={() => { if (prov) setProv("adapted"); setSt((x) => ({ ...x, authority: a.id })); }} className="mt-1" />{ar ? a.ar : a.en}</label>)}</div></div>}
        </section>))}</div>
      <section className="rounded-2xl border border-foreground/15 p-4" aria-live="polite">
        <h3 className="text-base font-extrabold">{t("ما يزال مفتوحًا", "Still open")}</h3>
        <p className="mt-1 text-sm">{t("أجبت عن", "Answered")} <bdi dir="ltr">{s.answered}</bdi> {t("من", "of")} <bdi dir="ltr">{ITEMS.length}</bdi>: {t("نعم", "yes")} <bdi dir="ltr">{s.yes}</bdi>، {t("لا", "no")} <bdi dir="ltr">{s.no}</bdi>، {t("غير متأكد", "not sure")} <bdi dir="ltr">{s.unsure}</bdi>.</p>
        {authName && <p className="mt-1 text-sm">{t("الصلاحية", "Authority")}: {ar ? authName.ar : authName.en}.</p>}
        {s.answered === 0 && <p className="mt-1 text-sm">{t("ابدأ بالإجابة لترى ما يحتاج معالجة.", "Start answering to see what needs work.")}</p>}
        {s.open.length > 0 && <ol className="mt-2 list-decimal space-y-2 ps-6 text-sm">{s.open.map((i) => <li key={i.id}><span className="font-bold">{stepName(i.step)}</span> ({L[st.ans[i.id] || ""]}): {ar ? i.advAr : i.advEn}</li>)}</ol>}
        {s.answered > 0 && s.open.length === 0 && <p className="mt-2 text-sm">{t("لا بنود مفتوحة بين ما أجبت عنه.", "Nothing open among the items you answered.")}</p>}
      </section>
      <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
      <p className="text-xs text-foreground/70">{t("الخطوات الخمس وقائمة ما يُتجنب تفويضه وأسئلة اختيار الشخص والتوقيت ومستويات الصلاحية الثلاثة مأخوذة من صفحة «Delegation» لمكتب الموارد البشرية بجامعة مينيسوتا، وقد قرأناها كاملة. صياغة البنود وإجابات نعم/لا/غير متأكد وسطور العمل القصيرة من وضعنا. لا توجد درجة ولا حكم، والقرار لك. العربية منا ولم يراجعها مختص. تُحفظ مدخلاتك على هذا الجهاز وفي هذا المتصفح فقط وليست في حساب.", "The five steps, the list of what to avoid delegating, the questions on choosing the person and the timing, and the three levels of authority come from the University of Minnesota Office of Human Resources page \"Delegation\", which we read in full. The wording of the checks, the yes, no, not sure answers and the short action lines are ours. There is no score or verdict, and the decision is yours. The Arabic is ours and not reviewed by a specialist. Your entries are kept on this device in this browser only, not in an account.")}</p>
    </div>
  );
}
