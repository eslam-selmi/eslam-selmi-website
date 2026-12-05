import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Save, Loader2, Workflow, Upload, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { invalidateSiteContent } from "@/lib/site-content";
import { DEFAULT_METHOD, DEFAULT_VIS, SITE_METHODOLOGY_KEY, siteMethodOptions, useSiteMethod, type MethodStep } from "@/lib/site-methodology";

export function MethodologyPanel() {
  const { lang } = useI18n();
  const t = (ar: string, en: string) => lang === "ar" ? ar : en;
  const qc = useQueryClient();
  const { data, isPending, isError, refetch } = useSiteMethod();
  const [config, setConfig] = useState(DEFAULT_METHOD);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);
  useEffect(() => { if (data) setConfig(data); }, [data]);
  const update = (i: number, patch: Partial<MethodStep>) => setConfig(c => ({ ...c, steps: c.steps.map((s, k) => k === i ? { ...s, ...patch } : s) }));
  async function pick(i: number, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return toast.error(t("اختر صورة JPG أو PNG أو WebP", "Choose a JPG, PNG or WebP image"));
    if (file.size > 5 * 1024 * 1024) return toast.error(t("الحد الأقصى ٥ ميجا", "Max size is 5 MB"));
    setBusy(i);
    try {
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `methodology/${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from("public-uploads").upload(path, file, { cacheControl: "31536000", contentType: file.type, upsert: false });
      if (up.error) throw up.error;
      const { data: signed, error } = await supabase.storage.from("public-uploads").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (error || !signed?.signedUrl) throw error || new Error("Image URL unavailable");
      update(i, { img: signed.signedUrl });
      toast.success(t("تم رفع الصورة، اضغط حفظ لتظهر على الموقع", "Image uploaded. Press save to show it on the site."));
    } catch (err) { toast.error(err instanceof Error ? err.message : t("تعذر رفع الصورة", "Image upload failed")); }
    finally { setBusy(null); }
  }
  async function save() {
    setSaving(true);
    try {
      const existing = await supabase.from("site_content").select("id").eq("section_key", SITE_METHODOLOGY_KEY).maybeSingle();
      if (existing.error) throw existing.error;
      const content = JSON.parse(JSON.stringify(config));
      const result = existing.data ? await supabase.from("site_content").update({ content }).eq("id", existing.data.id) : await supabase.from("site_content").insert({ section_key: SITE_METHODOLOGY_KEY, label: "المنهجية", content, is_visible: true });
      if (result.error) throw result.error;
      await qc.invalidateQueries({ queryKey: siteMethodOptions.queryKey });
      invalidateSiteContent();
      toast.success(t("تم حفظ المنهجية", "Methodology saved"));
    } catch { toast.error(t("تعذر الحفظ، حاول مرة أخرى", "Could not save. Please retry.")); }
    finally { setSaving(false); }
  }
  return <section className="dash-card p-5 space-y-4" aria-label={t("إدارة المنهجية", "Methodology management")}>
    <h3 className="font-bold flex items-center gap-2"><Workflow className="size-5 text-accent" />{t("المنهجية", "Methodology")}</h3>
    <p className="text-xs text-muted-foreground">{t("الخطوات الأربع ثابتة. تعدّل العناوين والنصوص والصورة لكل خطوة. أي حقل فارغ يرجع للنص الأصلي.", "The four steps are fixed. Edit titles, text and photo of each step. Any empty field falls back to the original.")}</p>
    {isError ? <Button variant="outline" onClick={() => refetch()}>{t("إعادة المحاولة", "Retry")}</Button> : <fieldset disabled={saving || isPending} className="space-y-4 min-w-0">
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="text-sm space-y-1 block">{t("عنوان القسم بالعربية", "Section label, Arabic")}<Input dir="rtl" value={config.eyebrowAr} onChange={e => setConfig(c => ({ ...c, eyebrowAr: e.target.value }))} /></label>
        <label className="text-sm space-y-1 block">{t("عنوان القسم بالإنجليزية", "Section label, English")}<Input dir="ltr" value={config.eyebrowEn} onChange={e => setConfig(c => ({ ...c, eyebrowEn: e.target.value }))} /></label>
      </div>
      <div className="rounded-xl border border-border p-4 space-y-3">
        <div className="flex items-center justify-between gap-3"><div className="font-semibold text-sm">{t("ظهور الصور في القسم", "Photo visibility in this section")}</div><span className="text-sm tabular-nums" dir="ltr">{config.vis}%</span></div>
        <Slider dir="ltr" min={0} max={100} step={1} value={[config.vis]} onValueChange={v => setConfig(c => ({ ...c, vis: v[0] }))} aria-label={t("ظهور الصور", "Photo visibility")} />
        <p className="text-xs text-muted-foreground">{t("صفر يخفي الصور تمامًا، والقيمة المنخفضة تُظهر خطوطًا خفيفة فقط. النص يبقى واضحًا دائمًا. القيمة الأصلية ", "Zero hides the photos completely, low values show only faint outlines. Text always stays readable. Default ")}{DEFAULT_VIS}%</p>
        <Button type="button" size="sm" variant="ghost" onClick={() => setConfig(c => ({ ...c, vis: DEFAULT_VIS }))}><RotateCcw className="size-4" />{t("القيمة الأصلية", "Reset")}</Button>
      </div>
      <div className="divide-y divide-border">
        {config.steps.map((s, i) => <div key={s.n} className="py-4 space-y-3">
          <div className="font-semibold text-sm">{s.n} · {(lang === "ar" ? s.titleAr : s.titleEn)}</div>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="text-sm space-y-1 block">{t("العنوان بالعربية", "Title, Arabic")}<Input dir="rtl" value={s.titleAr} onChange={e => update(i, { titleAr: e.target.value })} /></label>
            <label className="text-sm space-y-1 block">{t("العنوان بالإنجليزية", "Title, English")}<Input dir="ltr" value={s.titleEn} onChange={e => update(i, { titleEn: e.target.value })} /></label>
            <label className="text-sm space-y-1 block">{t("النص بالعربية", "Text, Arabic")}<Textarea dir="rtl" value={s.descAr} onChange={e => update(i, { descAr: e.target.value })} /></label>
            <label className="text-sm space-y-1 block">{t("النص بالإنجليزية", "Text, English")}<Textarea dir="ltr" value={s.descEn} onChange={e => update(i, { descEn: e.target.value })} /></label>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-xs"><span>{s.vis === undefined ? t("ظهور هذه الصورة: نفس قيمة القسم", "This photo: same as section") : t("ظهور هذه الصورة", "This photo visibility")}</span><span className="tabular-nums" dir="ltr">{s.vis ?? config.vis}%</span></div>
            <Slider dir="ltr" min={0} max={100} step={1} value={[s.vis ?? config.vis]} onValueChange={v => update(i, { vis: v[0] })} aria-label={t("ظهور الصورة", "Photo visibility")} />
            {s.vis !== undefined && <Button type="button" size="sm" variant="ghost" onClick={() => update(i, { vis: undefined })}><RotateCcw className="size-4" />{t("اتباع قيمة القسم", "Follow section value")}</Button>}
          </div>
          <div className="flex items-center gap-3">
            <div className="h-16 w-28 rounded-lg overflow-hidden border border-border" style={{ background: "#071027" }}><img src={s.img} alt="" className="h-full w-full object-cover" style={{ opacity: (s.vis ?? config.vis) / 100 }} /></div>
            <label className="inline-flex items-center gap-2 px-3 h-9 rounded-lg text-xs font-semibold cursor-pointer bg-muted hover:bg-muted/70">
              {busy === i ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}{t("تغيير الصورة", "Change photo")}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => pick(i, e)} />
            </label>
            <Button type="button" size="sm" variant="ghost" onClick={() => update(i, { img: DEFAULT_METHOD.steps[i].img })}><RotateCcw className="size-4" />{t("الصورة الأصلية", "Original photo")}</Button>
          </div>
        </div>)}
      </div>
      <Button onClick={save}>{saving || isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}{t("حفظ المنهجية", "Save methodology")}</Button>
    </fieldset>}
  </section>;
}
