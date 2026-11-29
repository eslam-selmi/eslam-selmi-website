import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { parseNum } from "@/lib/toolkit/kpi";
import { planSchedule } from "@/lib/toolkit/schedule";

/** Tool 25. Runs in the browser; nothing is saved or sent. Break length is typed by the user, no standard is applied. */
export default function ProgramSchedule() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const [v, setV] = useState({ contentHours: "", hoursPerDay: "", sessionMinutes: "", breakMinutes: "" });
  const n = (k: keyof typeof v) => parseNum(v[k]);
  const res = useMemo(() => {
    const [c, h, s, b] = [n("contentHours"), n("hoursPerDay"), n("sessionMinutes"), n("breakMinutes")];
    if (c === null || h === null || s === null) return null;
    return planSchedule({ contentHours: c, hoursPerDay: h, sessionMinutes: s, breakMinutes: b ?? 0 });
  }, [v]);
  const F = ({ k, a, e, hint }: { k: keyof typeof v; a: string; e: string; hint?: string }) => (
    <label className="block space-y-1 text-sm font-semibold">{t(a, e)}<Input dir="ltr" inputMode="decimal" value={v[k]} onChange={(x) => setV((o) => ({ ...o, [k]: x.target.value }))} />{hint && <span className="block text-xs font-normal text-foreground/70">{hint}</span>}</label>
  );
  return (
    <div className="grid gap-6 lg:grid-cols-2" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-4">
        <F k="contentHours" a="ساعات المحتوى الكلية" e="Total content hours" />
        <F k="hoursPerDay" a="ساعات التدريب في اليوم" e="Training hours per day" />
        <F k="sessionMinutes" a="مدة الجلسة الواحدة (دقائق)" e="Length of one session (minutes)" />
        <F k="breakMinutes" a="مدة الاستراحة بين الجلسات (دقائق)" e="Break between sessions (minutes)" hint={t("اختياري. أنت تحددها.", "Optional. You decide it.")} />
        <button type="button" className="text-sm font-bold underline" onClick={() => setV({ contentHours: "12", hoursPerDay: "6", sessionMinutes: "90", breakMinutes: "15" })}>{t("جرّب مثالًا", "Try an example")}</button>
      </div>
      <div className="space-y-2 self-start rounded-2xl border border-foreground/15 p-5" aria-live="polite">
        <div className="text-xs font-bold text-foreground/70">{t("النتيجة", "Result")}</div>
        {!res ? <p className="text-sm">{t("أدخل الأرقام لتظهر الخطة.", "Enter the numbers to see the plan.")}</p> : (
          <>
            <div className="text-5xl font-extrabold" dir="ltr">{res.days} <span className="text-lg font-bold">{t("يوم", res.days === 1 ? "day" : "days")}</span></div>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <dt>{t("عدد الجلسات", "Sessions")}</dt><dd className="font-bold" dir="ltr">{res.sessions}</dd>
              <dt>{t("جلسات في اليوم (حد أقصى)", "Sessions per day (max)")}</dt><dd className="font-bold" dir="ltr">{res.sessionsPerDay}</dd>
              <dt>{t("استراحات في اليوم (دقيقة)", "Break minutes per day")}</dt><dd className="font-bold" dir="ltr">{res.breakMinutesPerDay}</dd>
              <dt>{t("الساعات مع الاستراحات", "Hours with breaks")}</dt><dd className="font-bold" dir="ltr">{res.totalHoursWithBreaks}</dd>
            </dl>
            <p className="text-xs text-foreground/70">{t("الجلسات تملأ كل يوم حتى عدد ساعاته. الاستراحة تُحسب بين الجلسات في اليوم الواحد.", "Sessions fill each day up to the hours per day. Breaks count between sessions on the same day.")}</p>
          </>
        )}
        <p className="text-xs text-foreground/70">{t("حساب بسيط من أرقامك. لا يوجد معيار جاهز للاستراحات. ما تكتبه لا يُحفظ ولا يُرسل.", "Simple arithmetic on your numbers. No standard break rule is applied. Nothing you type is saved or sent.")}</p>
      </div>
    </div>
  );
}
