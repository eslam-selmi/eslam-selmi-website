import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Loader2, Globe2, X } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";

type CustomCountry = {
  id: string;
  name_ar: string;
  name_en: string;
  dial: string | null;
  flag: string | null;
  created_at: string;
  approved?: boolean;
};

/** Review queue for visitor-suggested signup countries.
 *  Works only after the security SQL adds custom_countries.approved; until then it says so. */
export function CustomCountriesPanel() {
  const { lang } = useI18n();
  const t = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const qc = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "custom-countries"],
    queryFn: async () => {
      const { data, error } = await (supabase.from("custom_countries") as any)
        .select("*")
        .order("approved", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as CustomCountry[];
    },
    retry: false,
  });

  async function setApproved(row: CustomCountry, approved: boolean) {
    setBusyId(row.id);
    try {
      const { error } = await (supabase.from("custom_countries") as any).update({ approved }).eq("id", row.id);
      if (error) throw error;
      toast.success(approved ? t("اعتمدت الدولة وظهرت في قائمة التسجيل", "Country approved and visible in signup") : t("أخفيت الدولة من قائمة التسجيل", "Country hidden from signup"));
      await qc.invalidateQueries({ queryKey: ["admin", "custom-countries"] });
    } catch (e: any) {
      toast.error(e?.message || t("تعذر الحفظ", "Could not save"));
    } finally {
      setBusyId(null);
    }
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm">
        <p className="font-bold mb-1">{t("تحديث قاعدة البيانات مطلوب أولا", "Database update needed first")}</p>
        <p className="text-muted-foreground">
          {t(
            "هذه الشاشة تعمل بعد تطبيق تحديث علم الموافقة على الدول (ملف SQL جاهز للمراجعة). حتى يطبق، تظهر كل الدول المقترحة في قائمة التسجيل كما هو الحال الآن.",
            "This screen works once the country approval flag SQL is applied. Until then every suggested country shows in signup, as today.",
          )}
        </p>
      </div>
    );
  }

  const rows = data ?? [];
  const pending = rows.filter((r) => r.approved === false);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Globe2 className="w-5 h-5 text-primary" />
        <h2 className="font-bold">{t("الدول المقترحة من الزوار", "Visitor-suggested countries")}</h2>
        {pending.length > 0 && (
          <span className="rounded-full bg-amber-400/15 text-amber-300 text-xs font-bold px-2.5 py-0.5">
            {pending.length} {t("بانتظار الموافقة", "pending")}
          </span>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {t(
          "ما تعتمده هنا فقط يظهر في قائمة الدول عند إنشاء الحساب. الاقتراحات الجديدة تبقى مخفية حتى تعتمدها.",
          "Only what you approve here appears in the signup country list. New suggestions stay hidden until approved.",
        )}
      </p>
      {isPending ? (
        <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">{t("لا توجد دول مقترحة بعد", "No suggested countries yet")}</p>
      ) : (
        <div className="divide-y divide-foreground/8 rounded-2xl border border-foreground/10 overflow-hidden">
          {rows.map((r) => {
            const approved = r.approved !== false;
            return (
              <div key={r.id} className="flex items-center gap-3 px-4 py-3 bg-card/40">
                <span className="text-lg w-7 text-center">{r.flag || "🏳️"}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{r.name_ar}{r.name_en && r.name_en !== r.name_ar ? ` · ${r.name_en}` : ""}</p>
                  <p className="text-[11px] text-muted-foreground">{r.dial || ""} {approved ? t("معتمدة", "Approved") : t("بانتظار الموافقة", "Pending review")}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {approved ? <X className="w-3.5 h-3.5 text-muted-foreground" /> : <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  <Switch
                    checked={approved}
                    disabled={busyId === r.id}
                    onCheckedChange={(v) => setApproved(r, v)}
                    aria-label={t("اعتماد الدولة", "Approve country")}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
