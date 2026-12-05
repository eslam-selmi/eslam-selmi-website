import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const SITE_METHODOLOGY_KEY = "site.methodology";
export type MethodStep = { n: string; titleAr: string; titleEn: string; descAr: string; descEn: string; img: string; /** 0 to 100. Missing means use the section value. */ vis?: number };
export type MethodConfig = { eyebrowAr: string; eyebrowEn: string; /** Photo visibility for the whole section, 0 to 100. */ vis: number; steps: MethodStep[] };
export const DEFAULT_VIS = 14;
const clampVis = (v: unknown): number | undefined => typeof v === "number" && isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : undefined;
export const DEFAULT_METHOD: MethodConfig = {
  eyebrowAr: "المنهجية", eyebrowEn: "Methodology", vis: DEFAULT_VIS,
  steps: [
    { n: "01", titleAr: "الاحتياج", titleEn: "Need", descAr: "نبدأ بتحليل الاحتياجات التدريبية: ما الفجوة بين الأداء الحالي والأداء المطلوب؟", descEn: "We start with a training needs analysis: what is the gap between current and required performance?", img: "/methodology/m1.webp" },
    { n: "02", titleAr: "التصميم", titleEn: "Design", descAr: "نصمم الأهداف والمحتوى والأنشطة والتقييمات على واقع عمل فريقك.", descEn: "We design objectives, content, activities and assessments around your team's real work.", img: "/methodology/m2.webp" },
    { n: "03", titleAr: "التنفيذ", titleEn: "Delivery", descAr: "نقدّم التدريب حضوريًا أو أونلاين، بأنشطة عملية وتفاعل حقيقي.", descEn: "We deliver in person or online, with practical activities and real interaction.", img: "/methodology/m3.webp" },
    { n: "04", titleAr: "القياس", titleEn: "Measurement", descAr: "نقيس الأثر بالأدوات نفسها، فيظهر الفرق في الأداء بالأرقام.", descEn: "We measure impact with the same tools, so the difference in performance shows in numbers.", img: "/methodology/m4.webp" },
  ],
};
const text = (v: unknown, d: string) => typeof v === "string" && v.trim() ? v.trim() : d;
/** Empty or missing fields fall back to the built-in defaults, step by step. */
export function parseMethod(value: unknown): MethodConfig {
  if (!value || typeof value !== "object") return DEFAULT_METHOD;
  const raw = value as Record<string, any>;
  const rows: any[] = Array.isArray(raw.steps) ? raw.steps : [];
  return {
    eyebrowAr: text(raw.eyebrowAr, DEFAULT_METHOD.eyebrowAr),
    eyebrowEn: text(raw.eyebrowEn, DEFAULT_METHOD.eyebrowEn),
    vis: clampVis(raw.vis) ?? DEFAULT_VIS,
    steps: DEFAULT_METHOD.steps.map((d, i) => {
      const s = rows[i] && typeof rows[i] === "object" ? rows[i] : {};
      return { n: d.n, titleAr: text(s.titleAr, d.titleAr), titleEn: text(s.titleEn, d.titleEn), descAr: text(s.descAr, d.descAr), descEn: text(s.descEn, d.descEn), img: text(s.img, d.img), vis: clampVis(s.vis) };
    }),
  };
}
export const siteMethodOptions = queryOptions({ queryKey: ["site-methodology"], staleTime: 30_000, queryFn: async () => {
  const { data, error } = await supabase.from("site_content").select("content").eq("section_key", SITE_METHODOLOGY_KEY).maybeSingle();
  if (error) throw error;
  return parseMethod(data?.content);
} });
export const useSiteMethod = () => useQuery(siteMethodOptions);
