import { useMemo, useState } from "react";
import TwoStepGrid from "./TwoStepGrid";
import { FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { parseNum } from "@/lib/toolkit/kpi";
import { buildDays, fmtClock, planSchedule } from "@/lib/toolkit/schedule";

/** Tool 25. Runs in the browser; nothing is saved or sent. Break length is typed by the user, no standard is applied. */
export default function ProgramSchedule() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const [v, setV] = useState({ contentHours: "", hoursPerDay: "", sessionMinutes: "", breakMinutes: "", start: "09:00" });
  const n = (k: keyof typeof v) => parseNum(v[k]);
  const res = useMemo(() => {
    const [c, h, s, b] = [n("contentHours"), n("hoursPerDay"), n("sessionMinutes"), n("breakMinutes")];
    if (c === null || h === null || s === null) return null;
    return planSchedule({ contentHours: c, hoursPerDay: h, sessionMinutes: s, breakMinutes: b ?? 0 });
  }, [v]);
  const input = useMemo(() => ({ contentHours: n("contentHours") ?? NaN, hoursPerDay: n("hoursPerDay") ?? NaN, sessionMinutes: n("sessionMinutes") ?? NaN, breakMinutes: n("breakMinutes") ?? 0 }), [v]);
  const startMin = (() => { const m = /^(\d{1,2}):(\d{2})$/.exec(v.start); return m ? Number(m[1]) * 60 + Number(m[2]) : 540; })();
  const days = useMemo(() => (res ? buildDays(input, startMin) : null), [res, input, startMin]);
  const [busy, setBusy] = useState(false);
  const EXV = { contentHours: "12", hoursPerDay: "6", sessionMinutes: "90", breakMinutes: "15", start: "09:00" };
  const xlsx = async () => {
    if (!res || !days) return;
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const rows = days.flatMap((d, di) => d.map((x) => [t(`اليوم ${di + 1}`, `Day ${di + 1}`), x.n, fmtClock(x.startMin), fmtClock(x.endMin), Math.round((x.endMin - x.startMin) * 10) / 10]));
      const sum = [
        [t("عدد الأيام", "Days"), res.days, "", "", ""], [t("عدد الجلسات", "Sessions"), res.sessions, "", "", ""],
        [t("إجمالي دقائق الجلسات", "Total session minutes"), "", "", "", { formula: `SUM(E4:E${3 + rows.length})` }],
        [t("استراحة بين الجلسات (دقيقة)", "Break between sessions (minutes)"), input.breakMinutes, "", "", ""],
        [t("طول أطول يوم من البداية للنهاية (دقيقة، مع الاستراحات)", "Longest day, start to end (minutes, with breaks)"), "", "", "", dayLen],
      ];
      const sample = JSON.stringify(v) === JSON.stringify(EXV);
      const buf = await buildWorkbook({ company: "" }, [{ name: t("الجدول", "Timetable"), rtl: ar, title: t("الجدول اليومي للبرنامج", "Program timetable") + (sample ? t(" (مثال تجريبي)", " (sample data)") : ""), header: [t("اليوم", "Day"), t("الجلسة", "Session"), t("البداية", "Start"), t("النهاية", "End"), t("الدقائق", "Minutes")], rows: [...rows, ...sum], widths: [16, 12, 14, 14, 14] }]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "program-timetable.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  const dayLen = days && days[0] ? days[0][days[0].length - 1].endMin - startMin : 0;
  const fmtLen = (m: number) => { const h = Math.floor(m / 60), mm = Math.round(m % 60); return ar ? `${h} ساعة${mm ? ` و${mm} دقيقة` : ""}` : `${h} h${mm ? ` ${mm} min` : ""}`; };
  const F = ({ k, a, e, hint }: { k: keyof typeof v; a: string; e: string; hint?: string }) => (
    <label className="block space-y-1 text-sm font-semibold">{t(a, e)}<Input dir="ltr" inputMode="decimal" value={v[k]} onChange={(x) => setV((o) => ({ ...o, [k]: x.target.value }))} />{hint && <span className="block text-xs font-normal text-foreground/70">{hint}</span>}</label>
  );
  return (
    <TwoStepGrid className="" dir={ar ? "rtl" : "ltr"}>
      <div className="space-y-4">
        <F k="contentHours" a="ساعات المحتوى الكلية" e="Total content hours" />
        <F k="hoursPerDay" a="ساعات الجلسات في اليوم (بدون الاستراحات)" e="Session hours per day (breaks not included)" hint={t("الاستراحات تُضاف فوقها، فيطول اليوم عن هذا الرقم.", "Breaks are added on top, so the day runs longer than this number.")} />
        <label className="block space-y-1 text-sm font-semibold">{t("وقت بداية اليوم", "Day start time")}<Input dir="ltr" type="time" value={v.start} onChange={(x) => setV((o) => ({ ...o, start: x.target.value }))} /></label>
        <F k="sessionMinutes" a="مدة الجلسة الواحدة (دقائق)" e="Length of one session (minutes)" />
        <F k="breakMinutes" a="مدة الاستراحة بين الجلسات (دقائق)" e="Break between sessions (minutes)" hint={t("اختياري. أنت تحددها.", "Optional. You decide it.")} />
        <button type="button" className="text-sm font-bold underline" onClick={() => setV(EXV)}>{t("جرّب مثالًا", "Try an example")}</button>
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
            {res.sessionLongerThanDay && <p className="text-sm text-amber-700 dark:text-amber-300">{t("الجلسة الواحدة أطول من ساعات اليوم. سأضع جلسة واحدة في اليوم.", "One session is longer than the day. The plan puts one session per day.")}</p>}
            {res.lastSessionMinutes < input.sessionMinutes - 0.05 && <p className="text-xs">{t(`الجلسة الأخيرة أقصر: ${res.lastSessionMinutes} دقيقة.`, `The last session is shorter: ${res.lastSessionMinutes} minutes.`)}</p>}
            {days && days[0] && <p className="text-sm font-semibold">{t(`اليوم الأول يمتد من ${fmtClock(startMin)} إلى ${fmtClock(days[0][days[0].length - 1].endMin)}: ${fmtLen(dayLen)} من البداية للنهاية، منها ${fmtLen(days[0].reduce((a, x) => a + (x.endMin - x.startMin), 0))} جلسات والباقي استراحات. ساعات اليوم التي أدخلتها هي ساعات جلسات فقط.`, `Day 1 runs ${fmtClock(startMin)} to ${fmtClock(days[0][days[0].length - 1].endMin)}: ${fmtLen(dayLen)} start to end, of which ${fmtLen(days[0].reduce((a, x) => a + (x.endMin - x.startMin), 0))} is sessions and the rest is breaks. The day hours you entered count session time only.`)}</p>}
            {days && (
              <div className="mt-2 space-y-2" aria-label={t("الجدول اليومي", "Day-by-day timetable")}>
                {days.map((d, di) => (
                  <div key={di} className="rounded-lg bg-foreground/5 p-2 text-sm"><div className="font-bold">{t(`اليوم ${di + 1}`, `Day ${di + 1}`)}</div>
                    <ol className="mt-1 space-y-0.5">{d.map((s) => <li key={s.n} className="flex gap-2"><span>{t("جلسة", "Session")} {s.n}:</span><bdi dir="ltr" className="tabular-nums">{fmtClock(s.startMin)} - {fmtClock(s.endMin)}</bdi></li>)}</ol></div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-2 print:hidden"><Button type="button" size="sm" disabled={busy} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button><Button type="button" size="sm" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button></div>
            <p className="text-xs text-foreground/70">{t("الجلسات تملأ كل يوم حتى عدد ساعاته. الاستراحة تُحسب بين الجلسات في اليوم الواحد.", "Sessions fill each day up to the hours per day. Breaks count between sessions on the same day.")}</p>
          </>
        )}
        <p className="text-xs text-foreground/70">{t("حساب بسيط من أرقامك. لا يوجد معيار جاهز للاستراحات. ما تكتبه لا يُحفظ ولا يُرسل.", "Simple arithmetic on your numbers. No standard break rule is applied. Nothing you type is saved or sent.")}</p>
      </div>
    </TwoStepGrid>
  );
}
