import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, Clock, Folder, Lock, ShieldCheck, Unlock } from "lucide-react";

// PREVIEW ONLY: sample data, no database reads or writes. Remove or wire up after the owner approves the access model.
export const Route = createFileRoute("/resources-admin-preview")({
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }, { title: "معاينة إعدادات إتاحة المصادر" }] }),
  component: Page,
});

const FREE = [
  { id: "f1", cat: "كتب إلكترونية", name: "دليل المدرب لاجتياز اختبار الرخصة المهنية" },
  { id: "f2", cat: "كتب إلكترونية", name: "دليل الألعاب في التدريب" },
  { id: "f3", cat: "قوالب", name: "قالب خطة جلسة تدريبية" },
  { id: "f4", cat: "أطر عمل", name: "إطار تحليل الاحتياج التدريبي" },
];
const LOCKED = [
  { id: "l1", cat: "كتب إلكترونية", name: "دليل تصميم برنامج تدريبي" },
  { id: "l2", cat: "قوالب", name: "قالب تقييم أثر التدريب" },
];

function toLocal(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return { date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, time: `${p(d.getHours())}:${p(d.getMinutes())}` };
}
function fmt(d: Date) {
  return d.toLocaleString("ar-SA-u-nu-latn", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
}

function Page() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i); }, []);
  const [scope, setScope] = useState<"all" | "selected">("selected");
  const [picked, setPicked] = useState<string[]>(["f1", "f2"]);
  const [enabled, setEnabled] = useState(true);
  const init = useMemo(() => {
    const st = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("state") : null;
    const h = 3600e3;
    if (st === "scheduled") return [new Date(Date.now() + 26 * h), new Date(Date.now() + 74 * h)];
    return [new Date(Date.now() - 2 * h), new Date(Date.now() + 46 * h)];
  }, []);
  const [from, setFrom] = useState(toLocal(init[0]));
  const [to, setTo] = useState(toLocal(init[1]));
  useEffect(() => { if (new URLSearchParams(window.location.search).get("state") === "off") setEnabled(false); }, []);

  const f = new Date(`${from.date}T${from.time}`);
  const t = new Date(`${to.date}T${to.time}`);
  const invalid = !(t > f);
  const status = !enabled ? "off" : invalid ? "invalid" : now < f ? "scheduled" : now <= t ? "active" : "ended";
  const label = { off: "غير مفعّلة", invalid: "وقت النهاية يجب أن يكون بعد البداية", scheduled: "مجدولة", active: "مفتوحة الآن للجميع", ended: "انتهت وعاد الوصول لحسابات المتدربين" }[status];
  const tone = status === "active" ? "bg-[#50CDCC]/15 text-[#0e7c7b] dark:text-[#50CDCC] border-[#50CDCC]/40" : status === "invalid" ? "bg-red-500/10 text-red-600 border-red-500/30" : "bg-foreground/5 text-muted-foreground border-foreground/10";
  const cats = Array.from(new Set(FREE.map((x) => x.cat)));
  const inp = "rounded-xl border border-foreground/15 bg-background px-3 py-2 text-sm w-full";

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-[#143569] dark:text-white">إتاحة المصادر المجانية للجميع</h1>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">افتح التحميل بدون حساب لفترة محددة. بعد وقت النهاية يعود الوصول تلقائيًا إلى الوضع المعتاد، دون أي خطوة منك.</p>
          <p className="text-xs mt-2 rounded-lg bg-foreground/5 border border-foreground/10 px-3 py-2 w-fit">معاينة بعينات: لا شيء هنا يُحفظ.</p>
        </div>

        <div className={"rounded-2xl border p-5 flex items-center gap-4 " + tone}>
          {status === "active" ? <Unlock className="size-6 shrink-0" /> : <Lock className="size-6 shrink-0" />}
          <div className="min-w-0">
            <div className="font-bold">{label}</div>
            {(status === "active" || status === "scheduled") && (
              <div className="text-xs mt-1 opacity-80">{status === "scheduled" ? "تبدأ " + fmt(f) + " وتنتهي " + fmt(t) : "تنتهي " + fmt(t) + " ثم تعود تلقائيًا"}</div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-foreground/10 bg-card p-5 space-y-5">
          <label className="flex items-center justify-between gap-3">
            <span className="font-semibold text-sm">تفعيل الإتاحة</span>
            <button type="button" role="switch" aria-checked={enabled} onClick={() => setEnabled(!enabled)}
              className={"h-7 w-12 rounded-full p-0.5 transition " + (enabled ? "bg-[#143569] dark:bg-[#50CDCC]" : "bg-foreground/20")}>
              <span className={"block size-6 rounded-full bg-white shadow transition-transform " + (enabled ? "-translate-x-5" : "")} />
            </button>
          </label>

          <div>
            <div className="text-sm font-semibold mb-2">المصادر المشمولة</div>
            <div className="grid sm:grid-cols-2 gap-2">
              {([["all", "كل المصادر المجانية"], ["selected", "مصادر محددة"]] as const).map(([k, l]) => (
                <button key={k} type="button" onClick={() => setScope(k)}
                  className={"rounded-xl border px-4 py-3 text-sm font-semibold text-start transition " + (scope === k ? "border-[#143569] bg-[#143569]/5 dark:border-[#50CDCC] dark:bg-[#50CDCC]/10" : "border-foreground/15")}>
                  {l}
                </button>
              ))}
            </div>
            {scope === "selected" && (
              <div className="mt-3 space-y-3">
                {cats.map((c) => (
                  <div key={c}>
                    <div className="flex items-center gap-2 text-xs font-bold mb-1.5"><Folder className="size-3.5 text-[#143569] dark:text-[#50CDCC]" />{c}</div>
                    <div className="space-y-1.5">
                      {FREE.filter((x) => x.cat === c).map((x) => (
                        <label key={x.id} className="flex items-center gap-3 rounded-xl border border-foreground/10 px-3 py-2 text-sm cursor-pointer">
                          <input type="checkbox" checked={picked.includes(x.id)} onChange={() => setPicked(picked.includes(x.id) ? picked.filter((i) => i !== x.id) : [...picked, x.id])} className="size-4 accent-[#143569]" />
                          {x.name}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                <p className="text-xs text-muted-foreground">المصادر المقفلة للمتدربين ({LOCKED.length}) لا تظهر هنا ولا تُفتح للعامة أبدًا.</p>
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {([["من", from, setFrom], ["إلى", to, setTo]] as const).map(([l, v, set]) => (
              <div key={l} className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold"><CalendarClock className="size-4" />{l}</div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" value={v.date} onChange={(e) => set({ ...v, date: e.target.value })} className={inp} />
                  <input type="time" value={v.time} onChange={(e) => set({ ...v, time: e.target.value })} className={inp} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button type="button" disabled className="rounded-full bg-[#143569] text-white dark:bg-[#50CDCC] dark:text-[#0a1830] px-6 py-2.5 text-sm font-bold opacity-60 cursor-not-allowed">حفظ (معطّل في المعاينة)</button>
            <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Clock className="size-3.5" />يُفحص الوقت عند كل طلب تحميل، لا بمهمة مجدولة.</span>
          </div>
        </div>

        <div className="rounded-2xl border border-foreground/10 p-4 text-xs text-muted-foreground flex gap-3">
          <ShieldCheck className="size-4 shrink-0 mt-0.5 text-[#143569] dark:text-[#50CDCC]" />
          <div className="space-y-1 leading-relaxed">
            <div className="flex items-center gap-1.5 font-semibold text-foreground"><CheckCircle2 className="size-3.5" />قواعد الأمان</div>
            <div>التحقق من النافذة يتم في الخادم عند إصدار رابط التحميل، والروابط قصيرة العمر. لا تُفتح المصادر المقفلة بأي نافذة.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
