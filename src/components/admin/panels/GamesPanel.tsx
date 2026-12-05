import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { invalidateSiteContent } from "@/lib/site-content";
import { GAME_ITEMS, gameKey } from "@/lib/games-visibility";

/** Admin: show or hide each game on /games. Uses site_content rows keyed games.<id>; a game with no row follows its default. */
export function GamesPanel() {
  const { lang } = useI18n();
  const t = (a: string, e: string) => (lang === "ar" ? a : e);
  const [rows, setRows] = useState<Record<string, { id: string; is_visible: boolean }>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    const { data, error } = await supabase.from("site_content").select("id,section_key,is_visible").like("section_key", "games.%");
    if (error) toast.error(error.message);
    const m: Record<string, { id: string; is_visible: boolean }> = {};
    (data ?? []).forEach((r) => (m[r.section_key] = { id: r.id, is_visible: r.is_visible }));
    setRows(m);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function toggle(id: string, ar: string, def: boolean) {
    const key = gameKey(id);
    const cur = rows[key]?.is_visible ?? def;
    const next = !cur;
    setBusy(id);
    const row = rows[key];
    const res = row
      ? await supabase.from("site_content").update({ is_visible: next }).eq("id", row.id).select("id,is_visible").single()
      : await supabase.from("site_content").insert({ section_key: key, label: ar, content: {}, is_visible: next }).select("id,is_visible").single();
    setBusy(null);
    if (res.error) return toast.error(res.error.message);
    setRows((r) => ({ ...r, [key]: res.data }));
    invalidateSiteContent();
    toast.success(next ? t("اللعبة ظاهرة الآن في صفحة الألعاب", "Game is now on the games page") : t("تم إخفاء اللعبة", "Game hidden"));
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h2 className="text-xl font-extrabold">{t("الألعاب", "Games")}</h2>
        <p className="text-sm text-white/60 mt-1">{t("اختر ما يظهر في صفحة الألعاب. الافتراضي: المسابقة التفاعلية ظاهرة وباقي الألعاب مخفية.", "Choose what shows on the games page. Default: the interactive quiz is visible and the other games are hidden.")}</p>
      </div>
      {loading ? <Loader2 className="size-5 animate-spin" /> : (
        <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
          {GAME_ITEMS.map((g) => {
            const on = rows[gameKey(g.id)]?.is_visible ?? g.def;
            return (
              <li key={g.id} className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  {on ? <Eye className="size-4 text-emerald-400" /> : <EyeOff className="size-4 text-white/40" />}
                  <div>
                    <div className="font-bold">{lang === "ar" ? g.ar : g.en}</div>
                    <div className="text-[11px] text-white/40 font-mono">{gameKey(g.id)}{rows[gameKey(g.id)] ? "" : " · " + t("افتراضي", "default")}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white/60">{on ? t("ظاهرة", "Visible") : t("مخفية", "Hidden")}</span>
                  <Switch checked={on} disabled={busy === g.id} onCheckedChange={() => toggle(g.id, g.ar, g.def)} aria-label={lang === "ar" ? g.ar : g.en} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
