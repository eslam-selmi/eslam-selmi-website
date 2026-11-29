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
/** open = usable now; closed = not for sale / not offered to new users; coming_soon = announced only. */
export type ToolState = "open" | "closed" | "coming_soon";
export const TOOL_STATES: ToolState[] = ["open", "closed", "coming_soon"];
/** price and currency are owner-entered text-free values; nothing is assumed. courseId is an optional link only (no behavior yet). */
export type ToolSetting = { visible: boolean; access: ToolAccess; state?: ToolState; price?: number; currency?: string; courseId?: string };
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
      const st: ToolSetting = { visible: s["visible"] !== false, access: s["access"] === "paid" ? "paid" : "free" };
      if (TOOL_STATES.includes(s["state"] as ToolState)) st.state = s["state"] as ToolState;
      if (typeof s["price"] === "number" && Number.isFinite(s["price"]) && s["price"] >= 0) st.price = s["price"];
      if (typeof s["currency"] === "string" && s["currency"].trim()) st.currency = s["currency"].trim().slice(0, 8);
      if (typeof s["courseId"] === "string" && s["courseId"].trim()) st.courseId = s["courseId"].trim().slice(0, 64);
      settings[id] = st;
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

/** A tool that is not built can only be coming soon, whatever the admin chose. */
export function effectiveState(cfg: ToolkitConfig, t: ToolDef): ToolState {
  if (t.status !== "ready") return "coming_soon";
  return settingOf(cfg, t.id).state ?? "open";
}

/** Price label for a card; never invents a price or currency. */
export function priceLabel(s: ToolSetting): { kind: "free" | "priced" | "unpriced"; text?: string } {
  if (s.access !== "paid") return { kind: "free" };
  if (s.price === undefined) return { kind: "unpriced" };
  return { kind: "priced", text: s.currency ? `${s.price} ${s.currency}` : String(s.price) };
}

/** All 42 cards for the hub: hidden ones removed, order kept. State comes from effectiveState. */
export function hubTools(cfg: ToolkitConfig): ToolDef[] {
  return orderedTools(cfg).filter((t) => settingOf(cfg, t.id).visible);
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
