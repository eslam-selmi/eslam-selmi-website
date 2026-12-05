import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PROGRAMS } from "@/components/home/data";
import { programMedia } from "./site-media-data";

export const SITE_PROGRAMS_KEY = "site.programs";
export type ProgramModule = { nameAr: string; nameEn: string; descAr: string; descEn: string };
export type ProgramTrack = { key: string; titleAr: string; titleEn: string; introAr: string; introEn: string; image: string; modules: ProgramModule[] };

export const DEFAULT_PROGRAM_TRACKS: ProgramTrack[] = PROGRAMS.map((p, i) => ({
  key: programMedia[i]?.key ?? `track-${i}`,
  titleAr: p.track.ar, titleEn: p.track.en, introAr: p.intro.ar, introEn: p.intro.en, image: "",
  modules: p.items.map((it) => ({ nameAr: it.name.ar, nameEn: it.name.en, descAr: it.desc.ar, descEn: it.desc.en })),
}));

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function parseProgramTracks(content: unknown): ProgramTrack[] {
  const list = (content as { tracks?: unknown })?.tracks;
  if (!Array.isArray(list)) return DEFAULT_PROGRAM_TRACKS;
  return list.filter((x) => x && typeof x === "object").map((raw, i) => {
    const x = raw as Record<string, unknown>;
    const mods = Array.isArray(x.modules) ? x.modules : [];
    return {
      key: str(x.key) || `track-${i}`,
      titleAr: str(x.titleAr), titleEn: str(x.titleEn) || str(x.titleAr),
      introAr: str(x.introAr), introEn: str(x.introEn) || str(x.introAr),
      image: str(x.image),
      modules: mods.filter((m) => m && typeof m === "object").map((m) => {
        const r = m as Record<string, unknown>;
        return { nameAr: str(r.nameAr), nameEn: str(r.nameEn) || str(r.nameAr), descAr: str(r.descAr), descEn: str(r.descEn) || str(r.descAr) };
      }).filter((m) => m.nameAr || m.nameEn),
    };
  }).filter((t) => t.titleAr || t.titleEn);
}


// His chosen copy direction (results and what the trainee learns), preview host only, until he approves live text.
const PREVIEW_PROGRAMS = /^id-preview--.*\.lovable\.app$/.test(window.location.hostname);
const PREVIEW_TRACK_INTRO: Record<string, { ar: string; en: string }> = {
  training: { ar: "ثلاث ورش عملية تبني إدارة تعلم وتطوير كاملة: من تحليل الاحتياج حتى قياس العائد.", en: "Three practical workshops that build a full L&D function: from needs analysis to measuring return." },
  talent: { ar: "كيف تختار الشخص المناسب للوظيفة من أول مرة.", en: "How to choose the right person for the role the first time." },
  skills: { ar: "ورش قصيرة في المهارات التي يحتاجها كل مدير وموظف يوميا.", en: "Short workshops in the skills every manager and employee needs daily." },
};
const PREVIEW_MODULE_DESC: Record<string, { ar: string; en: string }[]> = {
  training: [
    { ar: "تحلل الاحتياج التدريبي خطوة بخطوة\nتبني الخطة السنوية والميزانية\nتقيس عائد التدريب بالأرقام", en: "Analyze training needs step by step\nBuild the annual plan and budget\nMeasure training return with numbers" },
    { ar: "تحول أي موضوع إلى برنامج تدريبي\nتكتب أهدافا واضحة وأنشطة عملية\nتبني تقييما يقيس التعلم فعلا\nتعمل على إطاري ADDIE وSAM", en: "Turn any topic into a training program\nWrite clear objectives and practical activities\nBuild assessment that truly measures learning\nWork on the ADDIE and SAM frameworks" },
    { ar: "تقف أمام القاعة بثقة\nتدير الوقت والأسئلة الصعبة\nتقدم بأسلوب يشرك المتدربين بدل أن يلقي عليهم", en: "Stand in front of the room with confidence\nManage time and tough questions\nDeliver in a way that engages trainees instead of lecturing at them" },
  ],
  talent: [
    { ar: "تحدد متطلبات الوظيفة\nتجري المقابلة وتختار المرشح\nتقرر بناء على أدلة لا على انطباع", en: "Define the job requirements\nRun the interview and select the candidate\nDecide on evidence, not impression" },
  ],
  skills: [
    { ar: "تقول فكرتك بوضوح\nتقنع بها\nتستمع لتفهم لا لترد", en: "Say your idea clearly\nPersuade with it\nListen to understand, not to reply" },
    { ar: "تضع لفريقك أهدافا واضحة\nتفوض بثقة\nتتابع الأداء دون أن تخنق الفريق", en: "Set clear goals for your team\nDelegate with confidence\nFollow up on performance without smothering the team" },
    { ar: "تتعلم طريقة عملية لتفكيك المشكلة\nتقارن الخيارات قبل أن تقرر\nتصل إلى قرار واثق", en: "Learn a practical method to break a problem down\nCompare options before deciding\nReach a confident decision" },
    { ar: "تدخل التفاوض مستعدا\nتعرف بدائلك وحدودك\nتخرج باتفاق مكتوب", en: "Enter negotiation prepared\nKnow your alternatives and limits\nLeave with a written agreement" },
  ],
};
function applyPreviewPrograms(tracks: ProgramTrack[]): ProgramTrack[] {
  if (!PREVIEW_PROGRAMS) return tracks;
  return tracks.map((t) => ({
    ...t,
    introAr: PREVIEW_TRACK_INTRO[t.key]?.ar ?? t.introAr,
    introEn: PREVIEW_TRACK_INTRO[t.key]?.en ?? t.introEn,
    modules: t.modules.map((m, i) => {
      const o = PREVIEW_MODULE_DESC[t.key]?.[i];
      return o ? { ...m, descAr: o.ar, descEn: o.en } : m;
    }),
  }));
}

export const siteProgramsOptions = queryOptions({
  queryKey: ["site-programs"],
  staleTime: 30_000,
  queryFn: async () => {
    const { data, error } = await supabase.from("site_content").select("content").eq("section_key", SITE_PROGRAMS_KEY).maybeSingle();
    if (error) throw error;
    return applyPreviewPrograms(parseProgramTracks(data?.content));
  },
});
export const useSitePrograms = () => useQuery(siteProgramsOptions);
