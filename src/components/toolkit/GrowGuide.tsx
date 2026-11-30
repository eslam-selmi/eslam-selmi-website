import { useState } from "react";
import { usePersisted } from "./usePersisted";
import { FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { GROW_SAMPLE, GROW_SAMPLE_AR, STAGES, answeredCount, noteKey, type Notes } from "@/lib/toolkit/grow";
import ProvBanner from "./ProvBanner";

/** Tool 28. GROW session guide: the questions for each stage with a notes box under each. Notes live only while the page is open. */
export default function GrowGuide() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample"; const [notes, setNotes] = usePersisted<Notes>("toolkit.t28.v1", () => ({}), (v): v is Notes => !!v && typeof v === "object" && !Array.isArray(v) && Object.values(v as object).every((x) => typeof x === "string"), prov !== null); const [busy, setBusy] = useState(false);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const r = answeredCount(notes); const title = t("دليل جلسة GROW", "GROW session guide") + (sample ? t(" (ملاحظات تجريبية)", " (sample notes)") : adaptedMark);
  const rows = () => STAGES.flatMap((s) => s.q.map((q, i) => [ar ? s.ar : s.en, ar ? q.ar : q.en, notes[noteKey(s.id, i)] ?? ""])).filter((x) => x[2].trim());
  const head = [t("المرحلة", "Stage"), t("السؤال", "Question"), t("الملاحظة", "Note")];
  const xlsx = async () => { setBusy(true); try { const { buildWorkbook } = await import("@/lib/toolkit/export/office"); const buf = await buildWorkbook({ company: "" }, [{ name: "GROW", rtl: ar, title, header: head, rows: rows(), widths: [16, 50, 50] }]); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "grow-session.xlsx"; a.click(); } finally { setBusy(false); } };
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <p className="text-sm text-foreground/80 print:hidden">{t("تمشي مع الشخص عبر أربع مراحل. اسأل، واستمع، واكتب ما يقوله تحت كل سؤال. لا حاجة لطرح كل الأسئلة.", "Walk the person through four stages. Ask, listen, and note what they say under each question. You do not need to ask every question.")}</p>
      <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" variant="outline" size="sm" onClick={() => { setNotes(ar ? GROW_SAMPLE_AR : GROW_SAMPLE); setProv("sample"); }}>{t("جرّب مثالًا", "Try an example")}</Button><Button type="button" variant="ghost" size="sm" onClick={() => { setProv(null); setNotes({}); }}>{t("مسح", "Clear")}</Button></div>
      <h2 className="hidden text-xl font-extrabold print:block">{title}</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {STAGES.map((s) => (
          <section key={s.id} className="rounded-2xl border border-foreground/15 p-4" style={{ breakInside: "avoid" }}>
            <h3 className="mb-2 flex items-center gap-2 text-base font-extrabold"><span className="grid size-7 place-items-center rounded-full bg-accent text-sm text-accent-foreground" dir="ltr">{s.letter}</span>{ar ? s.ar : s.en}</h3>
            <div className="space-y-3">{s.q.map((q, i) => (
              <label key={i} className="block text-sm font-semibold">{ar ? q.ar : q.en}
                <textarea className="mt-1 min-h-[3.5rem] w-full rounded-md border border-input bg-background p-2 text-sm font-normal" value={notes[noteKey(s.id, i)] ?? ""} onChange={(e) => { if (prov) setProv("adapted"); setNotes({ ...notes, [noteKey(s.id, i)]: e.target.value }); }} />
              </label>))}</div>
          </section>))}
      </div>
      <div className="flex flex-wrap items-center gap-3 print:hidden" aria-live="polite"><span className="text-sm">{t("أسئلة عليها ملاحظات", "Questions with notes")}: <bdi dir="ltr">{r.answered} / {r.total}</bdi></span><Button type="button" size="sm" disabled={busy || r.answered === 0} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
      <p className="text-xs text-foreground/70">{t("الأسئلة مأخوذة من صفحة جامعة وارويك «GROW model example questions»، وهي مقتبسة من كتاب جون ويتمور «Coaching for Performance» (1992). الترجمة العربية منا ولم يراجعها مدرب. الملاحظات تُحفظ على هذا الجهاز وفي هذا المتصفح فقط وليست في حساب، فاطبعها أو صدّرها لتحتفظ بنسخة. الأمثلة تجريبية.", "The questions come from the University of Warwick page \"GROW model example questions\", which is adapted from John Whitmore's Coaching for Performance (1992). The Arabic is our own translation and has not been reviewed by a coach. Notes are kept on this device in this browser only, not in an account, so print or export them to keep a copy. Examples are sample data.")}</p>
    </div>
  );
}
