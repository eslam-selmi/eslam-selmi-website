import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TOOL_DEFS, type ToolDef } from "./registry";

/** Admin-editable settings for the public tools library, stored in site_content (no schema change). */
export const TOOLKIT_KEY = "site.tools_library";
/**
 * "free" / "paid" is only a label shown to visitors and admins. Nothing here charges or locks a tool:
 * there is no payment or entitlement system behind it. The page says so for paid tools.
 */
export type ToolAccess = "free" | "paid";
export type ToolSetting = { visible: boolean; access: ToolAccess };
export type ToolkitConfig = { settings: Record<string, ToolSetting>; order: string[] };
export const DEFAULT_SETTING: ToolSetting = { visible: true, access: "free" };
export const DEFAULT_TOOLKIT: ToolkitConfig = { settings: {}, order: [] };

const known = new Set(TOOL_DEFS.map((t) => t.id));

export function parseToolkit(value: unknown): ToolkitConfig {
  if (!value || typeof value !== "object") return DEFAULT_TOOLKIT;
  const raw = value as Record<string, unknown>;
  const settings: Record<string, ToolSetting> = {};
  const rs = raw["settings"];
  if (rs && typeof rs === "object") {
    for (const [id, v] of Object.entries(rs as Record<string, unknown>)) {
      if (!known.has(id) || !v || typeof v !== "object") continue;
      const s = v as Record<string, unknown>;
      settings[id] = { visible: s["visible"] !== false, access: s["access"] === "paid" ? "paid" : "free" };
    }
  }
  const order = Array.isArray(raw["order"]) ? raw["order"].filter((x): x is string => typeof x === "string" && known.has(x)) : [];
  return { settings, order: [...new Set(order)] };
}

export const settingOf = (cfg: ToolkitConfig, id: string): ToolSetting => cfg.settings[id] ?? DEFAULT_SETTING;

/** Tools in display order: saved order first, then the remaining tools in registry order. */
export function orderedTools(cfg: ToolkitConfig): ToolDef[] {
  const byId = new Map(TOOL_DEFS.map((t) => [t.id, t]));
  const first = cfg.order.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
  const seen = new Set(first.map((t) => t.id));
  return [...first, ...TOOL_DEFS.filter((t) => !seen.has(t.id))];
}

/** What visitors see: only tools that are really built ("ready") and not hidden by the admin. */
export function publicTools(cfg: ToolkitConfig): ToolDef[] {
  return orderedTools(cfg).filter((t) => t.status === "ready" && settingOf(cfg, t.id).visible);
}

export const toolkitOptions = queryOptions({
  queryKey: ["site-tools-library"],
  staleTime: 30_000,
  queryFn: async () => {
    const { data, error } = await supabase.from("site_content").select("content").eq("section_key", TOOLKIT_KEY).maybeSingle();
    if (error) throw error;
    return parseToolkit(data?.content);
  },
});
export const useToolkitConfig = () => useQuery(toolkitOptions);
