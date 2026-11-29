import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUp, ArrowDown, Save, Loader2, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { invalidateSiteContent } from "@/lib/site-content";
import { TOOL_CATS } from "@/lib/toolkit/registry";
import { DEFAULT_TOOLKIT, TOOLKIT_KEY, orderedTools, parseToolkit, settingOf, toolkitOptions, useToolkitConfig, type ToolAccess, type ToolkitConfig } from "@/lib/toolkit/config";

/** Admin: visibility, order and free/paid label for the public tools library. Stored in site_content. */
export function ToolkitPanel() {
  const { lang } = useI18n();
  const t = (a: string, e: string) => (lang === "ar" ? a : e);
  const qc = useQueryClient();
  const { data, isPending, isError, refetch } = useToolkitConfig();
  const [cfg, setCfg] = useState<ToolkitConfig>(DEFAULT_TOOLKIT);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (data) setCfg(data); }, [data]);
  const list = orderedTools(cfg);
  const patch = (id: string, p: Partial<{ visible: boolean; access: ToolAccess }>) =>
    setCfg((c) => ({ ...c, settings: { ...c.settings, [id]: { ...settingOf(c, id), ...p } } }));
  const move = (i: number, d: number) => setCfg((c) => {
    const ids = orderedTools(c).map((x) => x.id);
    const a = ids[i], b = ids[i + d];
    if (!a || !b) return c;
    ids[i] = b; ids[i + d] = a;
    return { ...c, order: ids };
  });
  async function save() {
    setSaving(true);
    try {
      const content = parseToolkit({ settings: cfg.settings, order: orderedTools(cfg).map((x) => x.id) });
      const existing = await supabase.from("site_content").select("id").eq("section_key", TOOLKIT_KEY).maybeSingle();
      if (existing.error) throw existing.error;
      const res = existing.data
        ? await supabase.from("site_content").update({ content }).eq("id", existing.data.id)
        : await supabase.from("site_content").insert({ section_key: TOOLKIT_KEY, label: "مكتبة الأدوات", content, is_visible: true });
      if (res.error) throw res.error;
      await qc.invalidateQueries({ queryKey: toolkitOptions.queryKey });
      invalidateSiteContent();
      toast.success(t("تم حفظ إعدادات الأدوات", "Tools settings saved"));
    } catch { toast.error(t("تعذر الحفظ، حاول مرة أخرى", "Could not save. Please retry.")); }
    finally { setSaving(false); }
  }
  return (
    <section className="dash-card p-5 space-y-4" aria-label={t("إدارة الأدوات", "Tools management")}>
      <h3 className="font-bold flex items-center gap-2"><Wrench className="size-5 text-accent" />{t("مكتبة الأدوات", "Tools library")}</h3>
      <p className="text-sm text-muted-foreground">{t("الإظهار والترتيب يطبّقان فعليًا على الصفحة. المجاني والمدفوع هنا تسمية فقط: لا يوجد نظام دفع يحجب الأداة بعد. الأدوات «قيد التجهيز» لا تظهر للزوار حتى لو فُعّل إظهارها.", "Visibility and order apply to the page. Free and paid is a label only: no payment system locks a tool yet. Tools marked Planned stay hidden from visitors even if shown.")}</p>
      {isError ? <Button variant="outline" onClick={() => refetch()}>{t("إعادة المحاولة", "Retry")}</Button> : (
        <fieldset disabled={saving || isPending} className="space-y-1 min-w-0">
          <div className="divide-y divide-border">
            {list.map((x, i) => {
              const s = settingOf(cfg, x.id);
              const cat = TOOL_CATS.find((c) => c.id === x.cat);
              return (
                <div key={x.id} className="py-3 flex flex-wrap items-center gap-3">
                  <span className="w-7 text-xs text-muted-foreground tabular-nums">{String(x.n).padStart(2, "0")}</span>
                  <div className="flex-1 min-w-[200px]">
                    <div className="font-semibold text-sm">{lang === "ar" ? x.ar : x.en}</div>
                    <div className="text-xs text-muted-foreground">{lang === "ar" ? cat?.ar : cat?.en} · {x.status === "ready" ? t("جاهزة", "Ready") : t("قيد التجهيز", "Planned")}</div>
                  </div>
                  <label className="flex items-center gap-2 text-sm">{t("إظهار", "Show")}<Switch checked={s.visible} onCheckedChange={(v) => patch(x.id, { visible: v })} aria-label={t("إظهار الأداة", "Show tool")} /></label>
                  <div role="radiogroup" aria-label={t("مجانية أو مدفوعة", "Free or paid")} className="flex gap-1">
                    {(["free", "paid"] as const).map((a) => (
                      <button key={a} type="button" role="radio" aria-checked={s.access === a} onClick={() => patch(x.id, { access: a })}
                        className={`rounded-full border px-3 py-1 text-xs font-bold ${s.access === a ? "border-accent bg-accent/15" : "border-border text-muted-foreground"}`}>{a === "free" ? t("مجانية", "Free") : t("مدفوعة", "Paid")}</button>
                    ))}
                  </div>
                  <Button size="icon" variant="ghost" disabled={i === 0} aria-label={t("تحريك لأعلى", "Move up")} onClick={() => move(i, -1)}><ArrowUp className="size-4" /></Button>
                  <Button size="icon" variant="ghost" disabled={i === list.length - 1} aria-label={t("تحريك لأسفل", "Move down")} onClick={() => move(i, 1)}><ArrowDown className="size-4" /></Button>
                </div>
              );
            })}
          </div>
          <Button onClick={save} disabled={saving}>{saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}{t("حفظ", "Save")}</Button>
        </fieldset>
      )}
    </section>
  );
}
