import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useLayoutEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { profileLinks, readSiteProfile } from "./site-profile-data";

export const siteProfileKey = ["site", "profile"] as const;
export const siteProfileOptions = queryOptions({
    queryKey: siteProfileKey,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("site_content").select("id, content").eq("section_key", "site.profile").maybeSingle();
      if (error) throw error;
      return data;
    },
});
const CACHE_KEY = "site.profile.cache.v1";
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** Invisible 1x1 image: keeps the layout while the saved profile loads, so the built-in defaults never flash. */
const BLANK_IMG = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const blankProfile = () => ({ ...readSiteProfile(null), logo: BLANK_IMG, logoDark: BLANK_IMG, portrait: BLANK_IMG });

export function useSiteProfile() {
  const client = useQueryClient();
  const query = useQuery(siteProfileOptions);
  useEffect(() => {
    const channel = supabase.channel(`site-profile-${crypto.randomUUID()}`).on("postgres_changes", { event: "*", schema: "public", table: "site_content", filter: "section_key=eq.site.profile" }, () => { void client.invalidateQueries({ queryKey: siteProfileKey }); }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [client]);
  // Last saved profile on this device: applied before first paint on repeat visits (client only, so server and first client render match).
  const [cached, setCached] = useState<Record<string, unknown> | null>(null);
  useIsoLayoutEffect(() => {
    try { const raw = localStorage.getItem(CACHE_KEY); if (raw) setCached(JSON.parse(raw)); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    if (!query.isSuccess) return;
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(query.data?.content ?? {})); } catch { /* ignore */ }
  }, [query.isSuccess, query.data]);
  const ready = query.isSuccess || cached !== null;
  // Until his saved profile is known, show no default images at all.
  const profile = query.isSuccess ? readSiteProfile(query.data?.content ?? null) : cached ? readSiteProfile(cached as never) : blankProfile();
  return { ...query, profile, ready, links: profileLinks(profile) };
}